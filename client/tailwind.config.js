/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        concept: '#6366f1',
        example: '#f59e0b',
        tips: '#10b981',
        advanced: '#ef4444',
      },
    },
  },
  plugins: [],
}
