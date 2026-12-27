<script lang="ts">
  import {Check, Folder, FolderOpen, Search, X} from '@lucide/svelte'
  import {onMount, tick} from 'svelte'
  import {t} from '$lib/core'
  import {mem, setFid} from '$lib/store.svelte'

  interface Props {
    canCancel?: boolean
    onCancel?: () => void
  }

  let {canCancel = false, onCancel}: Props = $props()

  type FolderItem = {
    id: string
    name: string
    depth: number
    count: number
    path: string
  }

  let folders = $state.raw<FolderItem[]>([])
  let loading = $state(true)
  let query = $state('')
  let selectedId = $state(mem.fid || '')
  let filterInput = $state.raw<HTMLInputElement>()
  let listEl = $state.raw<HTMLDivElement>()

  function countBookmarks(node: chrome.bookmarks.BookmarkTreeNode): number {
    let total = 0
    if (node.children) {
      for (const child of node.children) {
        if (child.url) total += 1
        else if (child.children) total += countBookmarks(child)
      }
    }
    return total
  }

  function formatFolders(
    nodes: chrome.bookmarks.BookmarkTreeNode[],
    depth = 0,
    parentPath: string[] = []
  ): FolderItem[] {
    const results: FolderItem[] = []
    for (const item of nodes) {
      if (!item.children) continue
      const title = item.title?.trim()
      const nextDepth = title ? depth + 1 : depth
      const nextPath = title ? [...parentPath, title] : parentPath
      if (title) {
        results.push({
          id: item.id,
          name: title,
          depth,
          count: countBookmarks(item),
          path: nextPath.join(' / '),
        })
      }
      results.push(...formatFolders(item.children, nextDepth, nextPath))
    }
    return results
  }

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase()
    if (!q) return folders
    return folders.filter(f => f.name.toLowerCase().includes(q) || f.path.toLowerCase().includes(q))
  })

  function confirmSelection(id = selectedId) {
    if (!id) return
    setFid(id)
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape' && canCancel && onCancel) {
      e.preventDefault()
      onCancel()
      return
    }
    if (!filtered.length) return

    const idx = filtered.findIndex(f => f.id === selectedId)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = filtered[(idx + 1) % filtered.length]
      selectedId = next.id
      scrollSelectedIntoView(next.id)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const next = filtered[(idx - 1 + filtered.length) % filtered.length]
      selectedId = next.id
      scrollSelectedIntoView(next.id)
    } else if (e.key === 'Enter' && selectedId) {
      const stillVisible = filtered.some(f => f.id === selectedId)
      if (stillVisible) {
        e.preventDefault()
        confirmSelection(selectedId)
      }
    }
  }

  function scrollSelectedIntoView(id: string) {
    tick().then(() => {
      const el = listEl?.querySelector(`[data-folder-id="${CSS.escape(id)}"]`)
      el?.scrollIntoView({block: 'nearest'})
    })
  }

  onMount(() => {
    chrome.bookmarks
      .getTree()
      .then(tree => {
        folders = formatFolders(tree)
        if (selectedId && !folders.some(f => f.id === selectedId)) {
          selectedId = ''
        }
        if (!selectedId && folders.length > 0) {
          const withItems = folders.find(f => f.count > 0)
          selectedId = (withItems ?? folders[0]).id
        }
      })
      .finally(() => {
        loading = false
        tick().then(() => filterInput?.focus())
      })
  })
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="w-full h-full flex items-center justify-center p-4"
  onkeydown={handleKeyDown}
