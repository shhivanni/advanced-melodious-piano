// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content:[
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enables dark mode via a 'dark' class on the html/body tag
  theme: {
    extend: {},
  },
  plugins:[],
}