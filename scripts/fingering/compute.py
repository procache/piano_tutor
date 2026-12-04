"""Spočítá prstoklad pro noty jedné ruky algoritmem pianoplayer.

Vstup (stdin, JSON): {"side": "right"|"left", "notes": [{"midiNote": 60, "time": 0.0, "duration": 0.5}, ...]}
Výstup (stdout, JSON): seznam prstů 1–5 ve stejném pořadí jako vstup, 0 = bez prstu.
"""

import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from pianoplayer.hand import Hand  # noqa: E402
from pianoplayer.models import INote  # noqa: E402

BLACK = {1, 3, 6, 8, 10}
KEYBOARD_OCTAVE_CM = 16.5
# Poloha klávesy v oktávě v šířkách bílé klávesy (stejná tabulka jako keypos() v pianoplayer
# pro MusicXML). Pozor: keypos_midi() z pianoplayer bere každý půltón jako celou bílou klávesu,
# sousední tóny jsou pak dvakrát dál a algoritmus přeskakuje prsty (Óda na radost 5-5-1-3-3).
KEY_POS = [0.5, 1.0, 1.5, 2.0, 2.5, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5]


def key_x(midi_note):
    return KEYBOARD_OCTAVE_CM * (midi_note // 12) + KEY_POS[midi_note % 12] * KEYBOARD_OCTAVE_CM / 7
# Stejně jako reader_pretty_midi v pianoplayer: tóny akordu se hrají těsně po sobě.
CHORD_STAGGER_S = 0.05


def build_noteseq(notes):
    """Seskupí noty se stejným začátkem do akordů a vrátí (INote, index vstupu)."""
    order = sorted(
        (i for i, n in enumerate(notes) if n["duration"] > 0),
        key=lambda i: (notes[i]["time"], notes[i]["midiNote"]),
    )
    seq = []
    chord_id = 0
    k = 0
    while k < len(order):
        onset = notes[order[k]]["time"]
        group = [order[k]]
        k += 1
        while k < len(order) and abs(notes[order[k]]["time"] - onset) < 1e-6:
            group.append(order[k])
            k += 1
        for nr, idx in enumerate(group):  # akord vzestupně podle výšky
            n = notes[idx]
            an = INote()
            an.noteID = len(seq)
            an.pitch = n["midiNote"]
            an.octave = n["midiNote"] // 12
            an.x = key_x(n["midiNote"])
            an.isBlack = n["midiNote"] % 12 in BLACK
            an.duration = n["duration"]
            an.time = onset
            if len(group) > 1:
                an.isChord = True
                an.chordID = chord_id
                an.chordnr = nr
                an.NinChord = len(group)
                an.time = onset - CHORD_STAGGER_S * (len(group) - nr - 1)
                an.duration = n["duration"] + CHORD_STAGGER_S * (len(group) - 1)
            seq.append((an, idx))
        if len(group) > 1:
            chord_id += 1
    return seq


# Hand.generate doplňuje konec skladby kopiemi poslední noty. Když je poslední akord, kopie
# patří do téhož akordu a pravidla akordu (každý tón jiným prstem, po řadě) se na 9 not
# splnit nedají, takže celý závěr zůstane bez prstů. Proto přidáme samostatné pomocné noty.
PADDING = 9


def padding_notes(last):
    pads = []
    for k in range(PADDING):
        an = INote()
        an.pitch = last.pitch
        an.octave = last.octave
        an.x = last.x
        an.isBlack = last.isBlack
        an.time = last.time + last.duration + 1.0 + k
        an.duration = 1.0
        pads.append(an)
    return pads


def compute(side, notes):
    fingers = [0] * len(notes)
    seq = build_noteseq(notes)
    if len(seq) < 2:
        return fingers
    real = [an for an, _ in seq]
    hand = Hand(real + padding_notes(real[-1]), side=side, size="M")
    hand.verbose = False
    hand.generate()
    for an, idx in seq:
        f = an.fingering if isinstance(an.fingering, int) else 0
        fingers[idx] = f if 1 <= f <= 5 else 0
    return fingers


if __name__ == "__main__":
    payload = json.load(sys.stdin)
    json.dump(compute(payload["side"], payload["notes"]), sys.stdout)
