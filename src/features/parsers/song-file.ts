import { Song } from '@/types'
import parseMidi from './parse-midi'
import parseMusicXml from './parse-xml'

const MIDI_EXT = /\.midi?$/i
// Jen nekomprimované MusicXML. Komprimované .mxl je ZIP a zatím ho neumíme.
const MUSICXML_EXT = /\.(musicxml|xml)$/i

export function isSongFile(name: string): boolean {
  return MIDI_EXT.test(name) || MUSICXML_EXT.test(name)
}

export function parseSongFile(name: string, bytes: Uint8Array): Song {
  if (MUSICXML_EXT.test(name)) {
    return parseMusicXml(new TextDecoder().decode(bytes))
  }
  return parseMidi(bytes)
}
