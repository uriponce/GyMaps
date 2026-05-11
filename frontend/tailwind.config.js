/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#07080b',
          900: '#0b0d12',
          800: '#11141b',
          700: '#181c26',
          600: '#20242f',
          500: '#2a2f3c',
          400: '#3a4050',
        },
        accent: {
          DEFAULT: '#F5D90A',
          electric: '#2F7DFD',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 6px 24px rgba(0,0,0,0.35)',
        glow: '0 0 0 1px rgba(245,217,10,0.35), 0 8px 30px rgba(245,217,10,0.15)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: 0, transform: 'translateX(24px)' },
          '100%': { opacity: 1, transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .28s ease-out both',
        'slide-in-right': 'slide-in-right .32s cubic-bezier(.2,.8,.2,1) both',
      },
    },
  },
  plugins: [],
};
