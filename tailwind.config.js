/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gla: {
          navy: '#0F2942',
          blue: '#1D4ED8',
          gold: '#D97706',
        },
      },
    },
  },
  plugins: [],
};
