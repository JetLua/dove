type ChangeListener = (changes: Record<string, {oldValue?: unknown; newValue?: unknown}>, area: string) => void

const MOCK_MESSAGES: Record<string, string> = {
  please_select_a_bookmark_folder_first: 'Please select a bookmark folder first',
  ok: 'OK',
  cancel: 'Cancel',
  settings: 'Settings',
  bookmark_folder: 'Bookmark folder',
  choose_a_different_bookmark_folder: 'Switch bookmark folder',
  search_placeholder: 'Search bookmarks...',
  search_empty: 'No matching bookmarks',
  search_empty_desc: 'Try a different keyword or URL.',
  empty_folder_title: 'No bookmarks in this folder',
  empty_folder_desc: 'Add bookmarks to this folder in Chrome, or choose another folder.',
  folder_missing: 'Selected bookmark folder was not found.',
  folder_filter_placeholder: 'Filter folders...',
  no_folders: 'No matching folders',
  theme: 'Appearance',
  theme_system: 'System',
  theme_light: 'Light',
  theme_dark: 'Dark',
  density: 'Tile size',
  density_comfortable: 'Comfortable',
  density_compact: 'Compact',
  open_in_new_tab: 'Open in new tab',
  prev_group: 'Previous group',
  next_group: 'Next group',
  clear_search: 'Clear search',
  close: 'Close',
  shortcut_hint: '← → switch groups · / search',
  edit_mode: 'Edit bookmarks',
  done: 'Done',
  delete_bookmark: 'Delete bookmark',
  edit_bookmark: 'Edit bookmark',
  bookmark_title: 'Title',
  bookmark_url: 'URL',
  save: 'Save',
  undo: 'Undo',
  edit_hint: 'Click a tile to edit · Click × to delete',
}

type MockNode = {
  id: string
  title: string
  url?: string
  children?: MockNode[]
}

const MOCK_TREE: MockNode[] = [
  {
    id: '0',
    title: '',
    children: [
      {
        id: '1',
        title: 'Bookmarks Bar',
        children: [
          {
            id: '10',
            title: 'Dove Dial',
            children: [
              {
                id: '100',
                title: 'Workspace',
                children: [
                  {id: '101', title: 'GitHub', url: 'https://github.com'},
                  {id: '102', title: 'Linear', url: 'https://linear.app'},
                  {id: '103', title: 'Figma', url: 'https://www.figma.com'},
                  {id: '104', title: 'Notion', url: 'https://www.notion.so'},
                  {id: '105', title: 'Slack', url: 'https://slack.com'},
                  {id: '106', title: 'Gmail', url: 'https://mail.google.com'},
                  {id: '107', title: 'Google Calendar', url: 'https://calendar.google.com'},
                  {id: '108', title: 'Vercel', url: 'https://vercel.com'},
                  {id: '109', title: 'Cloudflare', url: 'https://dash.cloudflare.com'},
                  {id: '110', title: 'Stripe', url: 'https://dashboard.stripe.com'},
                ],
              },
              {
                id: '200',
                title: 'Dev Tools',
                children: [
                  {id: '201', title: 'MDN Web Docs', url: 'https://developer.mozilla.org'},
                  {id: '202', title: 'Svelte', url: 'https://svelte.dev'},
                  {id: '203', title: 'Tailwind CSS', url: 'https://tailwindcss.com'},
                  {id: '204', title: 'Vite', url: 'https://vite.dev'},
                  {id: '205', title: 'Bun', url: 'https://bun.sh'},
                  {id: '206', title: 'TypeScript', url: 'https://www.typescriptlang.org'},
                  {id: '207', title: 'Can I Use', url: 'https://caniuse.com'},
                  {id: '208', title: 'Lucide Icons', url: 'https://lucide.dev'},
                ],
              },
              {
                id: '300',
                title: 'Design',
                children: [
                  {id: '301', title: 'Dribbble', url: 'https://dribbble.com'},
                  {id: '302', title: 'Mobbin', url: 'https://mobbin.com'},
                  {id: '303', title: 'Raycast', url: 'https://raycast.com'},
                  {id: '304', title: 'Radix Colors', url: 'https://www.radix-ui.com/colors'},
                  {id: '305', title: 'OKLCH Picker', url: 'https://oklch.com'},
                  {id: '306', title: 'Apple HIG', url: 'https://developer.apple.com/design'},
                ],
              },
              {
                id: '400',
                title: 'Reading',
                children: [
                  {id: '401', title: 'Hacker News', url: 'https://news.ycombinator.com'},
                  {id: '402', title: 'CSS-Tricks', url: 'https://css-tricks.com'},
                  {id: '403', title: 'Smashing Magazine', url: 'https://www.smashingmagazine.com'},
                  {id: '404', title: 'Josh Comeau', url: 'https://www.joshwcomeau.com'},
                  {id: '405', title: 'Rauno Freiberg', url: 'https://rauno.me'},
                ],
              },
            ],
          },
          {
            id: '20',
            title: 'Empty Folder',
            children: [],
          },
        ],
      },
    ],
  },
]

