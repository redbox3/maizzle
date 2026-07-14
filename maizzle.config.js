module.exports = {
  build: {
    templates: {
      source: 'src/templates',
      destination: 'dist',
    },
    tailwind: {
      config: './tailwind.config.js',
    },
    inlineCSS: true,
    removeUnusedCSS: true,
  },
};
