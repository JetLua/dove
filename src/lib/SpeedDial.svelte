<script lang="ts">
  import {Check, ChevronLeft, ChevronRight, FolderOpen, Pencil, Search, Undo2, X} from '@lucide/svelte'
  import {on} from 'svelte/events'
  import {onMount, tick, getAbortSignal} from 'svelte'
  import {debounce, getHostname, prefersReducedMotion, t} from '$lib/core'
  import {mem, getActiveGroup, setActiveGroup} from '$lib/store.svelte'
  import BookmarkTile from './BookmarkTile.svelte'
  import EditBookmarkDialog from './EditBookmarkDialog.svelte'
  import SettingsPopover from './SettingsPopover.svelte'
  import Tooltip from './ui/Tooltip.svelte'

  interface Props {
    mode: 'home' | 'popup'
  }

  let {mode}: Props = $props()

  type BookmarkItem = {
    id: string
    title: string
    url: string
    parentId?: string
    index?: number
  }

  type UndoEntry = {
    parentId?: string
    index?: number
    title: string
    url: string
  }

  type Group = {
    id: string
    title: string
    items: BookmarkItem[]
  }

  const fid = $derived(mem.fid)
  let groups = $state.raw<Group[]>([])
  let loading = $state(true)
  let loadError = $state(false)
  let activeIndex = $state(0)
  let query = $state('')
  let selectedResultIndex = $state(-1)
  let searchFocused = $state(false)
  let editing = $state(false)
  let editingItem = $state<BookmarkItem | null>(null)
  let undoStack = $state<UndoEntry[]>([])
  let undoTimer: ReturnType<typeof setTimeout> | null = null

  let searchInput = $state.raw<HTMLInputElement>()
  let tabRailEl = $state.raw<HTMLDivElement>()
  let stageEl = $state.raw<HTMLDivElement>()
  let trackEl = $state.raw<HTMLDivElement>()
  let searchGridEl = $state.raw<HTMLDivElement>()

  type ScrollSnapEvent = Event & {
    snapTargetInline?: HTMLElement | null
  }

  let programmaticTarget: number | null = null
  let programmaticTimer: ReturnType<typeof setTimeout> | null = null
  let shiftWheelLocked = false
  let shiftWheelTimer: ReturnType<typeof setTimeout> | null = null
  let wasSearching = false

  function extractGroups(
    nodes: chrome.bookmarks.BookmarkTreeNode[],
    rootTitle: string,
    rootId: string
  ): Group[] {
    const out: Group[] = []
    function walk(list: chrome.bookmarks.BookmarkTreeNode[], title: string, parentId: string) {
      const items: BookmarkItem[] = []
      const idx = out.length
      out.push({id: parentId, title, items})
      for (let i = 0; i < list.length; i++) {
        const node = list[i]
        if (node.children) {
          walk(node.children, node.title || title, node.id)
        } else if (node.url) {
          items.push({
            id: node.id,
            title: node.title || getHostname(node.url),
            url: node.url,
            parentId: node.parentId ?? parentId,
            index: typeof node.index === 'number' ? node.index : i,
          })
        }
      }
      if (items.length === 0) {
        out.splice(idx, 1)
      }
    }
    walk(nodes, rootTitle, rootId)
    return out
  }

  const searchResults = $derived.by(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const out: Array<BookmarkItem & {groupTitle: string}> = []
    for (const g of groups) {
      for (const item of g.items) {
        const host = getHostname(item.url).toLowerCase()
        if (
          item.title.toLowerCase().includes(q) ||
          item.url.toLowerCase().includes(q) ||
          host.includes(q) ||
          g.title.toLowerCase().includes(q)
        ) {
          out.push({...item, groupTitle: g.title})
        }
      }
    }
    return out
  })

  const isSearching = $derived(query.trim().length > 0)

  $effect(() => {
    if (isSearching) {
      selectedResultIndex = searchResults.length > 0 ? 0 : -1
    } else {
      selectedResultIndex = -1
    }
  })

  function clearProgrammatic() {
    programmaticTarget = null
    if (programmaticTimer) {
      clearTimeout(programmaticTimer)
      programmaticTimer = null
    }
  }

  function syncTrackPosition(index: number, behavior: ScrollBehavior = 'instant') {
    if (!trackEl || trackEl.clientWidth <= 0) return
    const width = trackEl.clientWidth
    const left = Math.max(0, Math.min(index, Math.max(0, groups.length - 1))) * width

    if (behavior === 'smooth' && !prefersReducedMotion()) {
      clearProgrammatic()
      programmaticTarget = index
      programmaticTimer = setTimeout(() => {
        clearProgrammatic()
      }, 700)
      trackEl.scrollTo({left, behavior: 'smooth'})
    } else {
      clearProgrammatic()
      trackEl.scrollLeft = left
    }
  }

  function commitActiveIndex(index: number, persist: boolean) {
    if (groups.length === 0) return
    const clamped = Math.min(Math.max(0, index), groups.length - 1)
    if (clamped !== activeIndex) {
      activeIndex = clamped
      scrollActiveTabIntoView(clamped)
    }
    if (persist) {
      setActiveGroup(fid, clamped)
    }
  }

  function goToGroup(index: number, smooth = true) {
    if (groups.length === 0) return
    const clamped = Math.min(Math.max(0, index), groups.length - 1)
    if (clamped === activeIndex) {
      syncTrackPosition(clamped, smooth ? 'smooth' : 'instant')
      return
    }
    activeIndex = clamped
    setActiveGroup(fid, clamped)
    scrollActiveTabIntoView(clamped)
    syncTrackPosition(clamped, smooth ? 'smooth' : 'instant')
  }

  function stepGroup(delta: number) {
    goToGroup(activeIndex + delta)
  }

  function scrollActiveTabIntoView(index: number) {
    tick().then(() => {
      const btn = tabRailEl?.querySelector(`[data-tab-index="${index}"]`) as HTMLElement | null
      btn?.scrollIntoView({behavior: 'smooth', inline: 'center', block: 'nearest'})
    })
  }

  async function loadBookmarks(targetFid: string, preserveIndex = true) {
    if (!targetFid) {
      groups = []
      loading = false
      loadError = false
      return
    }
    if (!preserveIndex) {
      loading = true
    }
    loadError = false
    try {
      const res = await chrome.bookmarks.getSubTree(targetFid)
      const root = res[0]
      if (!root) {
        groups = []
        loadError = true
        return
      }
      const nextGroups = extractGroups(root.children ?? [], root.title || 'Bookmarks', root.id)
      groups = nextGroups
      if (nextGroups.length === 0) {
        activeIndex = 0
        editing = false
      } else if (preserveIndex) {
        activeIndex = Math.min(activeIndex, nextGroups.length - 1)
      } else {
        const saved = await getActiveGroup(targetFid)
        activeIndex = Math.min(saved, nextGroups.length - 1)
      }
      scrollActiveTabIntoView(activeIndex)
      await tick()
      syncTrackPosition(activeIndex, 'instant')
    } catch {
      groups = []
      loadError = true
    } finally {
      loading = false
    }
  }

  function openBookmark(url: string, background = false) {
    if (mode === 'popup' || background || mem.openInNewTab) {
      if (typeof chrome !== 'undefined' && chrome.tabs?.create) {
        chrome.tabs.create({url, active: !background})
      } else {
        window.open(url, '_blank', 'noopener,noreferrer')
      }
    } else {
      location.href = url
    }
  }

  function handleShiftWheel(e: WheelEvent) {
    if (isSearching || groups.length < 2) return
    const target = e.target as HTMLElement | null
    if (target && tabRailEl?.contains(target)) return

    if (!e.shiftKey || Math.abs(e.deltaY) === 0 || Math.abs(e.deltaX) !== 0) return
    e.preventDefault()

    if (shiftWheelLocked) return
    stepGroup(Math.sign(e.deltaY))
    shiftWheelLocked = true
    if (shiftWheelTimer) clearTimeout(shiftWheelTimer)
    shiftWheelTimer = setTimeout(() => {
      shiftWheelLocked = false
    }, 220)
  }

  function getSearchColumnCount(): number {
    if (!searchGridEl) return 1
    const cols = getComputedStyle(searchGridEl).gridTemplateColumns.trim()
    if (!cols) return 1
    return cols.split(/\s+/).length
  }

  function handleSearchKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      if (query) {
        query = ''
      } else {
        searchInput?.blur()
      }
      return
    }
    if (!isSearching || searchResults.length === 0) return

    const cols = getSearchColumnCount()
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      selectedResultIndex = (selectedResultIndex + 1) % searchResults.length
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      selectedResultIndex = (selectedResultIndex - 1 + searchResults.length) % searchResults.length
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      selectedResultIndex = Math.min(searchResults.length - 1, selectedResultIndex + cols)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      selectedResultIndex = Math.max(0, selectedResultIndex - cols)
    } else if (e.key === 'Enter' && selectedResultIndex >= 0) {
      e.preventDefault()
      const hit = searchResults[selectedResultIndex]
      if (hit) openBookmark(hit.url, e.metaKey || e.ctrlKey)
    }
  }

  function scheduleUndoDismiss() {
    if (undoTimer) clearTimeout(undoTimer)
    undoTimer = setTimeout(() => {
      undoStack = []
      undoTimer = null
    }, 6000)
  }

  function dismissUndo() {
    if (undoTimer) {
      clearTimeout(undoTimer)
      undoTimer = null
    }
    undoStack = []
  }

  async function deleteBookmark(item: BookmarkItem) {
    const entry: UndoEntry = {
      parentId: item.parentId,
      index: item.index,
      title: item.title,
      url: item.url,
    }
    const prevGroups = groups
    undoStack = [...undoStack, entry]
    scheduleUndoDismiss()

    // Optimistic UI removal
    groups = groups
      .map(g => ({...g, items: g.items.filter(x => x.id !== item.id)}))
      .filter(g => g.items.length > 0)
    if (groups.length === 0) {
      activeIndex = 0
      editing = false
    } else if (activeIndex >= groups.length) {
      activeIndex = groups.length - 1
      await tick()
      syncTrackPosition(activeIndex, 'instant')
    }

    try {
      await chrome.bookmarks.remove(item.id)
    } catch {
      groups = prevGroups
      undoStack = undoStack.filter(u => u !== entry)
      if (undoStack.length === 0) dismissUndo()
    }
  }

  async function undoDelete() {
    if (undoStack.length === 0) return
    const last = undoStack[undoStack.length - 1]
    undoStack = undoStack.slice(0, -1)
    if (undoStack.length === 0 && undoTimer) {
      clearTimeout(undoTimer)
      undoTimer = null
    } else if (undoStack.length > 0) {
      scheduleUndoDismiss()
    }

    try {
      await chrome.bookmarks.create({
        parentId: last.parentId,
        index: last.index,
        title: last.title,
        url: last.url,
      })
    } catch {
      await chrome.bookmarks.create({
        parentId: last.parentId,
        title: last.title,
        url: last.url,
      })
    }
    await loadBookmarks(fid, true)
  }

  async function saveBookmark(id: string, data: {title: string; url: string}) {
    await chrome.bookmarks.update(id, {title: data.title, url: data.url})
    groups = groups.map(g => ({
      ...g,
      items: g.items.map(item =>
        item.id === id ? {...item, title: data.title, url: data.url} : item
      ),
    }))
    editingItem = null
  }

  function handleGlobalKeyDown(e: KeyboardEvent) {
    const target = e.target as HTMLElement | null
    const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      searchInput?.focus()
      searchInput?.select()
      return
    }

    if (isTyping || mem.pickingFolder || editingItem) return

    if (e.key === 'Escape' && editing) {
      e.preventDefault()
      editing = false
      return
    }

    if (e.key === '/') {
      e.preventDefault()
      searchInput?.focus()
      return
    }

    if (!isSearching && groups.length > 1) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        stepGroup(-1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        stepGroup(1)
      } else if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1
        if (idx < groups.length) {
          e.preventDefault()
          goToGroup(idx)
        }
      }
    }
  }

  $effect(() => {
    loadBookmarks(fid, false)
  })

  $effect(() => {
    if (mem.pickingFolder && editing) {
      editing = false
    }
  })

  $effect(() => {
    const searching = isSearching
    if (wasSearching && !searching) {
      tick().then(() => syncTrackPosition(activeIndex, 'instant'))
    }
    wasSearching = searching
  })

  $effect(() => {
    const el = trackEl
    if (!el) return

    const controller = new AbortController()
    const {signal} = controller

    const onUserInterrupt = () => {
      clearProgrammatic()
    }

    const onUserWheel = (e: WheelEvent) => {
      if (!e.shiftKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        clearProgrammatic()
      }
    }

    const onScroll = () => {
      const width = el.clientWidth
      if (width <= 0 || groups.length === 0) return

      if (programmaticTarget !== null) {
        if (Math.abs(el.scrollLeft - programmaticTarget * width) <= 2) {
          clearProgrammatic()
        }
        return
      }

      const nearest = Math.min(Math.max(0, Math.round(el.scrollLeft / width)), groups.length - 1)
      if (nearest !== activeIndex) {
        commitActiveIndex(nearest, false)
      }
    }

    const onSettled = (e: Event) => {
      clearProgrammatic()
      const width = el.clientWidth
      if (width <= 0 || groups.length === 0) return

      const snapTarget = (e as ScrollSnapEvent).snapTargetInline
      const fromDataset = snapTarget?.dataset?.groupIndex
      const parsed = fromDataset !== undefined ? Number(fromDataset) : NaN
      const next = Number.isFinite(parsed)
        ? Math.min(Math.max(0, parsed), groups.length - 1)
        : Math.min(Math.max(0, Math.round(el.scrollLeft / width)), groups.length - 1)

      commitActiveIndex(next, true)
    }

    el.addEventListener('pointerdown', onUserInterrupt, {passive: true, signal})
    el.addEventListener('touchstart', onUserInterrupt, {passive: true, signal})
    el.addEventListener('wheel', onUserWheel, {passive: true, signal})
    el.addEventListener('scroll', onScroll, {passive: true, signal})
    el.addEventListener('scrollend', onSettled, {passive: true, signal})
    if ('onscrollsnapchange' in HTMLElement.prototype) {
      el.addEventListener('scrollsnapchange', onSettled, {passive: true, signal})
    }

    let lastWidth = el.clientWidth
    const ro = new ResizeObserver(() => {
      const nextWidth = el.clientWidth
      if (nextWidth > 0 && nextWidth !== lastWidth) {
        lastWidth = nextWidth
        syncTrackPosition(activeIndex, 'instant')
      }
    })
    ro.observe(el)

    return () => {
      controller.abort()
      ro.disconnect()
      clearProgrammatic()
    }
  })

  onMount(() => {
    const signal = getAbortSignal()
    const reloadDebounced = debounce(() => {
      loadBookmarks(fid, true)
    }, 0.15)

    on(window, 'keydown', handleGlobalKeyDown, {signal})
    on(window, 'wheel', handleShiftWheel, {passive: false, signal})

    const bm = chrome.bookmarks
    bm.onCreated?.addListener(reloadDebounced)
    bm.onRemoved?.addListener(reloadDebounced)
    bm.onChanged?.addListener(reloadDebounced)
    bm.onMoved?.addListener(reloadDebounced)
    bm.onChildrenReordered?.addListener(reloadDebounced)

    return () => {
      clearProgrammatic()
      if (shiftWheelTimer) clearTimeout(shiftWheelTimer)
      if (undoTimer) clearTimeout(undoTimer)
      bm.onCreated?.removeListener(reloadDebounced)
      bm.onRemoved?.removeListener(reloadDebounced)
      bm.onChanged?.removeListener(reloadDebounced)
      bm.onMoved?.removeListener(reloadDebounced)
      bm.onChildrenReordered?.removeListener(reloadDebounced)
    }
  })

  const gridClass = $derived(
    mem.density === 'compact'
      ? (mode === 'home'
          ? 'grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2.5'
          : 'grid grid-cols-7 gap-2')
      : (mode === 'home'
          ? 'grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4'
          : 'grid grid-cols-6 gap-2.5')
  )
