<script lang="ts">
  import {mem} from '$lib/store.svelte'
  import FolderPicker from '$lib/FolderPicker.svelte'

  const devModeOverride = import.meta.env.DEV
    ? new URLSearchParams(location.search).get('mode')
    : null
  const isHome = devModeOverride
    ? devModeOverride === 'home'
    : import.meta.env.page === 'home'
</script>

{#if !mem.ready}
  <div class="w-full h-full"></div>
{:else if !mem.fid || mem.pickingFolder}
  <FolderPicker
    canCancel={Boolean(mem.fid)}
    onCancel={() => (mem.pickingFolder = false)}
  />
{:else if isHome}
  {#await import('$lib/Home.svelte') then {default: Home}}
    <Home />
  {/await}
{:else}
  {#await import('$lib/Popup.svelte') then {default: Popup}}
    <Popup />
  {/await}
{/if}
