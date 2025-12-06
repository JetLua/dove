<script lang="ts">
  import {onMount, type Snippet} from 'svelte'

  interface Props {
    children: Snippet
  }

  const props: Props = $props()

  let root = $state.raw<HTMLDivElement>()

  onMount(() => {
    document.body.append(root!)
  })
</script>

<div class="contents" bind:this={root}>
  {@render props.children()}
</div>