function findNode(nodes: MockNode[], id: string): MockNode | null {
  for (const node of nodes) {
    if (node.id === id) return node
    if (node.children) {
      const found = findNode(node.children, id)
      if (found) return found
    }
  }
  return null
}

function findNodeWithParent(
  nodes: MockNode[],
  id: string,
  parent: MockNode | null = null
): {node: MockNode; parent: MockNode | null; index: number} | null {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    if (node.id === id) return {node, parent, index: i}
    if (node.children) {
      const found = findNodeWithParent(node.children, id, node)
      if (found) return found
    }
  }
  return null
}

function cloneWithMeta(node: MockNode, parentId?: string, index?: number): MockNode & {parentId?: string; index?: number} {
  const copy: MockNode & {parentId?: string; index?: number} = {
    id: node.id,
    title: node.title,
    ...(node.url !== undefined ? {url: node.url} : {}),
    ...(parentId !== undefined ? {parentId} : {}),
    ...(index !== undefined ? {index} : {}),
  }
  if (node.children) {
    copy.children = node.children.map((child, idx) => cloneWithMeta(child, node.id, idx))
  }
  return copy
}

let mockSeq = 900

function createEvent() {
  const listeners = new Set<(...args: unknown[]) => void>()
  return {
    addListener(fn: (...args: unknown[]) => void) {
      listeners.add(fn)
    },
    removeListener(fn: (...args: unknown[]) => void) {
      listeners.delete(fn)
    },
    hasListener(fn: (...args: unknown[]) => void) {
      return listeners.has(fn)
    },
    emit(...args: unknown[]) {
      listeners.forEach(fn => fn(...args))
    },
  }
}

