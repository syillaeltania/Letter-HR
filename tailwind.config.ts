import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7ff',
          100: '#d8ecff',
          500: '#1677c8',
          600: '#0f64ab',
          700: '#0d528b',
          900: '#123653',
        },
        ink: {
          50: '#f7f8fa',
          100: '#eef0f3',
          500: '#667085',
          700: '#344054',
          900: '#101828',
        },
      },
      boxShadow: {
        soft: '0 10px 30px rgba(16, 24, 40, 0.08)',
      },
    },
  },
  plugins: [],
} satisfies Config;
