import {defineConfig} from 'vite'
import {resolve} from 'node:path'
import {svelte} from '@sveltejs/vite-plugin-svelte'

export default defineConfig({
  base: './',
  plugins: [
    svelte(),
  ],
  resolve: {
    alias: {
      '@': resolve('src'),
      '$lib': resolve('src/lib'),
    }
  },
  server: {
    allowedHosts: ['jarvis.local']
  },
  build: {
    emptyOutDir: true,
    target: 'esnext',
    outDir: `dist/${process.env.page}`
  }
})
