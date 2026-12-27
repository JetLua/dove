<script lang="ts">
  import {on} from 'svelte/events'
  import {onMount, getAbortSignal, type Snippet} from 'svelte'

  interface Props {
    title: string
    children: Snippet
    placement?: 'top' | 'bottom'
  }

  let {title, children, placement = 'top'}: Props = $props()

  const tooltipId = $props.id()
  let wrapper = $state.raw<HTMLDivElement>()
  let tipEl = $state.raw<HTMLDivElement>()
  let isOpen = $state(false)
  let actualPlacement = $state<'top' | 'bottom'>('top')
  let pos = $state({left: 0, top: 0})
  let closeTimer: ReturnType<typeof setTimeout> | null = null

  function getTrigger(): HTMLElement | null {
    return (wrapper?.firstElementChild as HTMLElement | null) ?? null
  }

  function clearCloseTimer() {
    if (closeTimer) {
      clearTimeout(closeTimer)
      closeTimer = null
    }
  }

  function updatePosition() {
    const trigger = getTrigger()
    const el = tipEl
    if (!trigger || !el) return

    const rect = trigger.getBoundingClientRect()
    const tipRect = el.getBoundingClientRect()
    const margin = 8
    const gap = 8

    let nextPlacement = placement
    let top = nextPlacement === 'top'
      ? rect.top - tipRect.height - gap
      : rect.bottom + gap

    if (nextPlacement === 'top' && top < margin) {
      nextPlacement = 'bottom'
      top = rect.bottom + gap
    } else if (nextPlacement === 'bottom' && top + tipRect.height > window.innerHeight - margin) {
      nextPlacement = 'top'
      top = rect.top - tipRect.height - gap
    }

    const idealLeft = rect.left + rect.width / 2 - tipRect.width / 2
    const maxLeft = Math.max(margin, window.innerWidth - tipRect.width - margin)
    const left = Math.min(Math.max(margin, idealLeft), maxLeft)

    actualPlacement = nextPlacement
    pos = {left, top}
  }

  function show() {
    if (!title) return
    clearCloseTimer()
    const el = tipEl
    if (!el) return
    if (!isOpen) {
      isOpen = true
      try {
        el.showPopover?.()
      } catch {
        // popover already open or unsupported
      }
    }
    requestAnimationFrame(() => updatePosition())
  }

  function hide(delay = 0) {
    clearCloseTimer()
    const run = () => {
      isOpen = false
      const el = tipEl
      if (el) {
        try {
          el.hidePopover?.()
        } catch {
          // popover already closed or unsupported
        }
      }
    }
    if (delay > 0) {
      closeTimer = setTimeout(run, delay)
    } else {
      run()
    }
  }

  function onGlobalKeyDown(e: KeyboardEvent) {
    if (isOpen && e.key === 'Escape') {
      hide(0)
    }
  }

  onMount(() => {
    const signal = getAbortSignal()
    const trigger = getTrigger()
    if (!trigger) return

    trigger.setAttribute('aria-describedby', tooltipId)
    on(trigger, 'pointerenter', () => show(), {passive: true, signal})
    on(trigger, 'pointerleave', () => hide(60), {passive: true, signal})
    on(trigger, 'focusin', () => show(), {passive: true, signal})
    on(trigger, 'focusout', () => hide(0), {passive: true, signal})
    on(document, 'keydown', onGlobalKeyDown, {signal})

    return () => {
      clearCloseTimer()
      trigger.removeAttribute('aria-describedby')
    }
  })
</script>

<div class="contents" bind:this={wrapper}>
  {@render children()}
</div>

<div
  bind:this={tipEl}
  id={tooltipId}
  role="tooltip"
  popover="manual"
  data-open={isOpen}
  data-placement={actualPlacement}
  style:left="{pos.left}px"
  style:top="{pos.top}px"
  class="dove-tooltip pointer-events-none fixed m-0 border-0 bg-transparent p-0"
>
  <div class="dove-tooltip-bubble px-2.5 py-1 text-[11px] font-medium leading-snug rounded-lg corner-squircle whitespace-nowrap max-w-56 overflow-hidden text-ellipsis shadow-md">
    {title}
  </div>
</div>

<style>
  .dove-tooltip {
    inset: auto;
    z-index: 60;
    opacity: 0;
    transition: opacity 120ms ease-out;
  }

  .dove-tooltip[data-open='true'] {
    display: block;
    opacity: 1;
    animation: dove-tooltip-in 140ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .dove-tooltip[data-open='false'] {
    display: none;
  }

  .dove-tooltip-bubble {
    background: var(--tooltip-bg);
    color: var(--tooltip-fg);
  }
</style>
