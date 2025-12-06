<script lang="ts">
  import Home from '$lib/Home.svelte'
  import {mem} from '$lib/store.svelte'

  const FOLD_ID_KEY = 'dove:fid'
  const snap = $state({
    selected: ''
  })

  chrome.storage.sync.get(FOLD_ID_KEY).then(_r => {
    let r
    r = _r[FOLD_ID_KEY] as string | undefined
    if (r) mem.fid = r
  })
</script>

{#if mem.fid}
  <Home/>
{:else}
  <div class="root w-full h-full flex flex-col items-center justify-center">
    <div class="w-4/5 max-w-80 bg-white/50 p-3 rounded-lg corner-squircle shadow-lg">
      <p class="text-md font-bold text-slate-700">{chrome.i18n.getMessage('please_select_a_bookmark_folder_first')}</p>
      <div class="border-1 border-slate-400/50 rounded-md corner-squircle h-8 mt-3">
        <input class="w-full h-full block outline-none text-base/none px-2"/>
      </div>
      <button
        disabled={!snap.selected}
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
