import {sveltePreprocess} from 'svelte-preprocess'


/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: sveltePreprocess({
    postcss: true,
    scss: true,
    typescript: true,
  })
}

export default config
