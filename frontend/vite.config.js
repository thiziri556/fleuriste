import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Le proxy envoie les requêtes /api, /like et /backoffice vers Express (port 5000).
// Pour le navigateur, front et back ont la même origine → aucun problème de CORS.
const cible = 'http://localhost:4000';
export default defineConfig({
  plugins: [react()],
  server: { port: 3000, proxy: { '/api': cible, '/like': cible, '/backoffice': cible } }
});
