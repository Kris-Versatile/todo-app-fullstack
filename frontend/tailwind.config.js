/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#202536',
        muted: '#8b90a0',
        lavender: '#7774e8',
      },
      boxShadow: {
        card: '0 12px 40px rgba(40, 45, 80, 0.06)',
      },
    },
  },
  plugins: [],
}
