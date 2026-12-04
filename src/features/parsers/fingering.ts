import type { Song } from '@/types'

/**
 * Předpočítaný prstoklad vestavěné skladby (`<skladba>.fingers.json`, vyrábí
 * `scripts/generate-fingering.ts`). `fingers` jsou prsty 1–5 (0 = bez prstu) ve stejném
 * pořadí jako `song.notes`, `check` je otisk not, pro které byly spočítané.
 */
export type FingeringFile = { version: 2; check: string; fingers: number[] }

/**
 * Otisk všeho, na čem prstoklad závisí: výška, ruka (stopa), začátek a délka každé noty.
 * Když se MIDI nebo parser změní, otisk nesedí a starý prstoklad se nepoužije.
 */
export function notesChecksum(song: Song): string {
  let hash = 0x811c9dc5 // FNV-1a, 32 bitů
  for (const note of song.notes) {
    const key = `${note.midiNote}|${note.track}|${note.time.toFixed(3)}|${note.duration.toFixed(3)};`
    for (let i = 0; i < key.length; i++) {
      hash ^= key.charCodeAt(i)
      hash = Math.imul(hash, 0x01000193)
    }
  }
  return `${song.notes.length}-${(hash >>> 0).toString(16)}`
}

/** Přiloží prsty k notám. Když soubor k notám nesedí, nic nezmění. */
export function applyFingering(song: Song, data: FingeringFile): boolean {
  if (
    data?.version !== 2 ||
    !Array.isArray(data.fingers) ||
    data.fingers.length !== song.notes.length ||
    data.check !== notesChecksum(song)
  ) {
    return false
  }
  song.notes.forEach((note, i) => {
    const finger = data.fingers[i]
    if (note.finger === undefined && finger >= 1 && finger <= 5) {
      note.finger = finger
    }
  })
  return true
}

export function toFingeringFile(song: Song, fingers: Map<number, number>): FingeringFile {
  return {
    version: 2,
    check: notesChecksum(song),
    fingers: song.notes.map((_, i) => fingers.get(i) ?? 0),
  }
}
