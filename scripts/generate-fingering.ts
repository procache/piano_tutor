/**
 * Předpočítá prstoklad pro vestavěné skladby (public/music/songs/*.mid) a uloží ho vedle nich
 * jako `<skladba>.fingers.json`. Prsty počítá algoritmus pianoplayer (scripts/fingering/,
 * výřez z https://github.com/marcomusy/pianoplayer, MIT); noty bere parser appky, aby
 * pořadí sedělo s tím, co appka zobrazuje.
 *
 * Usage:
 *   bun scripts/generate-fingering.ts [skladba.mid ...]
 */
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { toFingeringFile } from '../src/features/parsers/fingering'
import parseMidi from '../src/features/parsers/parse-midi'
import { parserInferHands } from '../src/features/parsers/utils'

const SONGS_DIR = path.join(process.cwd(), 'public/music/songs')
const COMPUTE = path.join(process.cwd(), 'scripts/fingering/compute.py')

function computeHand(
  side: 'left' | 'right',
  notes: Array<{ midiNote: number; time: number; duration: number }>,
) {
  const out = execFileSync('python3', ['-P', COMPUTE], {
    input: JSON.stringify({ side, notes }),
    maxBuffer: 64 * 1024 * 1024,
  })
  return JSON.parse(out.toString()) as number[]
}

const requested = process.argv.slice(2)
const files = requested.length
  ? requested
  : readdirSync(SONGS_DIR).filter((f) => f.endsWith('.mid'))

for (const file of files) {
  const song = parseMidi(new Uint8Array(readFileSync(path.join(SONGS_DIR, file))))
  const hands = parserInferHands(song)
  const fingers = new Map<number, number>()
  for (const side of ['right', 'left'] as const) {
    const track = hands[side]
    if (track === undefined) continue
    const indices = song.notes.flatMap((n, i) => (n.track === track ? [i] : []))
    const result = computeHand(
      side,
      indices
        .map((i) => song.notes[i])
        .map(({ midiNote, time, duration }) => ({ midiNote, time, duration })),
    )
    indices.forEach((noteIndex, k) => fingers.set(noteIndex, result[k]))
  }
  const data = toFingeringFile(song, fingers)
  const withFinger = data.fingers.filter((f) => f > 0).length
  writeFileSync(path.join(SONGS_DIR, `${file}.fingers.json`), JSON.stringify(data) + '\n')
  console.log(
    `${file}: ${withFinger}/${song.notes.length} not s prstem (pravá stopa ${hands.right}, levá ${hands.left})`,
  )
}
