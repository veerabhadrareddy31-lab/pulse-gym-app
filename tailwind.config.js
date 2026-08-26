/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Sora"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#070b11',
          900: '#0b1118',
          850: '#0f1620',
          800: '#141c28',
          700: '#1c2735',
          600: '#283544',
          500: '#3a4a5c',
          400: '#56677c',
          300: '#8a9bad',
          200: '#c2cddd',
          100: '#e6ecf3',
        },
        brand: {
          50: '#ecfff6',
          100: '#d2ffe8',
          200: '#a7fdd3',
          300: '#67f8b3',
          400: '#25e893',
          500: '#06d177',
          600: '#02ab62',
          700: '#048651',
          800: '#0a6a44',
          900: '#0a563b',
        },
        gold: {
          300: '#ffd97a',
          400: '#f7c24b',
          500: '#e6a92e',
          600: '#c98c1e',
        },
        danger: {
          400: '#ff6b6b',
          500: '#ef4444',
          600: '#dc2626',
        },
        warn: {
          400: '#fbbf24',
          500: '#f59e0b',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(6,209,119,0.25), 0 8px 40px -8px rgba(6,209,119,0.35)',
        'glow-gold': '0 0 0 1px rgba(247,194,75,0.3), 0 8px 40px -8px rgba(247,194,75,0.35)',
        card: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 24px 60px -30px rgba(0,0,0,0.8)',
      },
      backgroundImage: {
        'grid-faint':
          'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
        'radial-fade':
          'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(6,209,119,0.12), transparent 70%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '60%': { transform: 'scale(1.02)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        floaty: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'spin-slow': {
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fade-in 0.5s ease both',
        'pop-in': 'pop-in 0.5s cubic-bezier(0.22,1,0.36,1) both',
        shimmer: 'shimmer 2s infinite',
        floaty: 'floaty 6s ease-in-out infinite',
        'spin-slow': 'spin-slow 14s linear infinite',
      },
    },
  },
  plugins: [],
};
