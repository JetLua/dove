<script lang="ts">
  import {onMount} from 'svelte'

  const fid = $derived('47')
  let groups = $state.raw<Array<[string, TreeNode[]]>>([])


  // chrome.bookmarks.getTree().then(r => {
  //   console.log(format(r))
  // })

  type TreeNode = {
    title: string
    url: string
    id: string
    children: TreeNode[]
  }



  // 将书签数据格式化成标准数据
  function format(r: chrome.bookmarks.BookmarkTreeNode[]) {
    const results = [] as TreeNode[]
    for (const item of r) {
      if (item.children) {
        if (item.id === '0') {
          results.push(...format(item.children))
        } else {
          results.push({
            key: item.id,
            label: item.title || item.id,
            children: format(item.children)
          })
        }
      }
    }
    return results
  }

  function group(r: TreeNode[], name: string) {
    let groups = [] as Array<[string, TreeNode[]]>
    function fn(r: TreeNode[], name: string) {
      const g = [] as TreeNode[]
      const i = groups.push([name, g])
      for (const item of r) {
        if (item.children) {
          fn(item.children, item.title)
        } else if (item.url) {
          g.push(item)
        }
      }
      if (!g.length) groups.splice(i - 1, 1)
    }
    fn(r, name)
    return groups
  }

  function icon(uri: string) {
    const url = new URL(chrome.runtime.getURL('/_favicon/'))
    url.searchParams.set('pageUrl', uri) // this encodes the URL as well
    url.searchParams.set('size', '64')
    return url.toString()
  }


  onMount(() => {
    chrome.bookmarks.getSubTree(fid).then(r => {
      groups = group(r as TreeNode[], r[0].title)
    })
  })
</script>

<div class="root w-full h-full grid grid-rows-[80px_1fr_50px]">
  <p class="text-sky-500 flex items-center justify-center">
    <span class="text-md/none px-3 text-white/80 py-1 bg-black/50 rounded-full font-bold">Shopify</span>
  </p>
  <div class="@container overflow-auto">
    <div class="m-auto w-fit grid grid-cols-1 @3xs:grid-cols-2 @xs:grid-cols-3 @md:grid-cols-4 @xl:grid-cols-5 @3xl:grid-cols-6 @4xl:grid-cols-7 @5xl:grid-cols-8 @6xl:grid-cols-9 @7xl:grid-cols-10 gap-2">
      {#if groups[0]?.[1]}
        {#each groups[0][1] as g, i}
          <div class="flex flex-col items-center justify-center aspect-square bg-white/50 w-20 rounded-md overflow-hidden shadow-lg cursor-pointer" title={g.title}>
            <img src={icon(g.url)} alt="" class="aspect-square w-2/5"/>
            <p class="text-center whitespace-nowrap overflow-hidden mt-2 w-4/5 text-ellipsis text-zinc-700">{g.title}</p>
          </div>
        {/each}
      {/if}
    </div>
  </div>
  <div class="flex items-center justify-center gap-2">
    {#each {length: groups.length} as _, i}
      <p class="w-1.5 aspect-square rounded-full bg-teal-600/60"></p>
    {/each}
  </div>
</div>

<style lang="scss">
  .root {
    mix-blend-mode: screen;
    background: radial-gradient(circle at 30% 30%, #ff8a80f9, transparent 90%),
      radial-gradient(circle at 70% 70%, #82b1ff8f, transparent 80%)
  }
</style>
