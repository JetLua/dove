export async function sleep(t = 0) {
  return new Promise(resolve => {
    setTimeout(resolve, t * 1e3)
  })
}

export function onKeyDown(e: KeyboardEvent) {
  if (e.key.toLowerCase() !== 'enter' && e.key !== ' ') return
  e.currentTarget?.dispatchEvent(new MouseEvent('click', {bubbles: true}))
}
