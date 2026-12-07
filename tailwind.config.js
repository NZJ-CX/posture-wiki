/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        lab: {
          bg: '#090d16',
          panel: '#0f1623',
          card: '#151e2e',
          border: '#233047',
        },
      },
    },
  },
  plugins: [],
};
