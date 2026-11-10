/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(${name}) / <alpha-value>)`

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', '"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        // Superficies y textos semánticos (cambian con el modo oscuro, ver src/index.css)
        bg: v('--bg'),
        surface: v('--surface'),
        'surface-2': v('--surface-2'),
        line: v('--line'),
        ink: v('--ink'),
        muted: v('--muted'),
        subtle: v('--subtle'),
        primary: {
          DEFAULT: v('--primary'),
          fg: v('--primary-fg'),
          soft: v('--primary-soft'),
          ink: v('--primary-ink'),
        },
        accent: {
          DEFAULT: v('--accent'),
          soft: v('--accent-soft'),
          ink: v('--accent-ink'),
        },
        // Escala institucional fija (héroe, logo, sidebar)
        brand: {
          50: '#EEF4FF',
          100: '#DCE7FD',
          200: '#BCD1FA',
          300: '#8DB0F4',
          400: '#5A86EA',
          500: '#3563DB',
          600: '#2149C0',
          700: '#1B3A9C',
          800: '#19327E',
          900: '#172C66',
          950: '#0E1B40',
        },
        celeste: {
          50: '#ECFAFF',
          100: '#D4F2FE',
          200: '#A9E6FD',
          300: '#6FD3FA',
          400: '#38BDF8',
          500: '#0EA5E9',
          600: '#0284C7',
          700: '#0369A1',
        },
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        card: '0 1px 2px rgb(15 23 42 / 0.04), 0 6px 20px -8px rgb(15 23 42 / 0.10)',
        lift: '0 2px 4px rgb(15 23 42 / 0.05), 0 16px 40px -12px rgb(15 23 42 / 0.20)',
        glass: 'inset 0 1px 0 rgb(255 255 255 / 0.18), 0 10px 40px -10px rgb(4 10 30 / 0.45)',
        nav: '0 -1px 0 rgb(var(--line)), 0 -8px 30px -12px rgb(15 23 42 / 0.12)',
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'live-pulse': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.45', transform: 'scale(0.85)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s ease-in-out infinite',
        'live-pulse': 'live-pulse 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
