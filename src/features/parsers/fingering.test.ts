import type { Song, SongNote } from '@/types'
import { applyFingering, toFingeringFile } from './fingering'

function songOf(midiNotes: number[]): Song {
  const notes: SongNote[] = midiNotes.map((midiNote, i) => ({
    type: 'note',
    midiNote,
    track: 1,
    time: i * 0.5,
    duration: 0.5,
    measure: 1,
  }))
  return { notes } as Song
}

function fingersOf(...fingers: number[]): Map<number, number> {
  return new Map(fingers.map((f, i) => [i, f]))
}

describe('applyFingering', () => {
  it('přiloží prsty k notám ve stejném pořadí', () => {
    const song = songOf([60, 62, 64])
    const file = toFingeringFile(songOf([60, 62, 64]), fingersOf(1, 2, 3))
    expect(applyFingering(song, file)).toBe(true)
    expect(song.notes.map((n) => n.finger)).toEqual([1, 2, 3])
  })

  it('prst 0 znamená bez prstu', () => {
    const song = songOf([60, 62])
    applyFingering(song, toFingeringFile(songOf([60, 62]), fingersOf(0, 2)))
    expect(song.notes.map((n) => n.finger)).toEqual([undefined, 2])
  })

  it('při jiném počtu not nic nezmění', () => {
    const song = songOf([60, 62, 64])
    const file = toFingeringFile(songOf([60, 62]), fingersOf(1, 2))
    expect(applyFingering(song, file)).toBe(false)
    expect(song.notes.map((n) => n.finger)).toEqual([undefined, undefined, undefined])
  })

  it('při nesedící výšce noty nic nezmění', () => {
    const song = songOf([60, 62, 64])
    const file = toFingeringFile(songOf([60, 63, 64]), fingersOf(1, 2, 3))
    expect(applyFingering(song, file)).toBe(false)
    expect(song.notes.map((n) => n.finger)).toEqual([undefined, undefined, undefined])
  })

  it('při jiném rytmu nebo ruce nic nezmění (prsty byly spočítané pro jiné noty)', () => {
    const original = songOf([60, 62, 64])
    const file = toFingeringFile(original, fingersOf(1, 2, 3))

    const rhythm = songOf([60, 62, 64])
    rhythm.notes[1].time = 0.75
    expect(applyFingering(rhythm, file)).toBe(false)

    const duration = songOf([60, 62, 64])
    duration.notes[2].duration = 1
    expect(applyFingering(duration, file)).toBe(false)

    const hand = songOf([60, 62, 64])
    hand.notes[0].track = 2
    expect(applyFingering(hand, file)).toBe(false)
    expect(hand.notes.map((n) => n.finger)).toEqual([undefined, undefined, undefined])
  })

  it('nepřepíše prst ze zápisu skladby', () => {
    const song = songOf([60, 62])
    song.notes[0].finger = 4
    applyFingering(song, toFingeringFile(songOf([60, 62]), fingersOf(1, 2)))
    expect(song.notes.map((n) => n.finger)).toEqual([4, 2])
  })

  it('neznámou verzi nebo poškozený soubor ignoruje', () => {
    const song = songOf([60])
    const file = toFingeringFile(songOf([60]), fingersOf(1))
    expect(applyFingering(song, { ...file, version: 1 } as any)).toBe(false)
    expect(applyFingering(song, null as any)).toBe(false)
    expect(applyFingering(song, '<!DOCTYPE html>' as any)).toBe(false)
    expect(song.notes[0].finger).toBeUndefined()
  })
})

describe('toFingeringFile', () => {
  it('uloží prst každé noty (chybějící jako 0) a otisk not', () => {
    const file = toFingeringFile(
      songOf([60, 62, 64]),
      new Map([
        [0, 1],
        [2, 5],
      ]),
    )
    expect(file.version).toBe(2)
    expect(file.fingers).toEqual([1, 0, 5])
    expect(typeof file.check).toBe('string')
  })
})
