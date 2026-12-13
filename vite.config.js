import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // The API listens on 127.0.0.1 only (server/index.js).
      '/api': 'http://127.0.0.1:3001',
    },
  },
});
