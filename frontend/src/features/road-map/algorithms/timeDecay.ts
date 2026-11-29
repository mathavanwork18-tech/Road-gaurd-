/**
 * Time Decay Algorithm
 * Calculates exponential decay factor for incident recency:
 * T = exp(-lambda * ageInDays)
 * Ensures active recent hazards weigh significantly more than older ones,
 * while preventing abrupt disappearance.
 */

// Lambda = 0.05 gives ~50% weight at 14 days, ~22% weight at 30 days
const DEFAULT_DECAY_LAMBDA = 0.05;

export function calculateTimeDecay(reportedAtIso: string, lambda: number = DEFAULT_DECAY_LAMBDA): number {
  try {
    const reportedTime = new Date(reportedAtIso).getTime();
    if (isNaN(reportedTime)) return 0.5;

    const ageMs = Math.max(0, Date.now() - reportedTime);
    const ageDays = ageMs / (1000 * 60 * 60 * 24);

    // Exponential decay bounded between 0.1 and 1.0 (never 0 for active problems)
    const rawDecay = Math.exp(-lambda * ageDays);
    return Math.max(0.1, Math.min(1.0, rawDecay));
  } catch {
    return 0.5;
  }
}
