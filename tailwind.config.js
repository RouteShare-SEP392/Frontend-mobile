/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // RouteShare Brand Tokens (Rule 6 in AGENTS.md)
        brand: {
          green: '#0F9D76', // Primary Green
          orange: '#EE7A22', // Brand Accent Orange
          text: '#101B17', // Dark Body Text
          secondary: '#8A9993', // Secondary Gray
        },
        primary: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#0F9D76', // RouteShare Brand Green (#0F9D76)
          600: '#0c7f5f',
          700: '#0a664d',
          800: '#084f3c',
          900: '#063b2d',
          DEFAULT: '#0F9D76',
        },
        accent: {
          orange: '#EE7A22',
          DEFAULT: '#EE7A22',
        },
      },
    },
  },
  plugins: [],
};
