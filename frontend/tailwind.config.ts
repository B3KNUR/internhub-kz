import type { Config } from 'tailwindcss';
import defaultTheme from 'tailwindcss/defaultTheme';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // Replaces the default palette so that only theme tokens can be used
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      primary: {
        DEFAULT: '#3B5BF6',
        soft: '#E8EEFF',
      },
      text: '#111111',
      muted: '#6B6B6B',
      border: '#E3E3E3',
      surface: '#FFFFFF',
      page: '#F7F7F8',
      danger: {
        DEFAULT: '#C62828',
        soft: '#FDECEC',
      },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
      },
    },
  },
  plugins: [],
} satisfies Config;
