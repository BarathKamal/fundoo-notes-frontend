import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'FUNDOO_');
  const notesService = env.FUNDOO_BACKEND_URL || 'http://localhost:8081';
  const proxy = {
    // The gateway requires JWT for reset routes, which are used before sign-in.
    '^/api/users/password-reset(?:/|$)': { target: notesService, changeOrigin: true },
    '/api': { target: env.FUNDOO_GATEWAY_URL || notesService, changeOrigin: true },
  };

  return { plugins: [react()], server: { proxy }, preview: { proxy } };
});
