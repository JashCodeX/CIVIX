/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'Manrope', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        navy: { 950: '#07142A', 900: '#0B1F3A', 800: '#12294A', 700: '#1B3A66', 600: '#2A4F85', 100: '#E3EAF4', 50: '#F0F4FA' },
        brand: { 50: '#E6F7F8', 100: '#C5EDEF', 400: '#2CB9C4', 500: '#0E9AA7', 600: '#0B7F8B', 700: '#0A6670' },
        surface: '#F4F6F9',
        prio: { critical: '#DC2626', high: '#EA580C', medium: '#EAB308', low: '#16A34A' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(11,31,58,.05), 0 4px 16px -6px rgba(11,31,58,.10)',
        lift: '0 10px 30px -12px rgba(11,31,58,.28)',
      },
      keyframes: {
        pop: { '0%': { transform: 'scale(.92)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } },
        slide: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(0)' } },
      },
      animation: { pop: 'pop .22s ease-out', slide: 'slide .22s ease-out' },
    },
  },
  plugins: [],
}
