<script lang="ts">
  import {ArrowRight, Bookmark, Image, HardDrive} from '@lucide/svelte'
  import LiveDemo from '$lib/LiveDemo.svelte'
  import {CWS_URL, GITHUB_URL, copy, ui} from '$lib/i18n.svelte'

  const t = $derived(copy[ui.locale])
</script>

<svelte:head>
  <title>{t.meta.title}</title>
  <meta name="description" content={t.meta.description} />
  <meta property="og:title" content={t.meta.title} />
  <meta property="og:description" content={t.meta.description} />
</svelte:head>

<!-- Hero + Live Interactive Preview -->
<section class="px-4 sm:px-6 pt-8 sm:pt-10 pb-12">
  <div class="max-w-4xl mx-auto text-center">
    <h1
      class="text-[clamp(2.3rem,5vw,3.7rem)] font-bold leading-[1.06] tracking-[-0.035em] whitespace-pre-line"
      style="font-family: var(--font-display); color: var(--ink-primary);"
    >
      {t.hero.title}
    </h1>
    <p
      class="mt-3.5 text-[15.5px] sm:text-[17px] leading-relaxed max-w-2xl mx-auto"
      style="color: var(--ink-secondary);"
    >
      {t.hero.subtitle}
    </p>

    <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
      <a
        href={CWS_URL}
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-2 h-11 px-6 rounded-2xl corner-squircle text-[14.5px] font-semibold no-underline shadow-sm transition-all duration-160 hover:opacity-92 active:scale-[0.98]"
        style:background="var(--accent-fill)"
        style:color="var(--accent-ink)"
      >
        <span>{t.hero.ctaPrimary}</span>
        <ArrowRight size={16} />
      </a>
      <a
        href={GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        class="dove-glass inline-flex items-center h-11 px-5 rounded-2xl corner-squircle text-[14.5px] font-semibold no-underline transition-all duration-160 hover:bg-[var(--surface-hover)] active:scale-[0.98]"
        style="color: var(--ink-primary);"
      >
        {t.hero.ctaSecondary}
      </a>
    </div>
  </div>

  <div class="max-w-4xl mx-auto mt-7">
    <LiveDemo />
    <p class="text-center text-[12.5px] mt-3" style="color: var(--ink-muted);">
      {t.hero.demoHint}
    </p>
  </div>
</section>

<!-- Feature 1: Motion & Keyboard Shortcuts -->
<section id="features" class="px-4 sm:px-6 py-16 sm:py-22">
  <div class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
    <div class="lg:col-span-5 flex flex-col gap-5">
      <h2
        class="text-[clamp(1.75rem,3.4vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.03em]"
        style="font-family: var(--font-display); color: var(--ink-primary);"
      >
        {t.features.motionTitle}
      </h2>
      <p class="text-[15.5px] leading-relaxed" style="color: var(--ink-secondary);">
        {t.features.motionBody}
      </p>

      <div id="shortcuts" class="pt-2 flex flex-col gap-2.5">
        <span class="text-[12px] font-semibold" style="color: var(--ink-muted);">
          {t.features.shortcutsHeading}
        </span>
        {#each t.features.shortcuts as sc (sc.desc)}
          <div class="flex items-center justify-between gap-4 py-1.5" style="border-bottom: 1px solid var(--surface-border);">
            <span class="text-[13.5px]" style="color: var(--ink-secondary);">{sc.desc}</span>
            <div class="flex items-center gap-1 shrink-0">
              {#each sc.keys as k (k)}
                <kbd class="dove-keycap text-[11.5px] font-semibold px-2 py-0.5 rounded-md leading-none">
                  {k}
                </kbd>
              {/each}
            </div>
          </div>
        {/each}
      </div>
    </div>

    <div class="lg:col-span-7">
      <img
        src="/shots/03-search.jpg"
        alt="Dove instant search filtering bookmarks across groups"
        loading="lazy"
        class="dove-shot w-full h-auto rounded-2xl corner-squircle border border-[var(--surface-border)]"
      />
    </div>
  </div>
</section>

<!-- Feature 2: Edit Mode & Undo -->
<section class="px-4 sm:px-6 py-16 sm:py-22">
  <div class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
    <div class="lg:col-span-7 order-2 lg:order-1">
      <img
        src="/shots/04-edit-mode.jpg"
        alt="Dove edit mode showing delete badges and Undo toast"
        loading="lazy"
        class="dove-shot w-full h-auto rounded-2xl corner-squircle border border-[var(--surface-border)]"
      />
    </div>

    <div class="lg:col-span-5 order-1 lg:order-2 flex flex-col gap-5">
      <h2
        class="text-[clamp(1.75rem,3.4vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.03em]"
        style="font-family: var(--font-display); color: var(--ink-primary);"
      >
        {t.features.editTitle}
      </h2>
      <p class="text-[15.5px] leading-relaxed" style="color: var(--ink-secondary);">
        {t.features.editBody}
      </p>
    </div>
  </div>
</section>

<!-- Feature 3: Dark Mode & Settings Showcase -->
<section class="px-4 sm:px-6 py-16 sm:py-22">
  <div class="max-w-6xl mx-auto">
    <div class="max-w-2xl mb-10">
      <h2
        class="text-[clamp(1.75rem,3.4vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.03em]"
        style="font-family: var(--font-display); color: var(--ink-primary);"
      >
        {t.features.themesTitle}
      </h2>
      <p class="mt-4 text-[15.5px] leading-relaxed" style="color: var(--ink-secondary);">
        {t.features.themesBody}
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <figure class="flex flex-col gap-3">
        <img
          src="/shots/02-home-dark.jpg"
          alt="Dove adaptive dark mode"
          loading="lazy"
          class="dove-shot w-full h-auto rounded-2xl corner-squircle border border-[var(--surface-border)]"
        />
        <figcaption class="text-[13px] px-1" style="color: var(--ink-muted);">
          {t.features.darkCaption}
        </figcaption>
      </figure>

      <figure class="flex flex-col gap-3">
        <img
          src="/shots/05-settings.jpg"
          alt="Dove settings popover with theme and density controls"
          loading="lazy"
          class="dove-shot w-full h-auto rounded-2xl corner-squircle border border-[var(--surface-border)]"
        />
        <figcaption class="text-[13px] px-1" style="color: var(--ink-muted);">
          {t.features.settingsCaption}
        </figcaption>
      </figure>
    </div>
  </div>
</section>

<!-- Privacy & Permissions -->
<section id="privacy" class="px-4 sm:px-6 py-16 sm:py-20">
  <div class="max-w-6xl mx-auto dove-glass rounded-3xl corner-squircle p-7 sm:p-11">
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
      <div class="max-w-xl">
        <h2
          class="text-[clamp(1.6rem,3vw,2.2rem)] font-bold leading-[1.15] tracking-[-0.03em]"
          style="font-family: var(--font-display); color: var(--ink-primary);"
        >
          {t.privacy.title}
        </h2>
        <p class="mt-3 text-[15px] leading-relaxed" style="color: var(--ink-secondary);">
          {t.privacy.subtitle}
        </p>
      </div>
      <a
        href="/privacy"
        class="inline-flex items-center gap-1.5 text-[13.5px] font-semibold no-underline shrink-0 hover:underline"
        style="color: var(--accent);"
      >
        <span>{t.privacy.readPolicy}</span>
        <ArrowRight size={14} />
      </a>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      {#each t.privacy.perms as perm, idx (perm.name)}
        <div class="flex flex-col gap-2.5 pt-4" style="border-top: 1px solid var(--surface-border);">
          <div class="flex items-center gap-2">
            {#if idx === 0}
              <Bookmark size={16} style="color: var(--accent);" />
            {:else if idx === 1}
              <Image size={16} style="color: var(--accent);" />
            {:else}
              <HardDrive size={16} style="color: var(--accent);" />
            {/if}
            <code class="text-[13.5px] font-semibold" style="color: var(--ink-primary);">
              {perm.name}
            </code>
          </div>
          <p class="text-[13.5px] leading-relaxed" style="color: var(--ink-secondary);">
            {perm.desc}
          </p>
        </div>
      {/each}
    </div>
  </div>
</section>

<!-- Closing CTA -->
<section class="px-4 sm:px-6 pt-8 pb-16">
  <div class="max-w-3xl mx-auto text-center flex flex-col items-center">
    <div
      class="w-16 h-16 rounded-2xl corner-squircle bg-white/90 dark:bg-white/10 shadow-md flex items-center justify-center mb-6"
    >
      <img src="/logo.png" alt="Dove" class="w-11 h-11 object-contain" />
    </div>
    <h2
      class="text-[clamp(1.8rem,3.6vw,2.6rem)] font-bold leading-[1.12] tracking-[-0.03em]"
      style="font-family: var(--font-display); color: var(--ink-primary);"
    >
      {t.cta.title}
    </h2>
    <p class="mt-3 text-[15.5px]" style="color: var(--ink-secondary);">
      {t.cta.subtitle}
    </p>
    <a
      href={CWS_URL}
      target="_blank"
      rel="noopener noreferrer"
      class="mt-7 inline-flex items-center gap-2 h-11 px-6 rounded-2xl corner-squircle text-[14.5px] font-semibold no-underline shadow-sm transition-all duration-160 hover:opacity-92 active:scale-[0.98]"
      style:background="var(--accent-fill)"
      style:color="var(--accent-ink)"
    >
      <span>{t.cta.button}</span>
      <ArrowRight size={16} />
    </a>
  </div>
</section>
