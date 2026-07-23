/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cap: {
          dark: '#1e1e1e',
          header: '#153243',
          drawer: '#173e4d',
          drawerHover: '#1d4d5e',
          cardDark: '#262626',
          cardLight: '#ffffff',
          green: '#38a169',
          greenHover: '#2f855a',
          red: '#c53030',
          redHover: '#9b2c2c',
          orange: '#dd6b20',
          blue: '#3182ce',
          badgeGray: '#2b3e4a',
          textMuted: '#a0aec0',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
