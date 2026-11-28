/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          base: '#FAF8F3',       // Warm alabaster linen canvas
          paper: '#FFFFFF',      // Pure porcelain card surface
          sand: '#F3EFE6',       // Warm recessed surface
          mist: '#EAE3D5',       // Soft stone hover/chip surface
          border: '#E5DEC9',     // Delicate warm hairline border
          'border-strong': '#CFC5AE',
        },
        ink: {
          primary: '#19211C',    // Deep charcoal-pine ink
          secondary: '#4B564F',  // Balanced warm slate-olive
          muted: '#77817A',      // Soft subtle metadata ink
        },
        heritage: {
          50: '#F1F7F4',
          100: '#DCECE4',
          200: '#B8D8C8',
          500: '#1D6B50',
          600: '#14523D',
          700: '#0E3A2C',        // Sovereign primary deep forest green
          800: '#09291E',
        },
        gold: {
          50: '#FDF9EF',
          100: '#F8EDD2',
          200: '#EED69C',
          400: '#D4A349',
          500: '#B6832E',        // Burnished brass precious accent
          600: '#8F621B',
        },
        verified: {
          DEFAULT: '#166534',
          soft: '#ECFDF5',
        },
        crimson: {
          DEFAULT: '#B91C1C',
          soft: '#FEF2F2',
        }
      },
      fontFamily: {
        serif: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        urdu: ['"Noto Nastaliq Urdu"', 'serif'],
      },
      boxShadow: {
        'precious': '0 2px 12px -2px rgba(25, 33, 28, 0.04), 0 1px 3px 0 rgba(25, 33, 28, 0.03)',
        'precious-hover': '0 14px 32px -8px rgba(14, 58, 44, 0.09), 0 4px 12px -2px rgba(25, 33, 28, 0.04)',
        'precious-modal': '0 24px 60px -12px rgba(25, 33, 28, 0.22), 0 8px 24px -6px rgba(25, 33, 28, 0.08)',
      }
    },
  },
  plugins: [],
}
