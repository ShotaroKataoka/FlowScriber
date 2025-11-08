/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0f1419',
        'bg-secondary': '#16191f',
        'bg-tertiary': '#1e2228',
        'accent': {
          DEFAULT: '#ff9900',
          hover: '#ffac31',
          pressed: '#ec7211',
        },
        'text-primary': '#ffffff',
        'text-secondary': '#aab7c4',
        'text-tertiary': '#687078',
        'status-success': '#00a86b',
        'status-error': '#ff5252',
        'status-recording': '#ff3b30',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
}
