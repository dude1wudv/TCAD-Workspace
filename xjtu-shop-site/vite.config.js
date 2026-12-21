import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: resolve(__dirname, 'index.html'),
        game: resolve(__dirname, 'game/index.html'),
        workflow: resolve(__dirname, 'workflow/index.html'),
        docs: resolve(__dirname, 'docs/index.html'),
        status: resolve(__dirname, 'status.html'),
        portal: resolve(__dirname, 'portal.html'),
        desk: resolve(__dirname, 'desk/index.html')
      }
    }
  }
});
