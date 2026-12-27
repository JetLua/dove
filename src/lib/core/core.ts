export async function sleep(t = 0) {
  return new Promise(resolve => {
    setTimeout(resolve, t * 1e3)
  })
}

export function onKeyDown(e: KeyboardEvent) {
  if (e.key.toLowerCase() !== 'enter' && e.key !== ' ') return
  e.currentTarget?.dispatchEvent(new MouseEvent('click', {bubbles: true}))
}

/** t: seconds */
export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, t = 0.1) {
  let timeout: ReturnType<typeof setTimeout> | null = null
  return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => {
      fn.apply(this, args)
    }, t * 1e3)
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function start(fn: () => void) {
  if (
    typeof document !== 'undefined' &&
    'startViewTransition' in document &&
    typeof document.startViewTransition === 'function' &&
    !prefersReducedMotion()
  ) {
    document.startViewTransition(() => fn())
  } else {
    fn()
  }
}

export function t(key: string, fallback = '', substitutions?: string | string[]): string {
  try {
    const msg = chrome?.i18n?.getMessage?.(key, substitutions)
    if (msg) return msg
  } catch {
    // ignore outside extension runtime
  }
  return fallback || key
}

export function getHostname(uri: string): string {
  try {
    return new URL(uri).hostname.replace(/^www\./i, '')
  } catch {
    return uri
  }
}

export function getFaviconUrl(uri: string, size = 64): string {
  try {
    if (typeof chrome !== 'undefined' && chrome.runtime?.getURL) {
      const base = chrome.runtime.getURL('/_favicon/')
      if (base && !base.startsWith('mock:')) {
        const url = new URL(base)
        url.searchParams.set('pageUrl', uri)
        url.searchParams.set('size', String(size))
        return url.toString()
      }
    }
  } catch {
    // fall through to dev/empty fallback
  }
  return ''
}

const MONOGRAM_PALETTE = [
  'bg-sky-500/15 text-sky-700 dark:bg-sky-400/20 dark:text-sky-200',
  'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-200',
  'bg-amber-500/15 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200',
  'bg-rose-500/15 text-rose-700 dark:bg-rose-400/20 dark:text-rose-200',
  'bg-indigo-500/15 text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-200',
  'bg-teal-500/15 text-teal-700 dark:bg-teal-400/20 dark:text-teal-200',
  'bg-violet-500/15 text-violet-700 dark:bg-violet-400/20 dark:text-violet-200',
  'bg-orange-500/15 text-orange-800 dark:bg-orange-400/20 dark:text-orange-200',
]

export function getMonogramStyle(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0
  }
  return MONOGRAM_PALETTE[Math.abs(hash) % MONOGRAM_PALETTE.length]
}

export function getInitial(title: string, url: string): string {
  const cleanTitle = title.trim()
  if (cleanTitle) return cleanTitle.slice(0, 1).toUpperCase()
  const host = getHostname(url)
  return (host || '?').slice(0, 1).toUpperCase()
}
