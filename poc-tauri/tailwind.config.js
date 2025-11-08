/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Base
        'bg-primary': '#0f1419',
        'bg-secondary': '#16191f',
        'bg-tertiary': '#1e2228',
        
        // AWS Orange Accent
        'accent': {
          DEFAULT: '#ff9900',
          hover: '#ffac31',
          pressed: '#ec7211',
        },
        
        // Text
        'text': {
          primary: '#ffffff',
          secondary: '#aab7c4',
          tertiary: '#687078',
        },
        
        // Status
        'status': {
          success: '#00a86b',
          error: '#ff5252',
          recording: '#ff3b30',
        },
      },
      backdropBlur: {
        'glass': '20px',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
