
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/MotionForge/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false
  }
});
