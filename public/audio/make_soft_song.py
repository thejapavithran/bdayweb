"""Compose an original, gentle instrumental for the birthday page.

Run from the project root with: python audio/make_soft_song.py
Uses only Python's standard library.
"""

from array import array
from math import cos, exp, pi, sin, sqrt
from pathlib import Path
import sys
import wave


SAMPLE_RATE = 22_050
TEMPO = 76
SECONDS_PER_BEAT = 60 / TEMPO
BAR_BEATS = 4
BAR_COUNT = 18
DURATION = BAR_COUNT * BAR_BEATS * SECONDS_PER_BEAT
SAMPLE_COUNT = round(DURATION * SAMPLE_RATE)

left = array("f", [0.0]) * SAMPLE_COUNT
right = array("f", [0.0]) * SAMPLE_COUNT


def frequency(midi_note):
    return 440.0 * 2 ** ((midi_note - 69) / 12)


def add_note(midi_note, start_beat, length_beats, volume, kind, pan=0.5):
    """Place one softly enveloped instrument note in the stereo mix."""
    start = round(start_beat * SECONDS_PER_BEAT * SAMPLE_RATE)
    hold = length_beats * SECONDS_PER_BEAT
    release = {"pad": 0.85, "piano": 0.48, "pluck": 0.28, "bass": 0.40}[kind]
    attack = {"pad": 0.32, "piano": 0.025, "pluck": 0.008, "bass": 0.045}[kind]
    count = min(round((hold + release) * SAMPLE_RATE), SAMPLE_COUNT - start)
    if count <= 0:
        return

    phase_step = 2 * pi * frequency(midi_note) / SAMPLE_RATE
    left_gain = cos(pan * pi / 2) * volume
    right_gain = sin(pan * pi / 2) * volume

    for offset in range(count):
        time = offset / SAMPLE_RATE
        if time < attack:
            envelope = time / attack
        elif time < hold:
            envelope = 1.0
        else:
            envelope = max(0.0, 1 - (time - hold) / release) ** 2

        phase = phase_step * offset
        if kind == "pad":
            tone = (sin(phase) + 0.16 * sin(2 * phase) + 0.07 * sin(phase * 1.004))
            envelope *= 0.83 + 0.06 * sin(2 * pi * 0.28 * time)
        elif kind == "piano":
            tone = sin(phase) + 0.24 * sin(2 * phase) + 0.09 * sin(3 * phase)
            envelope *= exp(-0.85 * time)
        elif kind == "pluck":
            tone = sin(phase) + 0.23 * sin(2 * phase) + 0.07 * sin(3 * phase)
            envelope *= exp(-2.5 * time)
        else:
            tone = sin(phase) + 0.12 * sin(2 * phase)
            envelope *= exp(-0.55 * time)

        sample = tone * envelope
        index = start + offset
        left[index] += sample * left_gain
        right[index] += sample * right_gain


# A warm C-major progression, arranged as a quiet introduction, two verses,
# and a final chord. The higher line is an original melody, not sampled audio.
chords = [
    ([60, 64, 67, 71], 48),  # Cmaj7
    ([59, 62, 67, 71], 47),  # G/B
    ([57, 60, 64, 67], 45),  # Am7
    ([53, 57, 60, 64], 41),  # Fmaj7
    ([50, 53, 57, 60], 38),  # Dm7
    ([55, 59, 62, 69], 43),  # Gadd9
    ([52, 55, 59, 62], 40),  # Em7
    ([53, 57, 60, 64], 41),  # Fmaj7
]

melody = [
    [(72, 1.5), (71, 0.5), (67, 1), (76, 1)],
    [(74, 1), (71, 1), (67, 1), (69, 1)],
    [(72, 1.5), (76, 0.5), (79, 1), (76, 1)],
    [(69, 1), (67, 1), (76, 1), (72, 1)],
    [(74, 1.5), (77, 0.5), (76, 1), (72, 1)],
    [(71, 1), (74, 1), (79, 1), (77, 1)],
    [(76, 1.5), (74, 0.5), (72, 1), (71, 1)],
    [(69, 1), (72, 1), (76, 1), (74, 1)],
    [(76, 1), (79, 1), (76, 1), (74, 1)],
    [(71, 1.5), (74, 0.5), (76, 1), (79, 1)],
    [(79, 1), (76, 1), (72, 1), (71, 1)],
    [(69, 1), (72, 1), (76, 1.5), (72, 0.5)],
    [(77, 1), (76, 1), (74, 1), (69, 1)],
    [(74, 1.5), (79, 0.5), (77, 1), (74, 1)],
    [(76, 1), (72, 1), (67, 1), (72, 1)],
    [(69, 1), (72, 1), (76, 1), (79, 1)],
]

for bar in range(BAR_COUNT):
    chord, bass = chords[(bar - 1) % len(chords)] if 1 <= bar <= 16 else chords[0]
    start_beat = bar * BAR_BEATS
    for note in chord:
        add_note(note, start_beat, 3.8, 0.018, "pad", 0.5)
    add_note(bass, start_beat, 3.25, 0.040, "bass", 0.5)
    for step, chord_index in enumerate((0, 2, 1, 2, 0, 2, 1, 2)):
        add_note(chord[chord_index] + 12, start_beat + step * 0.5, 0.42,
                 0.026, "pluck", 0.38 if step % 2 == 0 else 0.62)

    if 1 <= bar <= 16:
        beat = start_beat
        for note, length in melody[bar - 1]:
            add_note(note, beat, length * 0.91, 0.072, "piano", 0.52)
            beat += length
    elif bar == 17:
        add_note(76, start_beat, 1.8, 0.055, "piano", 0.52)
        add_note(72, start_beat + 2, 1.8, 0.048, "piano", 0.48)


# Short, quiet cross-channel echoes give the notes some room to breathe.
dry_left = left[:]
dry_right = right[:]
for delay_seconds, amount in ((0.14, 0.13), (0.29, 0.075), (0.45, 0.045)):
    delay = round(delay_seconds * SAMPLE_RATE)
    for index in range(delay, SAMPLE_COUNT):
        left[index] += dry_right[index - delay] * amount
        right[index] += dry_left[index - delay] * amount

peak = max(max(abs(sample) for sample in left), max(abs(sample) for sample in right))
normalization = 0.78 / peak
fade_in = round(1.1 * SAMPLE_RATE)
fade_out = round(2.7 * SAMPLE_RATE)
samples = array("h")
for index in range(SAMPLE_COUNT):
    fade = min(1.0, index / fade_in, (SAMPLE_COUNT - index - 1) / fade_out)
    samples.append(round(left[index] * normalization * fade * 32767))
    samples.append(round(right[index] * normalization * fade * 32767))

if sys.byteorder != "little":
    samples.byteswap()

output = Path(__file__).with_name("soft-birthday-song.wav")
with wave.open(str(output), "wb") as song:
    song.setnchannels(2)
    song.setsampwidth(2)
    song.setframerate(SAMPLE_RATE)
    song.writeframes(samples.tobytes())

print(f"Wrote {output} ({DURATION:.1f} seconds, stereo WAV)")
