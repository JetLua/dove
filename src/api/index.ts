import n from './core'
import {def} from '@relax/type'

export function songs(aid: string, token?: string) {
  return n.get<null, Array<typeof def.server.song._type>>('/songs', {params: {aid}, headers: {token}})
}
