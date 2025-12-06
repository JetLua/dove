<script lang="ts">
  import {slide} from 'svelte/transition'
  import {on} from 'svelte/events'
  import {onMount, getAbortSignal, type Snippet} from 'svelte'
  import Portal from './Portal.svelte'
  interface Props {
    title: string
    children: Snippet
  }
  const props: Props = $props()
  let root = $state.raw<HTMLDivElement>()
  let target = $state.raw<HTMLDivElement>()
  const snap = $state({
    active: false
  })

  function onEnter() {
    snap.active = true
  }

  function onLeave() {
    snap.active = false
  }

  $effect(() => {
    if (!target) return
    const c = target.firstElementChild as HTMLElement | undefined
    if (!c) return
    let r
    const signal = getAbortSignal()
    on(c, 'pointerenter', onEnter, {passive: true, signal})
    on(c, 'mouseleave', onLeave, {passive: true, signal})

    if (!root) return
    r = c.getBoundingClientRect()
    root.style.bottom = `${innerHeight - r.top + 5}px`
    root.style.left = `${r.left + r.width / 2}px`
  })
</script>

{#if snap.active}
<Portal>
  <div transition:slide bind:this={root}
    class="root bottom-0 fixed w-fit h-fit flex flex-col justify-center items-center -translate-x-1/2">
    <div class="text-white bg-black/70 text-xs px-4 py-1 rounded-lg corner-squircle">
      {props.title}
    </div>
    <div class="triangle bg-black/70"></div>
  </div>
</Portal>
{/if}

<div class="contents" bind:this={target}>
  {@render props.children()}
</div>

<style lang="scss">
  .triangle {
    width: 15px;
    height: 6px;
    bottom: -6px;
    clip-path: polygon(0 0, 50% 100%, 100% 0);
  }
</style>
