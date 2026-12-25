/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        cream: '#F1ECE2',
        emeraldDeep: '#0D231D',
        emeraldRaised: '#133028',
        ink: '#132E27',
        muted: '#4E625B',
        champagne: '#C29D59',
        champagneHover: '#D4B16E',
        statusYes: '#2E7D5B',
        statusNo: '#9E4F4F',
        statusMaybe: '#8A7752',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Manrope"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
