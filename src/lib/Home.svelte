<script lang="ts">
  import {Settings, X} from '@lucide/svelte'
  import {on} from 'svelte/events'
  import {onMount, getAbortSignal} from 'svelte'

  import {onKeyDown, debounce, start, FOLDER_FID_KEY} from '$lib/core'
  import {mem} from '$lib/store.svelte'
  import Tooltip from '$lib/ui/Tooltip.svelte'

  type TreeNode = {
    title: string
    url: string
    id: string
    children: TreeNode[]
  }

  const snap = $state({
    i: 0,
    offset: 0,
    doing: 0,
    panel: false
  })

  const fid = $derived(mem.fid)
  let groups = $state.raw<Array<[string, TreeNode[]]>>([])
  const items = $derived(groups[snap.i])
  const next = $derived(groups[limit(snap.i + 1)])
  const prev = $derived(groups[limit(snap.i - 1)])

  let tid: number

  function limit(i: number) {
    const total = groups.length
    if (i > total - 1) return i - total
    if (i < 0) return i + total
    return i
  }

  function group(r: TreeNode[], name: string) {
    let groups = [] as Array<[string, TreeNode[]]>
    function fn(r: TreeNode[], name: string) {
      const g = [] as TreeNode[]
      const i = groups.push([name, g])
      for (const item of r) {
        if (item.children) {
          fn(item.children, item.title)
        } else if (item.url) {
          g.push(item)
        }
      }
      if (!g.length) groups.splice(i - 1, 1)
    }
    fn(r, name)
    return groups
  }

  function icon(uri: string) {
    const url = new URL(chrome.runtime.getURL('/_favicon/'))
    url.searchParams.set('pageUrl', uri) // this encodes the URL as well
    url.searchParams.set('size', '64')
    return url.toString()
  }

  function jump(uri: string) {
    location.href = uri
  }

  function onWheel(e: WheelEvent) {
    const x = Math.abs(e.deltaX)
    const y = Math.abs(e.deltaY)
    // 竖直滚动则返回
    if (!x || x < y) return
    if (groups.length < 2) return
    e.preventDefault()
    e.stopImmediatePropagation()
    if (snap.doing) return
    const dir = Math.sign(e.deltaX)
    if (!dir) return
    snap.offset = dir
    snap.doing = dir
    clearTimeout(tid)
    tid = setTimeout(() => {
      snap.doing = 0
    }, 1e3)
  }

  const onEnd = debounce(() => {
    snap.i = limit(snap.i + snap.doing)
    snap.offset = 0
  }, .2)

  onMount(() => {
    const signal = getAbortSignal()
    on(document.documentElement, 'wheel', onWheel, {passive: false, signal})
  })


  onMount(() => {
    chrome.bookmarks.getSubTree(fid).then(r => {
      groups = group(r as TreeNode[], r[0].title)
    })
  })
</script>

<div class="root w-full h-full flex flex-col select-none">
  <div style:--offset={snap.offset}
    ontransitionend={onEnd}
    class="flex-1 w-full relative overflow-hidden">
    <!-- prev -->
    {#if prev}{@render item(prev, 'right-full')}{/if}
    <!-- current -->
    {#if items}{@render item(items, 'left-0')}{/if}
    <!-- next -->
    {#if next}{@render item(next, 'left-full')}{/if}
  </div>
  <div class="flex items-center justify-center gap-2 h-12">
    {#each groups as g, i}
      <Tooltip title={g[0]}>
        <button
          aria-label={g[0]}
          onclick={() => snap.i = i}
          class={['w-4 aspect-5/2 rounded-full cursor-pointer', i === limit(snap.i + snap.offset) ? 'bg-red-400/60' : 'bg-white/50']}
        ></button>
      </Tooltip>
    {/each}
  </div>
</div>

{#if !snap.panel}
<button
  onclick={() => {
    start(() => {
      snap.panel = true
    })
  }}
  style:view-transition-name="apple"
  class="fixed right-4 bottom-4 z-3 cursor-pointer bg-white/50 rounded-full p-2">
  <Settings class="stroke-zinc-500 hover:stroke-zinc-600" size={18}/>
</button>
{/if}

<!-- settings panel -->
{#if snap.panel}
<div
  style:view-transition-name="apple"
  class="bg-white/50 rounded-md corner-squircle fixed bottom-4 right-4 p-2 flex flex-col items-center gap-2">
  <button
    onclick={() => {
      mem.fid = ''
      chrome.storage.sync.set({[FOLDER_FID_KEY]: ''})
    }}
    class="bg-sky-500/80 cursor-pointer hover:shadow-md text-white capitalize text-xs rounded-md corner-squircle p-2">{chrome.i18n.getMessage('choose_a_different_bookmark_folder')}</button>
  <button
    class="cursor-pointer bg-white/50 rounded-full p-1 self-end"
    onclick={() => start(() => snap.panel = false)}>
    <X class="stroke-zinc-500 hover:stroke-zinc-600" size={18}/>
  </button>
</div>
{/if}

{#snippet item(v: [string, TreeNode[]], cls?: string)}
  <div class={['absolute top-0 w-full h-full flex flex-col translate-x-[calc(var(--offset)*-100%)]', cls, snap.offset ? 'transition-transform duration-500' : '']}>
    <p class="text-sky-500 flex items-center justify-center h-20">
      <span class="text-md/none px-3 text-white/80 py-1 bg-black/50 rounded-full font-bold">{v[0]}</span>
    </p>
    <div class="@container overflow-auto flex-1">
      <div class="m-auto w-fit grid grid-cols-1 @3xs:grid-cols-2 @xs:grid-cols-3 @md:grid-cols-4 @xl:grid-cols-5 @3xl:grid-cols-6 @4xl:grid-cols-7 @5xl:grid-cols-8 @6xl:grid-cols-9 @7xl:grid-cols-10 gap-2">
          {#each v[1] as g (g.id)}
            <div class="flex flex-col items-center justify-center aspect-square bg-white/50 w-20 rounded-md overflow-hidden shadow-lg cursor-pointer" tabindex="0" role="button" onkeydown={onKeyDown} title={g.title} onclick={jump.bind(null, g.url)}>
              <img src={icon(g.url)} alt="" class="aspect-square w-2/5"/>
              <p class="text-center whitespace-nowrap overflow-hidden mt-2 w-4/5 text-ellipsis text-zinc-700">{g.title}</p>
            </div>
          {/each}
      </div>
    </div>
  </div>
{/snippet}

<style lang="scss">
  .root {
    mix-blend-mode: screen;
    background: radial-gradient(circle at 30% 30%, #ff8a80f9, transparent 90%),
      radial-gradient(circle at 70% 70%, #82b1ff8f, transparent 80%)
  }

  ::view-transition-new(apple) {
    animation-duration: .3s;
    object-fit: contain;
    object-position: center;
  }

  ::view-transition-old(apple) {
    display: none;
  }
</style>
