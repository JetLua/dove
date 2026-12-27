import {mount} from 'svelte'
import './tw.css'

async function bootstrap() {
  if (import.meta.env.DEV) {
    const {installDevMock} = await import('$lib/core/devMock')
    installDevMock()
  }

  const {default: App} = await import('./App.svelte')
  mount(App, {
    target: document.getElementById('app')!,
  })
}

bootstrap()
