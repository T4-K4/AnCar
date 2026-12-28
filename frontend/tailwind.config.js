/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Marka renkleri: buradan değiştirirsen tüm uygulamada değişir
      colors: {
        ancar: {
          bordeaux: '#7a1f2b',
          bordeauxDark: '#4a121a',
          gold: '#d4a24c'
        }
      }
    }
  },
  plugins: []
};
