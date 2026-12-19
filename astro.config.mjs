import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages project site: https://enricomendes55.github.io/Portfolio/
export default defineConfig({
  site: 'https://enricomendes55.github.io',
  base: '/Portfolio',
  trailingSlash: 'always',
  output: 'static',
  build: { inlineStylesheets: 'auto' },
  vite: { plugins: [tailwindcss()] },
});
