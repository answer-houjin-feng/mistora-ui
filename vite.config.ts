import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  base: './',
  resolve: {
    alias: [
      { find: /^@mistora\/ui$/, replacement: fileURLToPath(new URL('./src/index.ts', import.meta.url)) },
      { find: /^@mistora\/ui\/catalog$/, replacement: fileURLToPath(new URL('./src/catalog.ts', import.meta.url)) },
    ],
  },
  build: {
    outDir: 'docs-dist',
    license: { fileName: 'third-party-licenses.md' },
  },
  test: {
    environment: 'happy-dom',
    include: ['tests/**/*.test.ts'],
  },
})
