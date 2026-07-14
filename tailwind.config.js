module.exports = {
  content: ['./src/templates/**/*.html'],
  theme: {
    extend: {
      colors: {
        brand: {
          500: '#2563eb',
          600: '#1d4ed8',
        },
      },
    },
  },
  corePlugins: {
    preflight: false,
  },
  plugins: [],
};
