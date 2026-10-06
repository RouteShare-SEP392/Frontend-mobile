/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // RouteShare palette "Rêu / Chanh" — mirrored in src/theme/colors.ts.
        brand: {
          50: '#EAF4EE', // Rêu 50 — soft backgrounds (icon tiles, price banner, badges)
          200: '#C7D6D0', // light moss — borders, disabled buttons
          700: '#1F5C45', // Rêu 700 — primary: header, buttons, active tab, links, map route
          900: '#143D2E', // Rêu 900 — text on lime, pressed state
          DEFAULT: '#1F5C45',
        },
        accent: {
          DEFAULT: '#C8F25A', // Chanh 400 — selected chip, destination marker, highlight badge
        },
        ink: '#1A1F1C', // main text
        muted: '#5B6660', // secondary text (AA contrast on white)
        canvas: '#F6F8F6', // page background behind cards
      },
    },
  },
  plugins: [],
};
