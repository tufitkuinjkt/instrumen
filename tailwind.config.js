/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#eef2f9',
          100: '#d9e2f3',
          200: '#b7c7e7',
          600: '#2b4c8c',
          700: '#1f3864',
          800: '#182b4d',
          900: '#111e36',
        },
      },
    },
  },
  plugins: [],
};
