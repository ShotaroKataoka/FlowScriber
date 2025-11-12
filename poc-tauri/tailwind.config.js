/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-base': '#0a0e14',
        'bg-gradient-1': '#1a1f2e',
        'bg-gradient-2': '#2a1f3e',
        'glass-light': 'rgba(255, 255, 255, 0.08)',
        'glass-border': 'rgba(255, 255, 255, 0.12)',
        'accent': {
          DEFAULT: '#ff9900',
          hover: '#ffac31',
          glow: 'rgba(255, 153, 0, 0.4)',
        },
        'status-success': '#00d9a3',
        'status-error': '#ff5757',
        'status-info': '#4a9eff',
        'status-recording': '#ff3b30',
        'text-primary': '#ffffff',
        'text-secondary': '#b4bcc8',
        'text-tertiary': '#6b7280',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'glow-accent': '0 0 20px rgba(255, 153, 0, 0.3)',
        'glow-success': '0 0 20px rgba(0, 217, 163, 0.3)',
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out',
        'scale-in': 'scale-in 0.3s ease-out',
        'slide-up': 'slide-up 0.3s ease-out',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'flash': 'flash 0.3s ease-out',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-once': 'pulse-once 0.5s ease-in-out 1',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255, 153, 0, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(255, 153, 0, 0.6)' },
        },
        'flash': {
          '0%': { opacity: '0.8' },
          '100%': { opacity: '0' },
        },
        'float': {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(30px, -30px) scale(1.05)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.95)' },
        },
        'shimmer': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-once': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
      },
    },
  },
}
