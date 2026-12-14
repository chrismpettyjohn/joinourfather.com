import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// No `resolve.alias` for the workspace libraries: each one declares
// `exports: "./src/index.ts"` and is linked into node_modules by bun, so vite
// resolves straight to their TypeScript source on its own.
export default defineConfig({
  plugins: [react()],
  appType: 'spa',
  server: {
    port: 5201,
    strictPort: true,
  },
  preview: {
    port: 5201,
    strictPort: true,
  },
});