export function installDevMock() {
  const g = globalThis as unknown as {chrome?: typeof chrome}
  if (g.chrome?.bookmarks && g.chrome?.storage?.sync) return

  const params = new URLSearchParams(location.search)
  const onboarding = params.get('onboarding') === '1'
  const requestedTheme = params.get('theme')
  const requestedDensity = params.get('density')

  const syncData: Record<string, unknown> = {
    'dove:fid': onboarding ? '' : '10',
  }
  if (requestedTheme === 'light' || requestedTheme === 'dark' || requestedTheme === 'system') {
    syncData['dove:theme'] = requestedTheme
  }
  if (requestedDensity === 'compact' || requestedDensity === 'comfortable') {
    syncData['dove:density'] = requestedDensity
  }

  const localData: Record<string, unknown> = {}
  const syncListeners = new Set<ChangeListener>()
  const localListeners = new Set<ChangeListener>()

  function makeStorageArea(store: Record<string, unknown>, area: string, listeners: Set<ChangeListener>) {
    return {
      async get(keys?: string | string[] | Record<string, unknown> | null) {
        const result: Record<string, unknown> = {}
        if (!keys) return {...store}
        if (typeof keys === 'string') {
          if (keys in store) result[keys] = store[keys]
        } else if (Array.isArray(keys)) {
          for (const k of keys) if (k in store) result[k] = store[k]
        } else {
          for (const k of Object.keys(keys)) result[k] = k in store ? store[k] : keys[k]
        }
        return result
      },
      async set(items: Record<string, unknown>) {
        const changes: Record<string, {oldValue?: unknown; newValue?: unknown}> = {}
        for (const [k, v] of Object.entries(items)) {
          changes[k] = {oldValue: store[k], newValue: v}
          store[k] = v
        }
        listeners.forEach(fn => fn(changes, area))
      },
      async remove(keys: string | string[]) {
        const list = Array.isArray(keys) ? keys : [keys]
        const changes: Record<string, {oldValue?: unknown; newValue?: unknown}> = {}
        for (const k of list) {
          changes[k] = {oldValue: store[k]}
          delete store[k]
        }
        listeners.forEach(fn => fn(changes, area))
      },
      onChanged: {
        addListener(fn: ChangeListener) {
          listeners.add(fn)
        },
        removeListener(fn: ChangeListener) {
          listeners.delete(fn)
        },
      },
    }
  }

  const syncArea = makeStorageArea(syncData, 'sync', syncListeners)
  const localArea = makeStorageArea(localData, 'local', localListeners)

  const onCreated = createEvent()
  const onRemoved = createEvent()
  const onChanged = createEvent()
  const onMoved = createEvent()
  const onChildrenReordered = createEvent()

  const mockChrome = {
    bookmarks: {
      getTree(cb?: (results: MockNode[]) => void) {
        const p = Promise.resolve(MOCK_TREE.map((n, i) => cloneWithMeta(n, undefined, i)))
        if (cb) p.then(cb)
        return p
      },
      getSubTree(id: string) {
        const found = findNodeWithParent(MOCK_TREE, id)
        if (!found) return Promise.reject(new Error(`Can't find bookmark for id.`))
        return Promise.resolve([cloneWithMeta(found.node, found.parent?.id, found.index)])
      },
      remove(id: string) {
        const found = findNodeWithParent(MOCK_TREE, id)
        if (!found || !found.parent?.children) {
          return Promise.reject(new Error(`Can't find bookmark for id.`))
        }
        const [removed] = found.parent.children.splice(found.index, 1)
        onRemoved.emit(id, {parentId: found.parent.id, index: found.index, node: removed})
        return Promise.resolve()
      },
      create(details: {parentId?: string; index?: number; title?: string; url?: string}) {
        const parentId = details.parentId || '1'
        const parent = findNode(MOCK_TREE, parentId)
        if (!parent || !parent.children) {
          return Promise.reject(new Error(`Can't find parent bookmark for id.`))
        }
        const newNode: MockNode = {
          id: String(++mockSeq),
          title: details.title || '',
          ...(details.url !== undefined ? {url: details.url} : {children: []}),
        }
        const insertIndex =
          typeof details.index === 'number'
            ? Math.min(Math.max(0, details.index), parent.children.length)
            : parent.children.length
        parent.children.splice(insertIndex, 0, newNode)
        const result = cloneWithMeta(newNode, parentId, insertIndex)
        onCreated.emit(newNode.id, result)
        return Promise.resolve(result)
      },
      update(id: string, changes: {title?: string; url?: string}) {
        const found = findNodeWithParent(MOCK_TREE, id)
        if (!found) {
          return Promise.reject(new Error(`Can't find bookmark for id.`))
        }
        if (changes.title !== undefined) found.node.title = changes.title
        if (changes.url !== undefined) found.node.url = changes.url
        const result = cloneWithMeta(found.node, found.parent?.id, found.index)
        onChanged.emit(id, changes)
        return Promise.resolve(result)
      },
      onCreated,
      onRemoved,
      onChanged,
      onMoved,
      onChildrenReordered,
    },
    storage: {
      sync: syncArea,
      local: localArea,
      onChanged: {
        addListener(fn: ChangeListener) {
          syncListeners.add(fn)
          localListeners.add(fn)
        },
        removeListener(fn: ChangeListener) {
          syncListeners.delete(fn)
          localListeners.delete(fn)
        },
      },
    },
    i18n: {
      getMessage(key: string, substitutions?: string | string[]) {
        if (key === 'items_count') {
          const n = Array.isArray(substitutions) ? substitutions[0] : substitutions || '0'
          return `${n} items`
        }
        if (key === 'deleted_toast') {
          const title = Array.isArray(substitutions) ? substitutions[0] : substitutions || ''
          return `Deleted "${title}"`
        }
        return MOCK_MESSAGES[key] || ''
      },
    },
    tabs: {
      create(props: {url?: string; active?: boolean}) {
        if (props.url) window.open(props.url, '_blank', 'noopener')
        return Promise.resolve({})
      },
    },
    runtime: {
      getURL(path: string) {
        return `mock:${path}`
      },
    },
  }

  g.chrome = mockChrome as unknown as typeof chrome
}
