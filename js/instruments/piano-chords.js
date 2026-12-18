// Acordes del piano como notas MIDI (60 = Do central).
// Cada acorde: bajo (octava 2) + tríada (octava 3) + octava de la tónica.
const ROOTS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9 };

// Nombre -> [tónica, tercera menor?]
const CHORDS = {
  C: ['C', false],
  G: ['G', false],
  Am: ['A', true],
  F: ['F', false],
  Dm: ['D', true],
  Em: ['E', true],
  E: ['E', false],
  A: ['A', false]
};

export const PIANO_GROUPS = [
  ['C', 'G', 'Am', 'F'],
  ['Dm', 'Em', 'E', 'A']
];

// Notas MIDI del acorde, de grave a aguda.
export function pianoChordNotes(name) {
  const [root, minor] = CHORDS[name];
  const pc = ROOTS[root];
  return [36 + pc, 48 + pc, 48 + pc + (minor ? 3 : 4), 48 + pc + 7, 60 + pc];
}

export function midiToFreq(note) {
  return 440 * Math.pow(2, (note - 69) / 12);
}
