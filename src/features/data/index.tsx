import { parseMidi, parseSongFile } from '@/features/parsers'
import { Song, SongSource } from '@/types'
import { base64ToBytes, peek } from '@/utils'
import type { SWRResponse } from 'swr'
import useSWRImmutable from 'swr/immutable'
import * as persistence from '../persist/persistence'

async function handleSong(id: string, response: Response): Promise<Song> {
  return response.arrayBuffer().then((buf) => parseSongFile(id, new Uint8Array(buf)))
}

function getBuiltinSongUrl(id: string) {
  return `/music/songs/${id}`
}

function getBase64Song(data: string): Song {
  const binaryMidi = base64ToBytes(data)
  return parseMidi(binaryMidi)
}

async function fetchSong(id: string, source: SongSource): Promise<Song> {
  if (source === 'builtin') {
    const url = getBuiltinSongUrl(id)
    return fetch(url).then((response) => handleSong(id, response))
  } else if (source === 'base64') {
    return getBase64Song(id)
  } else if (source === 'local') {
    await persistence.initialize()

    return persistence
      .getSongHandle(id)
      .then((handle) => {
        return handle?.getFile()
      })
      .then(async (file) => {
        if (!file) {
          throw new Error(`Could not get song for ${id}, ${source}`)
        }
        return parseSongFile(file.name, new Uint8Array(await file.arrayBuffer()))
      })
  }

  return Promise.reject(new Error(`Could not get song for ${id}, ${source}`))
}

export function useSong(id: string, source: SongSource): SWRResponse<Song, any, any> {
  return useSWRImmutable([id, source], ([id, source]) => fetchSong(id, source))
}
