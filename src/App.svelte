<script lang="ts">
  import {tick} from 'svelte'
  import Home from '$lib/Home.svelte'
  import Popup from '$lib/Popup.svelte'
  import {mem} from '$lib/store.svelte'
  import {FOLDER_FID_KEY} from '$lib/core'

  type Folder = {id: string, name: string}

  const snap = $state({
    selectedId: '',
    selectedName: ''
  })

  let folders = $state.raw<Folder[]>([])
  let btn = $state.raw<HTMLButtonElement>()

  // 将书签数据格式化成标准数据
  function format(r: chrome.bookmarks.BookmarkTreeNode[]) {
    const results = [] as Array<Folder>
    for (const item of r) {
      if (!item.children) continue
      item.title && results.push({id: item.id, name: item.title})
      results.push(...format(item.children))
    }
    return results
  }

  chrome.bookmarks.getTree(r => {
    folders = format(r)
  })
</script>

{#if !mem.ready}
  <div class="root w-full h-full flex flex-col items-center justify-center"></div>
{:else if mem.fid}
  {#if import.meta.env.page === 'home'}
    <Home/>
  {:else}
    <Popup/>
  {/if}
{:else}
  <div class="root w-full h-full flex flex-col items-center justify-center">
    <div class="w-4/5 max-w-80 bg-white/50 p-3 rounded-lg corner-squircle shadow-lg">
      <p class="text-md font-bold text-slate-700">{chrome.i18n.getMessage('please_select_a_bookmark_folder_first')}</p>
      <div class="border-1 border-slate-400/50 rounded-md corner-squircle h-8 mt-3 relative group" tabindex="0" role="button">
        <input class="w-full h-full block outline-none text-sm leading-none px-2 text-zinc-700" readonly bind:value={snap.selectedName}/>
        <div class="absolute w-full h-50 rounded-md corner-squircle bg-white top-full mt-1 shadow-md border-1 border-slate-300 pop group-focus-within:block hidden starting:opacity-0 transition-all duration-500 starting:-translate-y-2 overflow-auto">
          {#each folders as f (f.id)}
            <button
              onclick={() => {
                snap.selectedId = f.id
                snap.selectedName = f.name
                tick().then(() => btn?.focus())
              }}
              class="px-2 block w-full text-left text-sm text-zinc-600 leading-[1.5] py-1 hover:bg-slate-100 cursor-pointer">{f.name}</button>
          {/each}
        </div>
      </div>
      <button bind:this={btn}
        disabled={!snap.selectedId}
        onclick={() => {
          mem.fid = snap.selectedId
          chrome.storage.sync.set({[FOLDER_FID_KEY]: snap.selectedId})
          snap.selectedId = ''
          snap.selectedName = ''
        }}
        class={['cursor-pointer shadow-md w-full h-8 rounded-md corner-squircle bg-sky-500/80 text-white mt-3 disabled:bg-zinc-400 disabled:cursor-not-allowed disabled:shadow-none']}
      >{chrome.i18n.getMessage('ok')}</button>
    </div>
  </div>
{/if}

<style lang="scss">
  .root {
    mix-blend-mode: screen;
    background: radial-gradient(circle at 30% 30%, #ff8a80f9, transparent 90%),
      radial-gradient(circle at 70% 70%, #82b1ff8f, transparent 80%)
  }
</style>
