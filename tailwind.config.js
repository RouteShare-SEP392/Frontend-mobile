/** @type {import('tailwindcss').Config} */
const { palette, semantic, map } = require('./src/theme/tokens');

module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Colours come only from src/theme/tokens.js — do not add hex values here.
        // Semantic tokens: bg-primary, text-ink, border-border, bg-danger-soft…
        ...semantic,
        // Legacy palette names kept so existing brand-* classes keep working.
        brand: { ...palette.brand, DEFAULT: semantic.primary },
        accent: { DEFAULT: semantic.accent },
        // Replaces Tailwind gray-* in new code.
        neutral: palette.neutral,
        // Map roles: bg-map-land, text-map-pickup…
        map,
      },
    },
  },
  plugins: [],
};
