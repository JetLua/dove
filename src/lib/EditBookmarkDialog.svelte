<script lang="ts">
  import {X} from '@lucide/svelte'
  import {tick} from 'svelte'
  import {t} from '$lib/core'

  interface Props {
    bookmark: {id: string; title: string; url: string} | null
    onClose: () => void
    onSave: (id: string, data: {title: string; url: string}) => Promise<void>
  }

  let {bookmark, onClose, onSave}: Props = $props()

  let dialogEl = $state.raw<HTMLDialogElement>()
  let titleInputEl = $state.raw<HTMLInputElement>()
  let title = $state('')
  let url = $state('')
  let error = $state('')
  let saving = $state(false)

  $effect(() => {
    const el = dialogEl
    if (!el) return
    if (bookmark) {
      title = bookmark.title
      url = bookmark.url
      error = ''
      saving = false
      if (!el.open) {
        el.showModal()
      }
      tick().then(() => {
        titleInputEl?.focus()
        titleInputEl?.select()
      })
    } else if (el.open) {
      el.close()
    }
  })

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === dialogEl) {
      onClose()
    }
  }

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault()
    if (!bookmark || saving) return

    const trimmedUrl = url.trim()
    const trimmedTitle = title.trim()
    if (!trimmedUrl) {
      error = 'URL is required.'
      return
    }
    try {
      new URL(trimmedUrl)
    } catch {
      error = 'Please enter a valid URL (e.g. https://example.com).'
      return
    }

    saving = true
    error = ''
    try {
      await onSave(bookmark.id, {title: trimmedTitle || trimmedUrl, url: trimmedUrl})
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to update bookmark.'
    } finally {
      saving = false
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<dialog
  bind:this={dialogEl}
  aria-labelledby="dove-edit-dialog-title"
  oncancel={e => {
    e.preventDefault()
    onClose()
  }}
  onclick={handleBackdropClick}
  class="dove-edit-dialog m-auto p-0 bg-transparent border-0 max-w-sm w-[calc(100%-32px)] overflow-visible"
>
  <form
    onsubmit={handleSubmit}
    class="dove-panel rounded-2xl corner-squircle overflow-hidden flex flex-col"
    style="animation: dove-pop-in 170ms cubic-bezier(0.22, 1, 0.36, 1) both;"
  >
    <header class="px-5 pt-4.5 pb-3 flex items-center justify-between gap-3">
      <h2 id="dove-edit-dialog-title" class="text-[15px] font-semibold" style="color: var(--ink-primary);">
        {t('edit_bookmark', 'Edit bookmark')}
      </h2>
      <button
        type="button"
        onclick={onClose}
        aria-label={t('close', 'Close')}
        class="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--surface-subtle)] active:scale-95"
        style="color: var(--ink-muted);"
      >
        <X size={16} />
      </button>
    </header>

    <div class="px-5 pb-4 flex flex-col gap-3">
      <label class="flex flex-col gap-1.5">
        <span class="text-[12px] font-medium" style="color: var(--ink-secondary);">
          {t('bookmark_title', 'Title')}
        </span>
        <input
          bind:this={titleInputEl}
          bind:value={title}
          type="text"
          autocomplete="off"
          class="h-9 px-3 rounded-xl corner-squircle text-[13px] border-0 outline-none focus-visible:outline-none focus:shadow-[0_0_0_2px_var(--ring)] transition-shadow"
          style="background: var(--surface-subtle); color: var(--ink-primary);"
        />
      </label>

      <label class="flex flex-col gap-1.5">
        <span class="text-[12px] font-medium" style="color: var(--ink-secondary);">
          {t('bookmark_url', 'URL')}
        </span>
        <input
          bind:value={url}
          type="url"
          required
          autocomplete="off"
          spellcheck="false"
          class="h-9 px-3 rounded-xl corner-squircle text-[13px] border-0 outline-none focus-visible:outline-none focus:shadow-[0_0_0_2px_var(--ring)] transition-shadow"
          style="background: var(--surface-subtle); color: var(--ink-primary);"
        />
      </label>

      {#if error}
        <p class="text-[12px] text-rose-600 dark:text-rose-400" role="alert">
          {error}
        </p>
      {/if}
    </div>

    <footer
      class="px-5 py-3 flex items-center justify-end gap-2"
      style="border-top: 1px solid var(--surface-border);"
    >
      <button
        type="button"
        onclick={onClose}
        class="h-8.5 px-4 rounded-xl corner-squircle text-[13px] font-medium cursor-pointer transition-colors hover:bg-[var(--surface-subtle)] active:scale-[0.97]"
        style="color: var(--ink-secondary);"
      >
        {t('cancel', 'Cancel')}
      </button>
      <button
        type="submit"
        disabled={saving}
        class="h-8.5 px-5 rounded-xl corner-squircle text-[13px] font-semibold cursor-pointer transition-all duration-150 hover:opacity-92 active:scale-[0.97] disabled:opacity-50"
        style:background="var(--accent-fill)"
        style:color="var(--accent-ink)"
      >
        {t('save', 'Save')}
      </button>
    </footer>
  </form>
</dialog>

<style>
  .dove-edit-dialog::backdrop {
    background: rgba(15, 23, 42, 0.36);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }
</style>
