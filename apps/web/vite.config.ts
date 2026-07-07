import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { fileURLToPath } from 'url'
import path from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig({
  plugins: [svelte()],
  appType: 'spa',
  resolve: {
    alias: {
      '@parishhaven/types': path.resolve(__dirname, '../../libs/types/src/index.ts'),
      '@parishhaven/sdk': path.resolve(__dirname, '../../libs/sdk/src/index.ts'),
    },
  },
})
