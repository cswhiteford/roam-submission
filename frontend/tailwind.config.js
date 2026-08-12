/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        fog: '#F5F6F1',
        paper: '#FFFDF8',
        ink: {
          DEFAULT: '#14203B',
          light: '#2A3B5F',
          muted: '#5C6B8A',
        },
        amber: {
          DEFAULT: '#E2A73E',
          dark: '#C68B26',
          light: '#F3D9A4',
        },
        seaglass: {
          DEFAULT: '#4C7A73',
          dark: '#365B55',
          light: '#DCE9E6',
        },
        stamp: {
          DEFAULT: '#C1443C',
          light: '#F5D9D6',
        },
        line: '#DEDACD',
      },
      fontFamily: {
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        card: '4px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 32, 59, 0.06)',
        lifted: '0 8px 24px rgba(20, 32, 59, 0.12)',
      },
    },
  },
  plugins: [],
};
