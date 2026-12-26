import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig(({ command }) => ({
  base: './',
  plugins: command === 'build' ? [viteSingleFile()] : [],
  server: { port: 5507, strictPort: true },
  build: { assetsInlineLimit: 1e8, chunkSizeWarningLimit: 1e5 },
}));
