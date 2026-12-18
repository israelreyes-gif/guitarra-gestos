import { pianoNote } from './piano-voice.js';
import { midiToFreq } from './instruments/piano-chords.js';
import { getMaster } from './audio.js';

// Toca varias notas MIDI de piano casi a la vez (de grave a aguda), con un
// pequeño arpegio y variación en cada nota para que no suene a máquina.
export function playPianoNotes(ctx, notes, volume, roll) {
  const start = ctx.currentTime + 0.02;
  const dest = getMaster();
  notes.forEach((note, i) => {
    const jitter = (Math.random() - 0.5) * 0.004;
    const accent = 1 + (Math.random() - 0.5) * 0.16;
    pianoNote(ctx, dest, midiToFreq(note), start + Math.max(0, i * roll + jitter), volume * accent);
  });
}
