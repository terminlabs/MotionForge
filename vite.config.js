
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/terminlabs-test/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false
  }
});
