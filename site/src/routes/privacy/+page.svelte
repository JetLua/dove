<script lang="ts">
  import {ArrowLeft} from '@lucide/svelte'
  import {copy, ui} from '$lib/i18n.svelte'

  const t = $derived(copy[ui.locale])
</script>

<svelte:head>
  <title>{t.meta.privacyTitle}</title>
  <meta name="description" content={t.meta.description} />
</svelte:head>

<article class="px-4 sm:px-6 pt-12 pb-20">
  <div class="max-w-2xl mx-auto">
    <a
      href="/"
      class="inline-flex items-center gap-1.5 text-[13px] font-medium no-underline mb-8 hover:underline"
      style="color: var(--accent);"
    >
      <ArrowLeft size={14} />
      <span>{t.privacyPage.back}</span>
    </a>

    <h1
      class="text-[clamp(2rem,4vw,2.75rem)] font-bold tracking-[-0.03em] leading-tight"
      style="font-family: var(--font-display); color: var(--ink-primary);"
    >
      {t.privacyPage.title}
    </h1>
    <p class="mt-2 text-[13.5px]" style="color: var(--ink-muted);">
      {t.privacyPage.updated}
    </p>

    <div class="dove-glass rounded-3xl corner-squircle p-6 sm:p-9 mt-8 flex flex-col gap-7">
      {#each t.privacyPage.sections as section (section.heading)}
        <section class="flex flex-col gap-2.5">
          <h2 class="text-[17px] font-semibold" style="color: var(--ink-primary);">
            {section.heading}
          </h2>
          <p class="text-[14.5px] leading-relaxed whitespace-pre-line" style="color: var(--ink-secondary);">
            {section.body}
          </p>
        </section>
      {/each}
    </div>
  </div>
</article>
