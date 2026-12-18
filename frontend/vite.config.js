
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const cible = 'http://localhost:4000';

export default defineConfig({
  base: '/fleuriste/',
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': cible,
      '/like': cible,
      '/backoffice': cible
    }
  }
});
