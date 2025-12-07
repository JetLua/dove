import {FOLDER_FID_KEY} from './core'

export const mem = $state({
  fid: '',
  ready: false
})


chrome.storage.sync.onChanged.addListener(r => {
  console.log(r)
})

chrome.storage.sync.get(FOLDER_FID_KEY).then(r => {
  mem.ready = true
  const v = r[FOLDER_FID_KEY] as string | undefined
  if (!v) return
  mem.fid = v
})
