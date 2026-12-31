import { defineConfig } from 'vite';

// GitHub Pages project-site path for this repository.
export default defineConfig({
  base: '/CLOSING-TIME/',
  build: { assetsDir: 'assets', sourcemap: false }
});
