export async function sleep(t = 0) {
  return new Promise(resolve => {
    setTimeout(resolve, t * 1e3)
  })
}

export function onKeyDown(e: KeyboardEvent) {
  if (e.key.toLowerCase() !== 'enter' && e.key !== ' ') return
  e.currentTarget?.dispatchEvent(new MouseEvent('click', {bubbles: true}))
}

/** t: 单位秒 */
export function debounce<T extends (...args: any[]) => any>(fn: T, t = .1) {
  let timeout: ReturnType<typeof setTimeout> | null = null
  return function(this: ThisParameterType<T>, ...args: Parameters<T>) {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => {
      fn.apply(this, args)
    }, t * 1e3)
  }
}

export function start(fn: Function) {
  if ('startViewTransition' in document) {
    document.startViewTransition(() => fn())
  } else fn()
}
