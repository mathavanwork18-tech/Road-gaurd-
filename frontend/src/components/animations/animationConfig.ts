/**
 * Centralized Animation Configuration & Sound Feedback
 * Allows tweaking all motion duration, easing, and intensities from a single place.
 */

export const ANIMATION_CONFIG = {
  timing: {
    micro: 120, // button clicks, icon flips
    normal: 200, // dropdowns, tabs
    transition: 250, // page cross-fades, modals
    splash: 2000, // launch screen
  },
  easing: {
    standard: 'cubic-bezier(0.16, 1, 0.3, 1)',
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    accelerate: 'cubic-bezier(0.4, 0, 1, 1)',
    decelerate: 'cubic-bezier(0, 0, 0.2, 1)',
  },
  scale: {
    hover: 1.015,
    press: 0.97,
  },
} as const;

/**
 * Dual Tactile Feedback:
 * 1. Physical vibration tap for real mobile devices (8ms micro-pulse via Navigator.vibrate)
 * 2. Subtle high-definition tactile click using native Web Audio API (zero external assets).
 */
export const playHapticFeedback = () => {
  // Real physical vibration for mobile devices
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(8);
    }
  } catch {
    // Ignore unsupported vibration
  }

  // Subtle synthesized audio click
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(450, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.025, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.04);
  } catch {
    // Graceful fallback: silent on browsers restricting unprompted AudioContext
  }
};
