export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        theme: {
          bg: '#FFF8F0',
          surface: '#FFFFFF',
          'surface-hover': '#FFF0E8',
          border: '#E8D8CA',
          primary: '#4A2F25',
          muted: '#806A5D',
          accent: '#FF6F61',
          'accent-hover': '#E9564A',
          'accent-text': '#000000',
        },
        bg: '#FFF8F0',
        surface: '#FFFFFF',
        'surface-hover': '#FFF0E8',
        accent: '#FF6F61',
        'accent-hover': '#E9564A',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      borderRadius: {
        theme: '24px',
      },
    },
  },
  plugins: [],
};