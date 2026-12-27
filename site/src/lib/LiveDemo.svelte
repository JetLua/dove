<script lang="ts">
  import {Check, Pencil, RotateCcw, Search, Undo2, X} from '@lucide/svelte'
  import {tick} from 'svelte'
  import {copy, ui} from '$lib/i18n.svelte'

  type DemoItem = {
    id: string
    title: string
    letter: string
    tone: string
  }

  type DemoGroup = {
    id: string
    title: string
    items: DemoItem[]
  }

  const INITIAL_GROUPS: DemoGroup[] = [
    {
      id: 'workspace',
      title: 'Workspace',
      items: [
        {id: 'w1', title: 'GitHub', letter: 'G', tone: 'bg-indigo-500/15 text-indigo-700 dark:bg-indigo-400/22 dark:text-indigo-200'},
        {id: 'w2', title: 'Linear', letter: 'L', tone: 'bg-sky-500/15 text-sky-700 dark:bg-sky-400/22 dark:text-sky-200'},
        {id: 'w3', title: 'Figma', letter: 'F', tone: 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/22 dark:text-emerald-200'},
        {id: 'w4', title: 'Notion', letter: 'N', tone: 'bg-teal-500/15 text-teal-700 dark:bg-teal-400/22 dark:text-teal-200'},
        {id: 'w5', title: 'Slack', letter: 'S', tone: 'bg-rose-500/15 text-rose-700 dark:bg-rose-400/22 dark:text-rose-200'},
        {id: 'w6', title: 'Gmail', letter: 'M', tone: 'bg-amber-500/15 text-amber-800 dark:bg-amber-400/22 dark:text-amber-200'},
        {id: 'w7', title: 'Calendar', letter: 'C', tone: 'bg-violet-500/15 text-violet-700 dark:bg-violet-400/22 dark:text-violet-200'},
        {id: 'w8', title: 'Vercel', letter: 'V', tone: 'bg-sky-500/15 text-sky-700 dark:bg-sky-400/22 dark:text-sky-200'},
        {id: 'w9', title: 'Cloudflare', letter: 'C', tone: 'bg-orange-500/15 text-orange-800 dark:bg-orange-400/22 dark:text-orange-200'},
        {id: 'w10', title: 'Stripe', letter: 'S', tone: 'bg-indigo-500/15 text-indigo-700 dark:bg-indigo-400/22 dark:text-indigo-200'},
      ],
    },
    {
      id: 'dev',
      title: 'Dev Tools',
      items: [
        {id: 'd1', title: 'MDN Docs', letter: 'M', tone: 'bg-sky-500/15 text-sky-700 dark:bg-sky-400/22 dark:text-sky-200'},
        {id: 'd2', title: 'Svelte', letter: 'S', tone: 'bg-orange-500/15 text-orange-800 dark:bg-orange-400/22 dark:text-orange-200'},
        {id: 'd3', title: 'Tailwind', letter: 'T', tone: 'bg-teal-500/15 text-teal-700 dark:bg-teal-400/22 dark:text-teal-200'},
        {id: 'd4', title: 'Vite', letter: 'V', tone: 'bg-violet-500/15 text-violet-700 dark:bg-violet-400/22 dark:text-violet-200'},
        {id: 'd5', title: 'Bun', letter: 'B', tone: 'bg-amber-500/15 text-amber-800 dark:bg-amber-400/22 dark:text-amber-200'},
        {id: 'd6', title: 'TypeScript', letter: 'T', tone: 'bg-indigo-500/15 text-indigo-700 dark:bg-indigo-400/22 dark:text-indigo-200'},
      ],
    },
    {
      id: 'design',
      title: 'Design',
      items: [
        {id: 'g1', title: 'Dribbble', letter: 'D', tone: 'bg-rose-500/15 text-rose-700 dark:bg-rose-400/22 dark:text-rose-200'},
        {id: 'g2', title: 'Mobbin', letter: 'M', tone: 'bg-indigo-500/15 text-indigo-700 dark:bg-indigo-400/22 dark:text-indigo-200'},
        {id: 'g3', title: 'Raycast', letter: 'R', tone: 'bg-rose-500/15 text-rose-700 dark:bg-rose-400/22 dark:text-rose-200'},
        {id: 'g4', title: 'OKLCH', letter: 'O', tone: 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/22 dark:text-emerald-200'},
        {id: 'g5', title: 'Apple HIG', letter: 'A', tone: 'bg-sky-500/15 text-sky-700 dark:bg-sky-400/22 dark:text-sky-200'},
      ],
    },
    {
      id: 'reading',
      title: 'Reading',
      items: [
        {id: 'r1', title: 'Hacker News', letter: 'H', tone: 'bg-orange-500/15 text-orange-800 dark:bg-orange-400/22 dark:text-orange-200'},
        {id: 'r2', title: 'CSS-Tricks', letter: 'C', tone: 'bg-amber-500/15 text-amber-800 dark:bg-amber-400/22 dark:text-amber-200'},
        {id: 'r3', title: 'Smashing', letter: 'S', tone: 'bg-rose-500/15 text-rose-700 dark:bg-rose-400/22 dark:text-rose-200'},
        {id: 'r4', title: 'Josh Comeau', letter: 'J', tone: 'bg-teal-500/15 text-teal-700 dark:bg-teal-400/22 dark:text-teal-200'},
      ],
    },
  ]

  function cloneGroups(): DemoGroup[] {
    return INITIAL_GROUPS.map(g => ({...g, items: g.items.map(i => ({...i}))}))
  }

  let groups = $state<DemoGroup[]>(cloneGroups())
  let activeIndex = $state(0)
  let query = $state('')
  let editing = $state(false)
  let compact = $state(false)
  let lastDeleted = $state<{groupId: string; index: number; item: DemoItem} | null>(null)
  let undoTimer: ReturnType<typeof setTimeout> | null = null
  let trackEl = $state.raw<HTMLDivElement>()
  let programmatic = false

  const t = $derived(copy[ui.locale].demo)
  const isSearching = $derived(query.trim().length > 0)
  const searchResults = $derived.by(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const out: Array<DemoItem & {groupId: string; groupTitle: string}> = []
    for (const g of groups) {
      for (const item of g.items) {
        if (item.title.toLowerCase().includes(q) || g.title.toLowerCase().includes(q)) {
          out.push({...item, groupId: g.id, groupTitle: g.title})
        }
      }
    }
    return out
  })

  function goToGroup(index: number) {
    const clamped = Math.min(Math.max(0, index), groups.length - 1)
    activeIndex = clamped
    if (!trackEl) return
    programmatic = true
    trackEl.scrollTo({left: clamped * trackEl.clientWidth, behavior: 'smooth'})
    setTimeout(() => (programmatic = false), 550)
  }

  function handleTrackScroll() {
    if (!trackEl || programmatic || trackEl.clientWidth <= 0) return
    const next = Math.min(Math.max(0, Math.round(trackEl.scrollLeft / trackEl.clientWidth)), groups.length - 1)
    if (next !== activeIndex) activeIndex = next
  }

  function deleteTile(groupId: string, item: DemoItem) {
    const g = groups.find(x => x.id === groupId)
    if (!g) return
    const index = g.items.findIndex(x => x.id === item.id)
    if (index < 0) return
    g.items = g.items.filter(x => x.id !== item.id)
    lastDeleted = {groupId, index, item}
    if (undoTimer) clearTimeout(undoTimer)
    undoTimer = setTimeout(() => {
      lastDeleted = null
    }, 5500)
  }

  function undoDelete() {
    if (!lastDeleted) return
    const {groupId, index, item} = lastDeleted
    const g = groups.find(x => x.id === groupId)
    if (g) {
      const next = [...g.items]
      next.splice(Math.min(index, next.length), 0, item)
      g.items = next
    }
    lastDeleted = null
    if (undoTimer) clearTimeout(undoTimer)
  }

  function resetDemo() {
    groups = cloneGroups()
    query = ''
    editing = false
    lastDeleted = null
    activeIndex = 0
    tick().then(() => {
      if (trackEl) trackEl.scrollLeft = 0
    })
  }
</script>

<div class="dove-panel rounded-3xl corner-squircle overflow-hidden border border-[var(--surface-border)]">
  <!-- Browser Chrome Bar -->
  <div
    class="h-10 px-4 flex items-center justify-between gap-3"
    style="border-bottom: 1px solid var(--surface-border); background: var(--surface-subtle);"
  >
    <div class="flex items-center gap-1.5 shrink-0" aria-hidden="true">
      <span class="w-2.5 h-2.5 rounded-full bg-rose-400/80"></span>
      <span class="w-2.5 h-2.5 rounded-full bg-amber-400/80"></span>
      <span class="w-2.5 h-2.5 rounded-full bg-emerald-400/80"></span>
    </div>

    <div
      class="flex-1 max-w-xs h-6 rounded-full flex items-center justify-center gap-1.5 text-[11px] font-medium px-3"
      style="background: var(--surface); color: var(--ink-muted);"
    >
      <img src="/logo.png" alt="" class="w-3.5 h-3.5 object-contain" />
      <span>{t.newTab}</span>
    </div>

    <div class="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onclick={() => (compact = !compact)}
        class="h-6 px-2 rounded-md text-[11px] font-medium cursor-pointer transition-colors hover:bg-[var(--surface)]"
        style="color: var(--ink-secondary);"
      >
        {compact ? t.compact : t.comfortable}
      </button>
      <button
        type="button"
        onclick={resetDemo}
        aria-label={t.reset}
        title={t.reset}
        class="w-6 h-6 rounded-md flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--surface)]"
        style="color: var(--ink-muted);"
      >
        <RotateCcw size={12} />
      </button>
    </div>
  </div>

  <!-- Live Speed Dial Canvas -->
  <div class="relative flex flex-col min-h-[350px] sm:min-h-[376px] px-4 sm:px-6 pt-4 pb-3.5">
    <!-- Search + Group Tabs -->
    <div class="flex flex-col items-center gap-3 shrink-0">
      <div
        class="dove-glass relative flex items-center w-full max-w-sm h-9 px-3.5 gap-2 rounded-full focus-within:shadow-[0_0_0_2px_var(--ring)] transition-shadow"
      >
        <Search size={14} class="shrink-0" style="color: var(--ink-muted);" />
        <input
          bind:value={query}
          type="text"
          autocomplete="off"
          placeholder={t.searchPlaceholder}
          class="w-full h-full bg-transparent border-0 outline-none focus-visible:outline-none text-[13px] placeholder:text-[var(--ink-muted)]"
          style="color: var(--ink-primary);"
        />
        {#if query}
          <button
            type="button"
            onclick={() => (query = '')}
            aria-label="Clear"
            class="w-5 h-5 rounded-full flex items-center justify-center cursor-pointer hover:bg-[var(--surface-subtle)]"
            style="color: var(--ink-muted);"
          >
            <X size={12} />
          </button>
        {:else}
          <kbd
            class="text-[10.5px] font-medium px-1.5 py-0.5 rounded-md leading-none"
            style="background: var(--surface-subtle); color: var(--ink-muted);"
          >/</kbd>
        {/if}
      </div>

      {#if !isSearching}
        <div
          role="tablist"
          aria-label="Demo bookmark groups"
          class="dove-glass no-scrollbar flex items-center gap-1 p-1 rounded-full max-w-full overflow-x-auto"
        >
          {#each groups as g, i (g.id)}
            <button
              type="button"
              role="tab"
              aria-selected={i === activeIndex}
              onclick={() => goToGroup(i)}
              class={[
                'shrink-0 px-3 py-1 rounded-full text-[12px] font-medium leading-none cursor-pointer transition-all duration-150',
                i === activeIndex ? 'shadow-xs' : 'hover:bg-[var(--surface-subtle)]',
              ]}
              style:background={i === activeIndex ? 'var(--surface-hover)' : 'transparent'}
              style:color={i === activeIndex ? 'var(--ink-primary)' : 'var(--ink-secondary)'}
            >
              {g.title}
            </button>
          {/each}
        </div>
      {/if}

      {#if editing}
        <span
          class="text-[11px] font-medium px-2.5 py-0.5 rounded-full"
          style="background: var(--accent-soft); color: var(--accent);"
        >
          {t.editHint}
        </span>
      {/if}
    </div>

    <!-- Tiles Stage -->
    <div class="flex-1 flex flex-col justify-center mt-4 mb-3">
      {#if isSearching}
        {#if searchResults.length === 0}
          <p class="text-center text-[13px] py-12" style="color: var(--ink-muted);">
            {t.emptySearch}
          </p>
        {:else}
          <div class="w-fit max-w-full mx-auto grid grid-cols-3 sm:grid-cols-5 gap-3">
            {#each searchResults as item (item.id)}
              <div class="relative">
                <div
                  class={[
                    'dove-tile flex flex-col items-center justify-center rounded-2xl corner-squircle select-none',
                    compact ? 'w-21 h-21 p-2' : 'w-24 sm:w-26 h-24 sm:h-25 p-2.5',
                    editing && 'ring-1 ring-[var(--surface-border-strong)]',
                  ]}
                >
                  <div class={['rounded-xl corner-squircle flex items-center justify-center font-semibold', compact ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-base', item.tone]}>
                    {item.letter}
                  </div>
                  <span class={['w-full text-center font-medium truncate mt-1.5', compact ? 'text-[10.5px]' : 'text-[11.5px]']} style="color: var(--ink-primary);">
                    {item.title}
                  </span>
                  <span class="text-[9.5px] leading-tight truncate" style="color: var(--ink-muted);">
                    {item.groupTitle}
                  </span>
                </div>
                {#if editing}
                  <button
                    type="button"
                    aria-label="Delete {item.title}"
                    onclick={() => deleteTile(item.groupId, item)}
                    class="absolute -top-1.5 -right-1.5 z-10 w-5.5 h-5.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white shadow-sm flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                  >
                    <X size={11} strokeWidth={2.5} />
                  </button>
                {/if}
              </div>
            {/each}
          </div>
        {/if}
      {:else}
        <div
          bind:this={trackEl}
          onscroll={handleTrackScroll}
          class="no-scrollbar w-full flex overflow-x-auto snap-x snap-mandatory overscroll-x-contain"
        >
          {#each groups as g (g.id)}
            <div class="w-full shrink-0 snap-start snap-always px-2 py-2 flex items-center justify-center">
              <div class={['w-fit max-w-full grid gap-3', compact ? 'grid-cols-3 sm:grid-cols-5 md:grid-cols-6' : 'grid-cols-3 sm:grid-cols-5']}>
                {#each g.items as item (item.id)}
                  <div class="relative">
                    <div
                      class={[
                        'dove-tile flex flex-col items-center justify-center rounded-2xl corner-squircle select-none',
                        compact ? 'w-20 sm:w-21 h-20 p-2' : 'w-24 sm:w-26 h-23 sm:h-25 p-2.5',
                        editing && 'ring-1 ring-[var(--surface-border-strong)]',
                      ]}
                    >
                      <div class={['rounded-xl corner-squircle flex items-center justify-center font-semibold', compact ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-base', item.tone]}>
                        {item.letter}
                      </div>
                      <span class={['w-full text-center font-medium truncate mt-2', compact ? 'text-[10.5px]' : 'text-[12px]']} style="color: var(--ink-primary);">
                        {item.title}
                      </span>
                    </div>
                    {#if editing}
                      <button
                        type="button"
                        aria-label="Delete {item.title}"
                        onclick={() => deleteTile(g.id, item)}
                        class="absolute -top-1.5 -right-1.5 z-10 w-5.5 h-5.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white shadow-sm flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                      >
                        <X size={11} strokeWidth={2.5} />
                      </button>
                    {/if}
                  </div>
                {/each}
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>

    <!-- Bottom Bar: Dots + Edit Toggle -->
    <div class="flex items-center justify-between gap-3 pt-2 shrink-0 min-h-9">
      <div class="w-18 hidden sm:block"></div>

      <div class="flex items-center gap-1.5 mx-auto">
        {#if !isSearching}
          {#each groups as g, i (g.id)}
            <button
              type="button"
              aria-label={g.title}
              onclick={() => goToGroup(i)}
              class={['h-1.5 rounded-full cursor-pointer transition-all duration-200', i === activeIndex ? 'w-5' : 'w-1.5']}
              style:background={i === activeIndex ? 'var(--accent)' : 'var(--surface-border-strong)'}
            ></button>
          {/each}
        {/if}
      </div>

      <button
        type="button"
        onclick={() => (editing = !editing)}
        class={[
          'inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[12px] font-semibold cursor-pointer transition-all active:scale-95 shrink-0',
          editing ? 'shadow-xs' : 'dove-glass hover:bg-[var(--surface-hover)]',
        ]}
        style:background={editing ? 'var(--accent-fill)' : undefined}
        style:color={editing ? 'var(--accent-ink)' : 'var(--ink-secondary)'}
      >
        {#if editing}
          <Check size={13} strokeWidth={2.5} />
          <span>{t.done}</span>
        {:else}
          <Pencil size={12.5} />
          <span>{t.edit}</span>
        {/if}
      </button>
    </div>

    <!-- Undo Toast -->
    {#if lastDeleted}
      <div
        role="status"
        class="dove-panel absolute left-1/2 -translate-x-1/2 bottom-14 z-20 flex items-center gap-2.5 pl-3.5 pr-2 py-1.5 rounded-full border border-[var(--surface-border)]"
      >
        <span class="text-[12px] font-medium whitespace-nowrap" style="color: var(--ink-primary);">
          {t.deleted} “{lastDeleted.item.title}”
        </span>
        <button
          type="button"
          onclick={undoDelete}
          class="inline-flex items-center gap-1 h-6.5 px-2.5 rounded-full text-[11.5px] font-semibold cursor-pointer"
          style:background="var(--accent-fill)"
          style:color="var(--accent-ink)"
        >
          <Undo2 size={12} />
          <span>{t.undo}</span>
        </button>
      </div>
    {/if}
  </div>
</div>
