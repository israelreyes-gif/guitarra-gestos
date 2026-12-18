// Cuerdas al aire de la guitarra española, de la 6ª (grave) a la 1ª (aguda):
// Mi2, La2, Re3, Sol3, Si3, Mi4
export const OPEN_STRINGS = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63];

// Traste de cada cuerda (de la 6ª a la 1ª). null = cuerda que no suena.
// Am, G, F, E: la cadencia andaluza de toda la vida.
// C, D, Em, A: con G y Am, los acordes más usados en canciones de todo tipo.
export const CHORD_SHAPES = {
  Am: [null, 0, 2, 2, 1, 0],
  G: [3, 2, 0, 0, 0, 3],
  F: [1, 3, 3, 2, 1, 1],
  E: [0, 2, 2, 1, 0, 0],
  C: [null, 3, 2, 0, 1, 0],
  D: [null, null, 0, 2, 3, 2],
  Em: [0, 2, 2, 0, 0, 0],
  A: [null, 0, 2, 2, 2, 0]
};

// Frecuencias (Hz) de las cuerdas que suenan, de grave a aguda.
export function chordFrequencies(name) {
  return CHORD_SHAPES[name]
    .map((fret, i) => (fret === null ? null : OPEN_STRINGS[i] * Math.pow(2, fret / 12)))
    .filter((f) => f !== null);
}
