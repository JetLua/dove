import {
  FOLDER_FID_KEY,
  THEME_KEY,
  DENSITY_KEY,
  NEW_TAB_KEY,
  ACTIVE_GROUP_KEY,
  type ThemeMode,
  type DensityMode,
} from './core'

export const mem = $state({
  fid: '',
  ready: false,
  theme: 'system' as ThemeMode,
  density: 'comfortable' as DensityMode,
  openInNewTab: false,
  pickingFolder: false,
})

function isThemeMode(v: unknown): v is ThemeMode {
  return v === 'system' || v === 'light' || v === 'dark'
}

function isDensityMode(v: unknown): v is DensityMode {
  return v === 'comfortable' || v === 'compact'
}

export function applyTheme(theme: ThemeMode) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (theme === 'system') {
    delete root.dataset.theme
  } else {
    root.dataset.theme = theme
  }
}

export function setFid(id: string) {
  mem.fid = id
  mem.pickingFolder = false
  chrome.storage.sync.set({[FOLDER_FID_KEY]: id})
}

export function setTheme(theme: ThemeMode) {
  mem.theme = theme
  applyTheme(theme)
  chrome.storage.sync.set({[THEME_KEY]: theme})
}

export function setDensity(density: DensityMode) {
  mem.density = density
  chrome.storage.sync.set({[DENSITY_KEY]: density})
}

export function setOpenInNewTab(value: boolean) {
  mem.openInNewTab = value
  chrome.storage.sync.set({[NEW_TAB_KEY]: value})
}

export async function getActiveGroup(fid: string): Promise<number> {
  try {
    const r = await chrome.storage.local.get(ACTIVE_GROUP_KEY)
    const map = r[ACTIVE_GROUP_KEY] as Record<string, number> | undefined
    const v = map?.[fid]
    return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0
  } catch {
    return 0
  }
}

export async function setActiveGroup(fid: string, index: number) {
  if (!fid) return
  try {
    const r = await chrome.storage.local.get(ACTIVE_GROUP_KEY)
    const prev = (r[ACTIVE_GROUP_KEY] as Record<string, number> | undefined) || {}
    await chrome.storage.local.set({[ACTIVE_GROUP_KEY]: {...prev, [fid]: index}})
  } catch {
    // ignore storage write errors
  }
}

function handleSyncChange(changes: {[key: string]: chrome.storage.StorageChange}) {
  if (FOLDER_FID_KEY in changes) {
    const next = changes[FOLDER_FID_KEY].newValue
    mem.fid = typeof next === 'string' ? next : ''
  }
  if (THEME_KEY in changes) {
    const next = changes[THEME_KEY].newValue
    if (isThemeMode(next)) {
      mem.theme = next
      applyTheme(next)
    }
  }
  if (DENSITY_KEY in changes) {
    const next = changes[DENSITY_KEY].newValue
    if (isDensityMode(next)) {
      mem.density = next
    }
  }
  if (NEW_TAB_KEY in changes) {
    const next = changes[NEW_TAB_KEY].newValue
    mem.openInNewTab = Boolean(next)
  }
}

chrome.storage.sync.onChanged.addListener(handleSyncChange)

chrome.storage.sync
  .get([FOLDER_FID_KEY, THEME_KEY, DENSITY_KEY, NEW_TAB_KEY])
  .then(r => {
    const fid = r[FOLDER_FID_KEY]
    if (typeof fid === 'string' && fid) {
      mem.fid = fid
    }
    if (isThemeMode(r[THEME_KEY])) {
      mem.theme = r[THEME_KEY]
    }
    if (isDensityMode(r[DENSITY_KEY])) {
      mem.density = r[DENSITY_KEY]
    }
    if (typeof r[NEW_TAB_KEY] === 'boolean') {
      mem.openInNewTab = r[NEW_TAB_KEY]
    }
    applyTheme(mem.theme)
  })
  .finally(() => {
    mem.ready = true
  })