>
  <div
    class="dove-panel w-full max-w-md rounded-2xl corner-squircle overflow-hidden flex flex-col max-h-[min(520px,calc(100vh-32px))]"
    style="animation: dove-pop-in 200ms cubic-bezier(0.22, 1, 0.36, 1) both;"
  >
    <header class="px-5 pt-5 pb-3 flex items-start justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <div
          class="w-9 h-9 rounded-xl corner-squircle flex items-center justify-center shrink-0"
          style="background: var(--accent-soft); color: var(--accent);"
        >
          <FolderOpen size={18} strokeWidth={2} />
        </div>
        <div class="min-w-0">
          <h1 class="text-[15px] font-semibold tracking-[-0.01em] truncate" style="color: var(--ink-primary);">
            {canCancel
              ? t('bookmark_folder', 'Bookmark folder')
              : t('please_select_a_bookmark_folder_first', 'Please select a bookmark folder first')}
          </h1>
        </div>
      </div>

      {#if canCancel && onCancel}
        <button
          type="button"
          onclick={onCancel}
          aria-label={t('close', 'Close')}
          class="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors hover:bg-[var(--surface-subtle)] active:scale-95"
          style="color: var(--ink-muted);"
        >
          <X size={16} />
        </button>
      {/if}
    </header>

    <div class="px-5 pb-3">
      <div
        class="relative flex items-center rounded-xl corner-squircle h-9 px-3 gap-2 transition-shadow focus-within:shadow-[0_0_0_2px_var(--ring)]"
        style="background: var(--surface-subtle);"
      >
        <Search size={14} class="shrink-0" style="color: var(--ink-muted);" />
        <input
          bind:this={filterInput}
          bind:value={query}
          type="text"
          autocomplete="off"
          spellcheck="false"
          placeholder={t('folder_filter_placeholder', 'Filter folders...')}
          class="w-full h-full bg-transparent border-0 outline-none focus-visible:outline-none text-[13px] placeholder:text-[var(--ink-muted)]"
          style="color: var(--ink-primary);"
        />
        {#if query}
          <button
            type="button"
            onclick={() => {
              query = ''
              filterInput?.focus()
            }}
            aria-label={t('clear_search', 'Clear search')}
            class="w-5 h-5 rounded-full flex items-center justify-center cursor-pointer hover:bg-[var(--surface-border)]"
            style="color: var(--ink-muted);"
          >
            <X size={12} />
          </button>
        {/if}
      </div>
    </div>

    <div
      bind:this={listEl}
      role="listbox"
      aria-label={t('bookmark_folder', 'Bookmark folder')}
      class="flex-1 overflow-y-auto px-3 pb-2 themed-scroll min-h-[160px]"
    >
      {#if loading}
        <div class="flex flex-col gap-1.5 px-2 py-1">
          {#each [1, 2, 3, 4] as row (row)}
            <div class="h-9 rounded-lg dove-skeleton"></div>
          {/each}
        </div>
      {:else if filtered.length === 0}
        <div class="flex flex-col items-center justify-center py-10 text-center px-4">
          <Folder size={24} style="color: var(--ink-muted);" class="opacity-60 mb-2" />
          <p class="text-[13px] font-medium" style="color: var(--ink-secondary);">
            {t('no_folders', 'No matching folders')}
          </p>
        </div>
      {:else}
        <div class="flex flex-col gap-0.5">
          {#each filtered as folder (folder.id)}
            {@const isSelected = folder.id === selectedId}
            {@const indent = query.trim() ? 0 : Math.min(folder.depth, 5) * 14}
            <button
              type="button"
              role="option"
              data-folder-id={folder.id}
              aria-selected={isSelected}
              onclick={() => (selectedId = folder.id)}
              ondblclick={() => confirmSelection(folder.id)}
              style:padding-left="{12 + indent}px"
              class={[
                'w-full flex items-center gap-2.5 pr-3 py-2 rounded-xl corner-squircle text-left cursor-pointer transition-colors duration-120 active:scale-[0.99]',
                isSelected
                  ? 'bg-[var(--accent-soft)]'
                  : 'hover:bg-[var(--surface-subtle)]',
              ]}
            >
              {#if isSelected}
                <FolderOpen size={15} class="shrink-0" style="color: var(--accent);" />
              {:else}
                <Folder size={15} class="shrink-0" style="color: var(--ink-muted);" />
              {/if}

              <span class="flex-1 min-w-0 flex flex-col">
                <span
                  class="text-[13px] font-medium truncate leading-tight"
                  style:color={isSelected ? 'var(--accent)' : 'var(--ink-primary)'}
                >
                  {folder.name}
                </span>
                {#if query.trim() && folder.path !== folder.name}
                  <span class="text-[11px] truncate leading-tight mt-0.5" style="color: var(--ink-muted);">
                    {folder.path}
                  </span>
                {/if}
              </span>

              <span
                class="text-[11px] tabular-nums px-1.5 py-0.5 rounded-md shrink-0"
                style:color={isSelected ? 'var(--accent)' : 'var(--ink-muted)'}
                style:background={isSelected ? 'var(--surface-elevated)' : 'var(--surface-subtle)'}
              >
                {folder.count}
              </span>

              <span class="w-4 flex items-center justify-center shrink-0">
                {#if isSelected}
                  <Check size={14} strokeWidth={2.5} style="color: var(--accent);" />
                {/if}
              </span>
            </button>
          {/each}
        </div>
      {/if}
    </div>

    <footer
      class="px-5 py-3.5 flex items-center justify-end gap-2"
      style="border-top: 1px solid var(--surface-border);"
    >
      {#if canCancel && onCancel}
        <button
          type="button"
          onclick={onCancel}
          class="h-8.5 px-4 rounded-xl corner-squircle text-[13px] font-medium cursor-pointer transition-colors hover:bg-[var(--surface-subtle)] active:scale-[0.97]"
          style="color: var(--ink-secondary);"
        >
          {t('cancel', 'Cancel')}
        </button>
      {/if}
      <button
        type="button"
        disabled={!selectedId}
        onclick={() => confirmSelection()}
        class="h-8.5 px-5 rounded-xl corner-squircle text-[13px] font-semibold cursor-pointer transition-all duration-150 hover:opacity-92 active:scale-[0.97] disabled:opacity-45 disabled:cursor-not-allowed"
        style:background="var(--accent-fill)"
        style:color="var(--accent-ink)"
      >
        {t('ok', 'OK')}
      </button>
    </footer>
  </div>
</div>
