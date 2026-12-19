/** @type {import('tailwindcss').Config} */
// هوية موحدة مع منظومة المساءلات (jeddah-accountability)
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        arabic: ['Tajawal', 'IBM Plex Sans Arabic', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#0F5132',
          mid: '#1A7A4C',
          soft: '#E9F3ED',
        },
        gold: '#C9A84C',
        ink: {
          DEFAULT: '#17211B',
          soft: '#66736B',
        },
        line: '#DCE5DF',
        surface: '#F6F8F7',
      },
    },
  },
  plugins: [],
}
