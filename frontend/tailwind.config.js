/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#102A46',
          'navy-dark': '#0B1C2E',
          'navy-light': '#1A3F66',
          green: '#078A32',
          'green-light': '#0AAB3E',
          'green-dark': '#056324',
          orange: '#F58220',
          'orange-light': '#FFA048',
          'orange-dark': '#D36A11',
          bg: '#F5F7FA',
          surface: '#FFFFFF',
          text: '#17212B',
          muted: '#667085',
          danger: '#D92D20',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        subtle: '0 1px 3px 0 rgba(16, 42, 70, 0.08), 0 1px 2px -1px rgba(16, 42, 70, 0.08)',
        card: '0 4px 6px -1px rgba(16, 42, 70, 0.06), 0 2px 4px -2px rgba(16, 42, 70, 0.06)',
        elevated: '0 10px 15px -3px rgba(16, 42, 70, 0.08), 0 4px 6px -4px rgba(16, 42, 70, 0.04)',
      }
    },
  },
  plugins: [],
}
