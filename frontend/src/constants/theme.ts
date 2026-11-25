export const THEME = {
  colors: {
    navy: '#102A46',
    navyDark: '#0B1C2E',
    navyLight: '#1A3F66',
    green: '#078A32',
    greenLight: '#0AAB3E',
    greenDark: '#056324',
    orange: '#F58220',
    orangeLight: '#FFA048',
    orangeDark: '#D36A11',
    bg: '#F5F7FA',
    white: '#FFFFFF',
    text: '#17212B',
    muted: '#667085',
    error: '#D92D20',
    border: '#E2E8F0',
  },
  typography: {
    fontSans: 'Inter, system-ui, sans-serif',
    fontTamil: 'Noto Sans Tamil, Inter, sans-serif',
    fontHindi: 'Noto Sans Devanagari, Inter, sans-serif',
  },
  touch: {
    minHeight: '44px',
    minWidth: '44px',
  },
  transitions: {
    fast: '150ms ease',
    normal: '250ms ease',
  }
} as const;
