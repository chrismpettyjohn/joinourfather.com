import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// No `resolve.alias` for the workspace libraries: each one declares
// `exports: "./src/index.ts"` and is linked into node_modules by bun, so vite
// resolves straight to their TypeScript source on its own. The aliases were a
// second, hand-maintained copy of that mapping - adding a library meant
// remembering to add a line here too.
export default defineConfig({
  plugins: [svelte()],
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
