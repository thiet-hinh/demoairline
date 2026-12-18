/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vna: {
          50: '#f2f7f9',
          100: '#cce1e7',
          200: '#99c3ce',
          300: '#66a4b6',
          400: '#33869d',
          500: '#006885',
          600: '#005c76',
          700: '#005066',
          800: '#004457',
          900: '#003848',
          950: '#003240',
        },
        gold: {
          50: '#fdfae9',
          100: '#fcf5c5',
          200: '#faea8e',
          300: '#f6d64e',
          400: '#f1c11e',
          500: '#dba410',
          600: '#c3820b',
          700: '#9b5d0d',
          800: '#814a12',
          900: '#6d3d16',
        },
      },
      fontFamily: {
        sans: ['"Open Sans"', 'Helvetica', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        widget: '24px',
      },
    },
  },
  plugins: [],
};
