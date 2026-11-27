import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages serves project repositories below /<repository>/.
  // Relative asset paths keep the build working for both project and user pages.
  base: './',
  plugins: [react()],
});
