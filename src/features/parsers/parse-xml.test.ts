import { isSongFile, parseSongFile } from './index'
import parseMusicXml from './parse-xml'

// Bun ani Node nemají DOMParser – parser MusicXML ho potřebuje.
const jsdom = require('jsdom')
const { window } = new jsdom.JSDOM('')
globalThis.DOMParser = window.DOMParser as any
globalThis.NodeFilter = window.NodeFilter as any

function score(notes: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="3.1">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes>
        <divisions>1</divisions>
        <time><beats>4</beats><beat-type>4</beat-type></time>
        <clef><sign>G</sign><line>2</line></clef>
      </attributes>
      ${notes}
    </measure>
  </part>
</score-partwise>`
}

function note(step: string, opts: { fingering?: string[]; chord?: boolean; tie?: string } = {}) {
  const fingerings = (opts.fingering ?? []).join('')
  return `<note>
    ${opts.chord ? '<chord/>' : ''}
    <pitch><step>${step}</step><octave>4</octave></pitch>
    <duration>1</duration>
    ${opts.tie ? `<tie type="${opts.tie}"/>` : ''}
    <notations>${fingerings ? `<technical>${fingerings}</technical>` : ''}</notations>
  </note>`
}

describe('parseMusicXml – prstoklad', () => {
  it('čte číslo prstu z <fingering>', () => {
    const song = parseMusicXml(score(note('C', { fingering: ['<fingering>3</fingering>'] })))
    expect(song.notes).toHaveLength(1)
    expect(song.notes[0].finger).toBe(3)
  })

  it('nota bez prstokladu nemá finger', () => {
    const song = parseMusicXml(score(note('C')))
    expect(song.notes[0].finger).toBeUndefined()
  })

  it('každá nota akordu má svůj prst', () => {
    const song = parseMusicXml(
      score(
        note('C', { fingering: ['<fingering>1</fingering>'] }) +
          note('E', { chord: true, fingering: ['<fingering>3</fingering>'] }) +
          note('G', { chord: true, fingering: ['<fingering>5</fingering>'] }),
      ),
    )
    const byMidi = Object.fromEntries(song.notes.map((n) => [n.midiNote, n.finger]))
    expect(byMidi).toEqual({ 60: 1, 64: 3, 67: 5 })
  })

  it('u výměny prstů (víc <fingering>) bere první', () => {
    const song = parseMusicXml(
      score(
        note('C', {
          fingering: ['<fingering>2</fingering>', '<fingering substitution="yes">1</fingering>'],
        }),
      ),
    )
    expect(song.notes[0].finger).toBe(2)
  })

  it('nesmyslný prstoklad ignoruje', () => {
    const song = parseMusicXml(score(note('C', { fingering: ['<fingering>p</fingering>'] })))
    expect(song.notes[0].finger).toBeUndefined()
  })

  it('ligovaná nota si nechá prst z první části', () => {
    const song = parseMusicXml(
      score(
        note('C', { tie: 'start', fingering: ['<fingering>4</fingering>'] }) +
          note('C', { tie: 'stop' }),
      ),
    )
    expect(song.notes).toHaveLength(1)
    expect(song.notes[0].finger).toBe(4)
  })
})

describe('parseSongFile – výběr parseru podle přípony', () => {
  it('MusicXML (.musicxml i .xml) jde přes parser MusicXML', () => {
    const bytes = new TextEncoder().encode(
      score(note('D', { fingering: ['<fingering>2</fingering>'] })),
    )
    for (const name of ['skladba.musicxml', 'skladba.xml', 'SKLADBA.MusicXML']) {
      const song = parseSongFile(name, bytes)
      expect(song.notes[0].midiNote).toBe(62)
      expect(song.notes[0].finger).toBe(2)
    }
  })

  it('isSongFile pozná MIDI i nekomprimované MusicXML, ne .mxl', () => {
    expect(isSongFile('a.mid')).toBe(true)
    expect(isSongFile('a.midi')).toBe(true)
    expect(isSongFile('a.musicxml')).toBe(true)
    expect(isSongFile('a.xml')).toBe(true)
    expect(isSongFile('a.mxl')).toBe(false)
    expect(isSongFile('a.pdf')).toBe(false)
  })
})

describe('parseMusicXml – klavírní part se dvěma osnovami (export z MuseScore)', () => {
  // Jeden part, obě osnovy: klíče jsou v jednom <attributes>, ruku určuje <staff>.
  const twoStaves = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="3.1">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes>
        <divisions>2</divisions>
        <time><beats>2</beats><beat-type>4</beat-type></time>
        <staves>2</staves>
        <clef number="1"><sign>G</sign><line>2</line></clef>
        <clef number="2"><sign>F</sign><line>4</line></clef>
      </attributes>
      <note><pitch><step>E</step><octave>4</octave></pitch><duration>2</duration><staff>1</staff>
        <notations><technical><fingering>3</fingering></technical></notations></note>
      <note><pitch><step>G</step><octave>4</octave></pitch><duration>2</duration><staff>1</staff></note>
      <backup><duration>4</duration></backup>
      <note><pitch><step>C</step><octave>3</octave></pitch><duration>4</duration><staff>2</staff>
        <notations><technical><fingering>5</fingering></technical></notations></note>
    </measure>
  </part>
</score-partwise>`

  it('ruku bere z <staff>, ne z posledního klíče', () => {
    const song = parseMusicXml(twoStaves)
    const tracks = Object.fromEntries(song.notes.map((n) => [n.midiNote, n.track]))
    expect(tracks).toEqual({ 64: 1, 67: 1, 48: 2 })
    expect(song.tracks[1].name).toBe('right')
    expect(song.tracks[2].name).toBe('left')
  })

  it('noty jsou seřazené podle času i po <backup>', () => {
    const song = parseMusicXml(twoStaves)
    const times = song.notes.map((n) => n.time)
    expect(times).toEqual([...times].sort((a, b) => a - b))
  })

  it('má ppq a převod sekund na takty pro metronom', () => {
    const song = parseMusicXml(twoStaves)
    expect(song.ppq).toBe(2)
    // Bez <sound tempo> platí 120 BPM: čtvrťová = 0,5 s = 2 takty (divisions).
    expect(song.secondsToTicks(0.5)).toBe(2)
    expect(song.ticksToSeconds(4)).toBe(1)
  })
})

describe('parseMusicXml – tempo', () => {
  it('secondsToTicks respektuje změnu tempa', () => {
    const xml = score(
      '<direction><sound tempo="60"/></direction>' +
        note('C') +
        note('D') +
        '<direction><sound tempo="120"/></direction>' +
        note('E') +
        note('F'),
    )
    const song = parseMusicXml(xml)
    // divisions=1: dvě čtvrtě v 60 BPM = 2 s, pak čtvrtě po 0,5 s.
    expect(song.notes.map((n) => n.time)).toEqual([0, 1, 2, 2.5])
    expect(song.secondsToTicks(2)).toBe(2)
    expect(song.secondsToTicks(2.5)).toBe(3)
    expect(song.ticksToSeconds(3)).toBe(2.5)
  })
})
