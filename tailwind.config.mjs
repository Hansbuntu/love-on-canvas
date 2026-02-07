import { fontFamily } from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#2b1e1e',
        blush: '#f6d4c4',
        peach: '#f9c6a5',
        cream: '#f8f0e7',
        latte: '#f5e6dd',
        forest: '#4b6b55',
      },
      fontFamily: {
        display: ['"Fraunces"', ...fontFamily.serif],
        body: ['"Work Sans"', ...fontFamily.sans],
      },
      boxShadow: {
        soft: '0 20px 60px rgba(43, 30, 30, 0.12)',
      },
      keyframes: {
        floatIn: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)', opacity: '0' },
          '40%': { opacity: '0.5' },
          '100%': { transform: 'translateX(120%)', opacity: '0' },
        },
        shake: {
          '0%,100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px)' },
          '40%': { transform: 'translateX(6px)' },
          '60%': { transform: 'translateX(-4px)' },
          '80%': { transform: 'translateX(4px)' },
        },
        sparkle: {
          '0%': { transform: 'scale(0.2)', opacity: '0' },
          '30%': { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(1.4)', opacity: '0' },
        },
      },
      animation: {
        floatIn: 'floatIn 0.35s ease both',
        shimmer: 'shimmer 0.6s ease',
        shake: 'shake 0.4s ease',
        sparkle: 'sparkle 0.45s ease-out',
      },
    },
  },
  plugins: [],
};
