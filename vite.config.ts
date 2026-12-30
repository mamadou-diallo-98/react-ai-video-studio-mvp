import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { handleRenderRequest } from './server/renderStub';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'render-stub-api',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === '/api/render' && req.method === 'POST') {
            handleRenderRequest(req, res);
            return;
          }
          next();
        });
      },
    },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
