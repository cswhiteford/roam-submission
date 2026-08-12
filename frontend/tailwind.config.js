/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        fog: '#F7F8FA',
        paper: '#FFFFFF',
        ink: {
          DEFAULT: '#101B34',
          light: '#2A3B5F',
          muted: '#606D89',
        },
        amber: {
          DEFAULT: '#F0A428',
          dark: '#D6870E',
          light: '#FCE4B8',
        },
        seaglass: {
          DEFAULT: '#2F6F63',
          dark: '#1F4E45',
          light: '#DCEAE6',
        },
        stamp: {
          DEFAULT: '#C1443C',
          light: '#F5D9D6',
        },
        line: '#E3E6EC',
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