</script>

<div class="w-full h-full flex flex-col overflow-hidden relative">
  <!-- Header: Search + Group Tabs -->
  <header class={['w-full shrink-0 flex flex-col items-center z-10', mode === 'home' ? 'pt-7 pb-3 px-6 gap-4' : 'pt-4 pb-2.5 px-4 gap-3']}>
    <div
      class={[
        'dove-surface relative flex items-center w-full rounded-full transition-all duration-160',
        mode === 'home' ? 'max-w-md h-10 px-4 gap-2.5' : 'max-w-sm h-9 px-3.5 gap-2',
        searchFocused && 'shadow-[0_0_0_2px_var(--ring)]',
      ]}
    >
      <Search size={mode === 'home' ? 15 : 14} class="shrink-0" style="color: var(--ink-muted);" />
      <input
        bind:this={searchInput}
        bind:value={query}
        type="text"
        autocomplete="off"
        spellcheck="false"
        placeholder={t('search_placeholder', 'Search bookmarks...')}
        onfocus={() => (searchFocused = true)}
        onblur={() => (searchFocused = false)}
        onkeydown={handleSearchKeyDown}
        class={[
          'w-full h-full bg-transparent border-0 outline-none focus-visible:outline-none placeholder:text-[var(--ink-muted)]',
          mode === 'home' ? 'text-[13.5px]' : 'text-[13px]',
        ]}
        style="color: var(--ink-primary);"
      />
      {#if query}
        <button
          type="button"
          onclick={() => {
            query = ''
            searchInput?.focus()
          }}
          aria-label={t('clear_search', 'Clear search')}
          class="w-5.5 h-5.5 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors hover:bg-[var(--surface-subtle)] active:scale-90"
          style="color: var(--ink-muted);"
        >
          <X size={13} />
        </button>
      {:else if !searchFocused}
        <kbd
          class="text-[11px] font-medium px-1.5 py-0.5 rounded-md shrink-0 leading-none select-none"
          style="background: var(--surface-subtle); color: var(--ink-muted);"
        >/</kbd>
      {/if}
    </div>

    {#if !loading && !loadError && !isSearching && groups.length > 1}
      <div
        bind:this={tabRailEl}
        role="tablist"
        aria-label={t('bookmark_folder', 'Bookmark folder')}
        class="no-scrollbar flex items-center gap-1 max-w-full overflow-x-auto p-1 rounded-full dove-surface"
      >
        {#each groups as g, i (g.id)}
          {@const active = i === activeIndex}
          <button
            type="button"
            role="tab"
            data-tab-index={i}
            aria-selected={active}
            onclick={() => goToGroup(i)}
            class={[
              'shrink-0 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium leading-none whitespace-nowrap cursor-pointer transition-all duration-160 active:scale-[0.97]',
              active ? 'shadow-xs' : 'hover:bg-[var(--surface-subtle)]',
            ]}
            style:background={active ? 'var(--surface-hover)' : 'transparent'}
            style:color={active ? 'var(--ink-primary)' : 'var(--ink-secondary)'}
          >
            {g.title}
          </button>
        {/each}
      </div>
    {:else if !loading && !loadError && !isSearching && groups.length === 1}
      <div class="flex items-center gap-2">
        <span
          class="text-[12.5px] font-semibold px-3 py-1 rounded-full dove-surface"
          style="color: var(--ink-secondary);"
        >
          {groups[0].title}
        </span>
      </div>
    {/if}

    {#if editing && !loading && !loadError && groups.length > 0}
      <div
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-medium"
        style="background: var(--accent-soft); color: var(--accent);"
      >
        <span>{t('edit_hint', 'Click a tile to edit · Click × to delete')}</span>
      </div>
    {/if}
  </header>

  <!-- Main Stage -->
  <main bind:this={stageEl} class="group/stage flex-1 min-h-0 relative overflow-hidden">
    {#if loading}
      <div
        class={[
          'w-full h-full flex items-start justify-center overflow-hidden',
          mode === 'home' ? 'px-6 pt-6 pb-10' : 'px-6 pt-3 pb-8',
        ]}
      >
        <div class={gridClass}>
          {#each Array(12) as _, idx (idx)}
            <div
              class={[
                'rounded-2xl corner-squircle dove-skeleton',
                mem.density === 'compact'
                  ? (mode === 'home' ? 'w-24 h-24' : 'w-21.5 h-21.5')
                  : (mode === 'home' ? 'w-30 h-29' : 'w-26 h-25'),
              ]}
            ></div>
          {/each}
        </div>
      </div>
    {:else if loadError || groups.length === 0}
      <div class="w-full h-full flex flex-col items-center justify-center text-center px-6 pb-12">
        <div
          class="w-14 h-14 rounded-2xl corner-squircle flex items-center justify-center mb-4 dove-surface"
          style="color: var(--accent);"
        >
          <FolderOpen size={26} strokeWidth={1.7} />
        </div>
        <h2 class="text-[15px] font-semibold" style="color: var(--ink-primary);">
          {loadError
            ? t('folder_missing', 'Selected bookmark folder was not found.')
            : t('empty_folder_title', 'No bookmarks in this folder')}
        </h2>
        <p class="text-[13px] mt-1.5 max-w-xs leading-relaxed" style="color: var(--ink-muted);">
          {t('empty_folder_desc', 'Add bookmarks to this folder in Chrome, or choose another folder.')}
        </p>
        <button
          type="button"
          onclick={() => (mem.pickingFolder = true)}
          class="mt-5 h-9 px-4.5 rounded-xl corner-squircle text-[13px] font-semibold cursor-pointer transition-all duration-150 hover:opacity-92 active:scale-[0.97]"
          style:background="var(--accent-fill)"
          style:color="var(--accent-ink)"
        >
          {t('choose_a_different_bookmark_folder', 'Switch bookmark folder')}
        </button>
      </div>
    {:else}
      {#if isSearching}
        <div
          class={[
            'w-full h-full overflow-y-auto themed-scroll',
            mode === 'home' ? 'px-6 pt-6 pb-16' : 'px-6 pt-3 pb-12',
          ]}
        >
          {#if searchResults.length === 0}
            <div class="flex flex-col items-center justify-center pt-16 text-center">
              <Search size={28} strokeWidth={1.6} style="color: var(--ink-muted);" class="opacity-60 mb-3" />
              <p class="text-[14px] font-semibold" style="color: var(--ink-primary);">
                {t('search_empty', 'No matching bookmarks')}
              </p>
              <p class="text-[12.5px] mt-1" style="color: var(--ink-muted);">
                {t('search_empty_desc', 'Try a different keyword or URL.')}
              </p>
            </div>
          {:else}
            <div class="w-fit max-w-full mx-auto">
              <div bind:this={searchGridEl} class={gridClass}>
                {#each searchResults as item, idx (item.id)}
                  <BookmarkTile
                    title={item.title}
                    url={item.url}
                    {mode}
                    density={mem.density}
                    openInNewTab={mem.openInNewTab}
                    highlighted={!editing && idx === selectedResultIndex}
                    groupLabel={groups.length > 1 ? item.groupTitle : undefined}
                    {editing}
                    onDelete={() => deleteBookmark(item)}
                    onEdit={() => (editingItem = item)}
                  />
                {/each}
              </div>
            </div>
          {/if}
        </div>
      {/if}

      <!-- Native CSS Scroll-Snap Carousel Track -->
      <div
        bind:this={trackEl}
        class={[
          'no-scrollbar w-full h-full flex overflow-x-auto overflow-y-hidden snap-x snap-mandatory overscroll-x-contain',
          isSearching && 'hidden',
        ]}
      >
        {#each groups as g, gi (g.id)}
          <div
            role="tabpanel"
            aria-label={g.title}
            data-group-index={gi}
            inert={gi !== activeIndex}
            class={[
              'w-full h-full shrink-0 snap-start snap-always overflow-y-auto overscroll-y-contain themed-scroll flex flex-col',
              mode === 'home' ? 'px-6 pt-6 pb-10' : 'px-6 pt-3 pb-8',
            ]}
          >
            <div class="w-fit max-w-full mx-auto">
              <div class={gridClass}>
                {#each g.items as item (item.id)}
                  <BookmarkTile
                    title={item.title}
                    url={item.url}
                    {mode}
                    density={mem.density}
                    openInNewTab={mem.openInNewTab}
                    {editing}
                    onDelete={() => deleteBookmark(item)}
                    onEdit={() => (editingItem = item)}
                  />
                {/each}
              </div>
            </div>
          </div>
        {/each}
      </div>

      <!-- Prev / Next Edge Buttons -->
      {#if !isSearching && groups.length > 1}
        <button
          type="button"
          onclick={() => stepGroup(-1)}
          disabled={activeIndex === 0}
          aria-label={t('prev_group', 'Previous group')}
          class={[
            'dove-surface absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-all duration-160 active:scale-92',
            activeIndex === 0
              ? 'opacity-0 pointer-events-none'
              : 'opacity-0 group-hover/stage:opacity-100 focus-visible:opacity-100 hover:bg-[var(--surface-hover)]',
          ]}
          style="color: var(--ink-secondary);"
        >
          <ChevronLeft size={18} strokeWidth={2} />
        </button>

        <button
          type="button"
          onclick={() => stepGroup(1)}
          disabled={activeIndex === groups.length - 1}
          aria-label={t('next_group', 'Next group')}
          class={[
            'dove-surface absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-all duration-160 active:scale-92',
            activeIndex === groups.length - 1
              ? 'opacity-0 pointer-events-none'
              : 'opacity-0 group-hover/stage:opacity-100 focus-visible:opacity-100 hover:bg-[var(--surface-hover)]',
          ]}
          style="color: var(--ink-secondary);"
        >
          <ChevronRight size={18} strokeWidth={2} />
        </button>
      {/if}
    {/if}
  </main>

  <!-- Bottom Pagination Dots -->
  {#if !loading && !loadError && !isSearching && groups.length > 1}
    <footer class="shrink-0 h-12 flex items-center justify-center gap-1.5 px-16">
      {#each groups as g, i (g.id)}
        {@const active = i === activeIndex}
        <Tooltip title={g.title} placement="top">
          <button
            type="button"
            aria-label={g.title}
            aria-current={active ? 'true' : undefined}
            onclick={() => goToGroup(i)}
            class={[
              'h-2 rounded-full cursor-pointer transition-all duration-200',
              active ? 'w-6' : 'w-2 hover:scale-125',
            ]}
            style:background={active ? 'var(--accent)' : 'var(--surface-border-strong)'}
          ></button>
        </Tooltip>
      {/each}
    </footer>
  {:else}
    <div class="shrink-0 h-6"></div>
  {/if}

  <!-- Undo Delete Toast -->
  {#if undoStack.length > 0}
    {@const latest = undoStack[undoStack.length - 1]}
    <div
      role="status"
      aria-live="polite"
      class="dove-panel fixed left-1/2 -translate-x-1/2 bottom-15 z-50 flex items-center gap-3 pl-4 pr-2.5 py-2 rounded-full max-w-[calc(100%-32px)]"
      style="animation: dove-pop-in 170ms cubic-bezier(0.22, 1, 0.36, 1) both;"
    >
      <span class="text-[12.5px] font-medium truncate max-w-56" style="color: var(--ink-primary);">
        {t('deleted_toast', `Deleted "${latest.title}"`, latest.title)}
      </span>
      <button
        type="button"
        onclick={undoDelete}
        class="inline-flex items-center gap-1 h-7 px-3 rounded-full text-[12px] font-semibold cursor-pointer shrink-0 transition-opacity hover:opacity-90 active:scale-[0.97]"
        style:background="var(--accent-fill)"
        style:color="var(--accent-ink)"
      >
        <Undo2 size={13} strokeWidth={2.2} />
        <span>{t('undo', 'Undo')}</span>
      </button>
      <button
        type="button"
        onclick={dismissUndo}
        aria-label={t('close', 'Close')}
        class="w-6.5 h-6.5 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors hover:bg-[var(--surface-subtle)]"
        style="color: var(--ink-muted);"
      >
        <X size={13} />
      </button>
    </div>
  {/if}

  <!-- Bottom-Right Action Dock -->
  <div class="fixed right-4 bottom-4 z-40 flex items-center gap-2">
    {#if !loading && !loadError && groups.length > 0}
      {#if editing}
        <button
          type="button"
          onclick={() => (editing = false)}
          class="inline-flex items-center gap-1.5 h-9.5 px-3.5 rounded-full text-[12.5px] font-semibold cursor-pointer shadow-sm transition-all duration-160 hover:opacity-92 active:scale-95"
          style:background="var(--accent-fill)"
          style:color="var(--accent-ink)"
        >
          <Check size={15} strokeWidth={2.4} />
          <span>{t('done', 'Done')}</span>
        </button>
      {:else}
        <Tooltip title={t('edit_mode', 'Edit bookmarks')} placement="top">
          <button
            type="button"
            aria-label={t('edit_mode', 'Edit bookmarks')}
            onclick={() => (editing = true)}
            class="dove-surface w-9.5 h-9.5 rounded-full flex items-center justify-center cursor-pointer shadow-sm transition-all duration-160 hover:bg-[var(--surface-hover)] active:scale-95"
            style="color: var(--ink-secondary);"
          >
            <Pencil size={15} strokeWidth={1.9} />
          </button>
        </Tooltip>
      {/if}
    {/if}

    <SettingsPopover {mode} />
  </div>

  <EditBookmarkDialog
    bookmark={editingItem}
    onClose={() => (editingItem = null)}
    onSave={saveBookmark}
  />
</div>
