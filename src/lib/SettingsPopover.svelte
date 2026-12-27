<script lang="ts">
  import {FolderOpen, Monitor, Moon, Settings, Sun, X} from '@lucide/svelte'
  import {on} from 'svelte/events'
  import {onMount, getAbortSignal} from 'svelte'
  import {t, type ThemeMode, type DensityMode} from '$lib/core'
  import {mem, setTheme, setDensity, setOpenInNewTab} from '$lib/store.svelte'

  interface Props {
    mode: 'home' | 'popup'
  }

  let {mode}: Props = $props()

  let open = $state(false)
  let rootEl = $state.raw<HTMLDivElement>()
  let triggerEl = $state.raw<HTMLButtonElement>()

  const themeOptions: Array<{value: ThemeMode; label: string; Icon: typeof Monitor}> = [
    {value: 'system', label: t('theme_system', 'System'), Icon: Monitor},
    {value: 'light', label: t('theme_light', 'Light'), Icon: Sun},
    {value: 'dark', label: t('theme_dark', 'Dark'), Icon: Moon},
  ]

  const densityOptions: Array<{value: DensityMode; label: string}> = [
    {value: 'comfortable', label: t('density_comfortable', 'Comfortable')},
    {value: 'compact', label: t('density_compact', 'Compact')},
  ]

  function close() {
    open = false
  }

  onMount(() => {
    const signal = getAbortSignal()
    on(
      document,
      'pointerdown',
      (e: PointerEvent) => {
        if (!open) return
        if (rootEl && !rootEl.contains(e.target as Node)) {
          close()
        }
      },
      {signal}
    )
    on(
      document,
      'keydown',
      (e: KeyboardEvent) => {
        if (open && e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          close()
          triggerEl?.focus()
        }
      },
      {signal}
    )
  })
</script>

<div bind:this={rootEl} class="relative">
  {#if open}
    <div
      role="dialog"
      aria-label={t('settings', 'Settings')}
      class="dove-panel absolute right-0 bottom-full mb-2.5 origin-bottom-right w-68 rounded-2xl corner-squircle p-4 flex flex-col gap-4"
      style="animation: dove-pop-in 170ms cubic-bezier(0.22, 1, 0.36, 1) both;"
    >
      <div class="flex items-center justify-between">
        <span class="text-[13px] font-semibold" style="color: var(--ink-primary);">
          {t('settings', 'Settings')}
        </span>
        <button
          type="button"
          onclick={() => {
            close()
            triggerEl?.focus()
          }}
          aria-label={t('close', 'Close')}
          class="w-6.5 h-6.5 rounded-full flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--surface-subtle)] active:scale-95"
          style="color: var(--ink-muted);"
        >
          <X size={14} />
        </button>
      </div>

      <!-- Theme -->
      <div class="flex flex-col gap-1.5">
        <span class="text-[11px] font-medium" style="color: var(--ink-muted);">
          {t('theme', 'Appearance')}
        </span>
        <div
          role="radiogroup"
          aria-label={t('theme', 'Appearance')}
          class="grid grid-cols-3 gap-1 p-1 rounded-xl corner-squircle"
          style="background: var(--surface-subtle);"
        >
          {#each themeOptions as opt (opt.value)}
            {@const active = mem.theme === opt.value}
            <button
              type="button"
              role="radio"
              aria-checked={active}
              onclick={() => setTheme(opt.value)}
              class={[
                'flex items-center justify-center gap-1 h-7.5 rounded-lg corner-squircle text-[11.5px] font-medium cursor-pointer transition-all duration-140 active:scale-[0.97]',
                active ? 'shadow-xs' : 'hover:opacity-90',
              ]}
              style:background={active ? 'var(--surface-hover)' : 'transparent'}
              style:color={active ? 'var(--ink-primary)' : 'var(--ink-secondary)'}
            >
              <opt.Icon size={13} strokeWidth={2} />
              <span>{opt.label}</span>
            </button>
          {/each}
        </div>
      </div>

      <!-- Tile Density -->
      <div class="flex flex-col gap-1.5">
        <span class="text-[11px] font-medium" style="color: var(--ink-muted);">
          {t('density', 'Tile size')}
        </span>
        <div
          role="radiogroup"
          aria-label={t('density', 'Tile size')}
          class="grid grid-cols-2 gap-1 p-1 rounded-xl corner-squircle"
          style="background: var(--surface-subtle);"
        >
          {#each densityOptions as opt (opt.value)}
            {@const active = mem.density === opt.value}
            <button
              type="button"
              role="radio"
              aria-checked={active}
              onclick={() => setDensity(opt.value)}
              class={[
                'h-7.5 rounded-lg corner-squircle text-[12px] font-medium cursor-pointer transition-all duration-140 active:scale-[0.97]',
                active ? 'shadow-xs' : 'hover:opacity-90',
              ]}
              style:background={active ? 'var(--surface-hover)' : 'transparent'}
              style:color={active ? 'var(--ink-primary)' : 'var(--ink-secondary)'}
            >
              {opt.label}
            </button>
          {/each}
        </div>
      </div>

      <!-- Open in new tab (home only) -->
      {#if mode === 'home'}
        <label class="flex items-center justify-between gap-3 cursor-pointer select-none">
          <span class="text-[12.5px] font-medium" style="color: var(--ink-secondary);">
            {t('open_in_new_tab', 'Open in new tab')}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={mem.openInNewTab}
            aria-label={t('open_in_new_tab', 'Open in new tab')}
            onclick={() => setOpenInNewTab(!mem.openInNewTab)}
            class="relative w-9.5 h-5.5 rounded-full transition-colors duration-160 cursor-pointer shrink-0"
            style:background={mem.openInNewTab ? 'var(--accent)' : 'var(--surface-border-strong)'}
          >
            <span
              class={[
                'absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform duration-160',
                mem.openInNewTab && 'translate-x-4',
              ]}
            ></span>
          </button>
        </label>
      {/if}

      <div style="border-top: 1px solid var(--surface-border);" class="pt-3">
        <button
          type="button"
          onclick={() => {
            close()
            mem.pickingFolder = true
          }}
          class="w-full h-9 px-3 rounded-xl corner-squircle flex items-center justify-center gap-2 text-[12.5px] font-medium cursor-pointer transition-colors hover:opacity-90 active:scale-[0.98]"
          style="background: var(--accent-soft); color: var(--accent);"
        >
          <FolderOpen size={14} strokeWidth={2} />
          <span>{t('choose_a_different_bookmark_folder', 'Switch bookmark folder')}</span>
        </button>
      </div>
    </div>
  {/if}

  <div class="flex justify-end">
    <button
      bind:this={triggerEl}
      type="button"
      aria-label={t('settings', 'Settings')}
      aria-expanded={open}
      onclick={() => (open = !open)}
      class="dove-surface group w-9.5 h-9.5 rounded-full flex items-center justify-center cursor-pointer shadow-sm transition-all duration-160 hover:bg-[var(--surface-hover)] active:scale-95"
      style="color: var(--ink-secondary);"
    >
      <Settings
        size={17}
        strokeWidth={1.9}
        class={['transition-transform duration-300', open ? 'rotate-45' : 'group-hover:rotate-30']}
      />
    </button>
  </div>
</div>
