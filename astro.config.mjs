import { defineConfig } from 'astro/config';

// Pages build to /name.html, which GitHub Pages serves at the clean URL /name.
// Old links ending in .html keep working; canonicals point at the clean URL.
export default defineConfig({
  site: 'https://decibeldevelopment.com',
  trailingSlash: 'never',
  build: { format: 'file' },
});
