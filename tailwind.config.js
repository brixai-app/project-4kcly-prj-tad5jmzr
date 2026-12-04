export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        theme: {
          bg: '#FFF8F0',
          surface: '#FFFFFF',
          'surface-hover': '#FFF0E8',
          border: '#D9CFC5',
          primary: '#292626',
          muted: '#6F625D',
          accent: '#E94F44',
          'accent-hover': '#C93E35',
          'accent-text': '#000000',
        },
        bg: '#FFF8F0',
        surface: '#FFFFFF',
        'surface-hover': '#FFF0E8',
        accent: '#E94F44',
        'accent-hover': '#C93E35',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      borderRadius: {
        theme: '22px',
      },
    },
  },
  plugins: [],
};