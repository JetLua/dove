<script lang="ts">
  import '../app.css'
  import {Moon, Sun, ArrowUpRight} from '@lucide/svelte'
  import {CWS_URL, GITHUB_URL, VERSION, copy, setLocale, setTheme, ui} from '$lib/i18n.svelte'

  let {children} = $props()

  const t = $derived(copy[ui.locale])

  function toggleTheme() {
    if (ui.theme === 'dark') {
      setTheme('light')
    } else if (ui.theme === 'light') {
      setTheme('dark')
    } else {
      const isSystemDark =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
      setTheme(isSystemDark ? 'light' : 'dark')
    }
  }
</script>

<div class="min-h-screen flex flex-col">
  <header class="sticky top-0 z-40 px-4 sm:px-6 pt-3">
    <div
      class="dove-glass max-w-6xl mx-auto h-14 px-3 sm:px-4 rounded-2xl corner-squircle flex items-center justify-between gap-3"
    >
      <a href="/" class="flex items-center gap-2.5 no-underline shrink-0 group">
        <span
          class="w-8 h-8 rounded-xl corner-squircle flex items-center justify-center bg-white/85 dark:bg-white/12 shadow-xs transition-transform duration-180 group-hover:scale-105"
        >
          <img src="/logo.png" alt="" class="w-5.5 h-5.5 object-contain" />
        </span>
        <span
          class="font-semibold text-[16px] tracking-[-0.02em]"
          style="font-family: var(--font-display); color: var(--ink-primary);"
        >
          Dove
        </span>
      </a>

      <nav
        aria-label="Primary"
        class="hidden md:flex items-center gap-1 text-[13px] font-medium"
      >
        <a
          href="/#features"
          class="px-3 py-1.5 rounded-lg transition-colors hover:bg-[var(--surface-subtle)] no-underline"
          style="color: var(--ink-secondary);"
        >
          {t.nav.features}
        </a>
        <a
          href="/#shortcuts"
          class="px-3 py-1.5 rounded-lg transition-colors hover:bg-[var(--surface-subtle)] no-underline"
          style="color: var(--ink-secondary);"
        >
          {t.nav.shortcuts}
        </a>
        <a
          href="/privacy"
          class="px-3 py-1.5 rounded-lg transition-colors hover:bg-[var(--surface-subtle)] no-underline"
          style="color: var(--ink-secondary);"
        >
          {t.nav.privacy}
        </a>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors hover:bg-[var(--surface-subtle)] no-underline"
          style="color: var(--ink-secondary);"
        >
          <span>GitHub</span>
          <ArrowUpRight size={13} />
        </a>
      </nav>

      <div class="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onclick={() => setLocale(ui.locale === 'en' ? 'zh' : 'en')}
          class="h-8 px-2.5 rounded-xl corner-squircle text-[12px] font-semibold cursor-pointer transition-colors hover:bg-[var(--surface-subtle)] active:scale-95"
          style="color: var(--ink-secondary);"
          aria-label="Switch language"
        >
          {ui.locale === 'en' ? '中文' : 'EN'}
        </button>

        <button
          type="button"
          onclick={toggleTheme}
          aria-label="Toggle color theme"
          class="w-8 h-8 rounded-xl corner-squircle flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--surface-subtle)] active:scale-95"
          style="color: var(--ink-secondary);"
        >
          {#if ui.theme === 'dark'}
            <Sun size={15} />
          {:else}
            <Moon size={15} />
          {/if}
        </button>

        <a
          href={CWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          class="hidden sm:inline-flex items-center h-8 px-3.5 rounded-xl corner-squircle text-[12.5px] font-semibold no-underline transition-all duration-150 hover:opacity-92 active:scale-[0.97]"
          style:background="var(--accent-fill)"
          style:color="var(--accent-ink)"
        >
          {t.nav.install}
        </a>
      </div>
    </div>
  </header>

  <main class="flex-1">
    {@render children()}
  </main>

  <footer class="px-4 sm:px-6 pt-12 pb-10">
    <div
      class="max-w-6xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px]"
      style="border-top: 1px solid var(--surface-border); color: var(--ink-muted);"
    >
      <div class="flex items-center gap-2.5">
        <img src="/logo.png" alt="" class="w-5 h-5 object-contain" />
        <span class="font-medium" style="color: var(--ink-primary);">Dove</span>
        <span class="opacity-60">·</span>
        <span class="tabular-nums">{VERSION}</span>
        <span class="opacity-60 hidden sm:inline">·</span>
        <span class="hidden sm:inline">{t.footer.note}</span>
      </div>

      <div class="flex items-center gap-5">
        <a
          href={CWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          class="hover:underline no-underline"
          style="color: var(--ink-secondary);"
        >
          {t.footer.store}
        </a>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          class="hover:underline no-underline"
          style="color: var(--ink-secondary);"
        >
          {t.footer.github}
        </a>
        <a
          href="/privacy"
          class="hover:underline no-underline"
          style="color: var(--ink-secondary);"
        >
          {t.footer.privacy}
        </a>
      </div>
    </div>
  </footer>
</div>
