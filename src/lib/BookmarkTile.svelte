<script lang="ts">
  import {X} from '@lucide/svelte'
  import {getFaviconUrl, getHostname, getInitial, getMonogramStyle, t, type DensityMode} from '$lib/core'

  interface Props {
    title: string
    url: string
    mode: 'home' | 'popup'
    density: DensityMode
    openInNewTab?: boolean
    highlighted?: boolean
    groupLabel?: string
    editing?: boolean
    onDelete?: () => void
    onEdit?: () => void
  }

  let {
    title,
    url,
    mode,
    density,
    openInNewTab = false,
    highlighted = false,
    groupLabel,
    editing = false,
    onDelete,
    onEdit,
  }: Props = $props()

  const faviconSrc = $derived(getFaviconUrl(url, 64))
  const hostname = $derived(getHostname(url))
  const initial = $derived(getInitial(title, url))
  const monogramClass = $derived(getMonogramStyle(hostname || title))
  const label = $derived(title.trim() || hostname)
  const tooltipText = $derived(hostname && hostname !== label ? `${label}\n${hostname}` : label)

  let imgFailed = $state(false)

  $effect(() => {
    void faviconSrc
    imgFailed = false
  })

  function handleClick(e: MouseEvent) {
    if (mode === 'popup') {
      if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault()
        chrome.tabs.create({url, active: true})
      } else if (e.button === 0 && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        chrome.tabs.create({url, active: false})
      }
      return
    }

    if (openInNewTab && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault()
      if (typeof chrome !== 'undefined' && chrome.tabs?.create) {
        chrome.tabs.create({url, active: true})
      } else {
        window.open(url, '_blank', 'noopener,noreferrer')
      }
    }
  }

  function handleAuxClick(e: MouseEvent) {
    if (mode === 'popup' && e.button === 1) {
      e.preventDefault()
      chrome.tabs.create({url, active: false})
    }
  }

  const tileClasses = $derived([
    'dove-tile group relative flex flex-col items-center justify-center rounded-2xl corner-squircle select-none',
    highlighted && 'dove-tile-active',
    editing && 'ring-1 ring-[var(--surface-border-strong)] cursor-pointer',
    density === 'compact'
      ? (mode === 'home' ? 'w-24 h-24 px-1.5 py-2' : 'w-21.5 h-21.5 px-1.5 py-2')
      : (mode === 'home' ? 'w-30 h-29 px-2 py-3' : 'w-26 h-25 px-1.5 py-2.5'),
  ])
</script>

{#snippet tileContent()}
  <div
    class={[
      'flex items-center justify-center rounded-xl corner-squircle shrink-0 transition-transform duration-180 group-hover:scale-105',
      density === 'compact' ? 'w-9 h-9' : (mode === 'home' ? 'w-12 h-12' : 'w-10 h-10'),
      faviconSrc && !imgFailed ? 'bg-white/75 dark:bg-white/10 shadow-[0_1px_2px_rgba(15,23,42,0.06)]' : monogramClass,
    ]}
  >
    {#if faviconSrc && !imgFailed}
      <img
        src={faviconSrc}
        alt=""
        loading="lazy"
        decoding="async"
        class={density === 'compact' ? 'w-5 h-5 object-contain' : (mode === 'home' ? 'w-6.5 h-6.5 object-contain' : 'w-6 h-6 object-contain')}
        onerror={() => (imgFailed = true)}
        onload={e => {
          const img = e.currentTarget as HTMLImageElement
          if (img.naturalWidth <= 1 && img.naturalHeight <= 1) {
            imgFailed = true
          }
        }}
      />
    {:else}
      <span
        class={[
          'font-semibold tracking-tight leading-none',
          density === 'compact' ? 'text-sm' : (mode === 'home' ? 'text-lg' : 'text-base'),
        ]}
      >
        {initial}
      </span>
    {/if}
  </div>

  <span
    class={[
      'w-full text-center font-medium truncate leading-tight',
      density === 'compact' ? 'mt-2 text-[11px]' : (mode === 'home' ? 'mt-2.5 text-[12.5px]' : 'mt-2 text-[12px]'),
    ]}
    style="color: var(--ink-primary);"
  >
    {label}
  </span>

  {#if groupLabel}
    <span
      class="w-full text-center text-[10px] truncate leading-tight mt-0.5"
      style="color: var(--ink-muted);"
    >
      {groupLabel}
    </span>
  {/if}
{/snippet}

<div class="relative">
  {#if editing}
    <button
      type="button"
      title={t('edit_bookmark', 'Edit bookmark')}
      aria-label={`${t('edit_bookmark', 'Edit bookmark')}: ${label}`}
      onclick={() => onEdit?.()}
      class={[...tileClasses, 'border-0']}
    >
      {@render tileContent()}
    </button>

    <button
      type="button"
      aria-label={`${t('delete_bookmark', 'Delete bookmark')}: ${label}`}
      title={t('delete_bookmark', 'Delete bookmark')}
      onclick={() => onDelete?.()}
      class="absolute -top-1.5 -right-1.5 z-10 w-6 h-6 rounded-full bg-rose-500 hover:bg-rose-600 text-white shadow-md flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-110 active:scale-92"
    >
      <X size={13} strokeWidth={2.5} />
    </button>
  {:else}
    <a
      href={url}
      title={tooltipText}
      target={mode === 'home' && openInNewTab ? '_blank' : undefined}
      rel={mode === 'home' && openInNewTab ? 'noopener noreferrer' : undefined}
      onclick={handleClick}
      onauxclick={handleAuxClick}
      class={[...tileClasses, 'no-underline']}
    >
      {@render tileContent()}
    </a>
  {/if}
</div>
