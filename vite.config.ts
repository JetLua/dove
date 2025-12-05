import {defineConfig} from 'vite'
import {resolve} from 'node:path'
import {svelte} from '@sveltejs/vite-plugin-svelte'

const libs: Record<string, string> = {
  'tiny': 'src/lib/player/Tiny.svelte',
  'full': 'src/lib/player/Full.svelte',
  'none': 'src/lib/player/None.svelte',
  'product': 'src/lib/player/Product.svelte',
  'classic': 'src/lib/player/Classic.svelte',
}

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
    outDir: 'dist/home'
  }
})
