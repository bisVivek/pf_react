const defaultTheme = require('tailwindcss/defaultTheme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    fontFamily: {
      sans: ['"Geist"', ...defaultTheme.fontFamily.sans],
      display: ['"Geist"', ...defaultTheme.fontFamily.sans],
      mono: ['"Geist Mono"', ...defaultTheme.fontFamily.mono],
    },
    extend: {
      colors: {
        /* Mountain world palette */
        forest: {
          DEFAULT: '#17362b', /* primary text, primary action */
          700: '#24483a',
          500: '#4d6e61',
          300: '#86a297',
        },
        cream: {
          DEFAULT: '#f5f2e8',
          50: '#fbfaf5',
        },
        mint: {
          DEFAULT: '#bfe3d0',
          100: '#e3f1e8',
          200: '#d2eadc',
          400: '#a5d6bf',
        },
        turquoise: {
          DEFAULT: '#7fcfca',
          600: '#4fa9a3',
          800: '#2f6f6a',
        },
        sage: {
          DEFAULT: '#9cb89f',
          600: '#6f8f73',
        },
        horizon: '#e3eee6',
        /* Legacy accent utilities (terminal, case study) resolve onto the
           turquoise ramp so older components stay inside the palette. */
        lime: {
          50: '#eef9f7',
          100: '#d9f2ee',
          200: '#bfe8e2',
          300: '#9edcd6',
          400: '#7fcfca',
          500: '#5bb8b2',
          600: '#4fa9a3',
          700: '#3d8c87',
          800: '#2f6f6a',
          900: '#24524f',
          950: '#123230',
        },
      },
      transitionTimingFunction: {
        base: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
