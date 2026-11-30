import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// The .env file lives in the repository root and is shared with Docker Compose
const rootDir = fileURLToPath(new URL('..', import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, '');
  const backendPort = env.BACKEND_PORT || '8080';

  return {
    plugins: [react()],
    server: {
      port: Number(env.FRONTEND_DEV_PORT || 5173),
      strictPort: true,
      proxy: {
        '/api': {
          target: env.VITE_API_PROXY_TARGET || `http://localhost:${backendPort}`,
        },
      },
    },
  };
});
