// Frecuencia (Hz) de una nota MIDI (60 = Do central, 69 = La de 440 Hz).
export function midiToFreq(note) {
  return 440 * Math.pow(2, (note - 69) / 12);
}
