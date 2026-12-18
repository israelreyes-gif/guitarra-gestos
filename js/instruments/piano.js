import { playPianoNotes } from '../piano-play.js';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// Instrumento: piano, una nota por dedo (escala de Do mayor). Cada dedo que
// baja es una tecla. Dedos: 0 índice, 1 corazón, 2 anular, 3 meñique, 4 pulgar.
// Cada lista va en el orden en que se ven en la mano: la izquierda del
// meñique al pulgar y la derecha del pulgar al meñique, así la escala sube
// de izquierda a derecha como en un teclado.
const KEYS = {
  left: [
    { finger: 3, name: 'Do', midi: 60 },
    { finger: 2, name: 'Re', midi: 62 },
    { finger: 1, name: 'Mi', midi: 64 },
    { finger: 0, name: 'Fa', midi: 65 },
    { finger: 4, name: 'Sol', midi: 67 }
  ],
  right: [
    { finger: 4, name: 'La', midi: 69 },
    { finger: 0, name: 'Si', midi: 71 },
    { finger: 1, name: 'Do', midi: 72 },
    { finger: 2, name: 'Re', midi: 74 },
    { finger: 3, name: 'Mi', midi: 76 }
  ]
};

export const piano = {
  id: 'piano',
  name: 'Piano',
  icon: '🎹',
  control: 'fingers',
  fingerKeys: KEYS,

  // speed = tamaños de palma por segundo con los que baja el dedo
  playFinger(ctx, side, finger, { speed = 3 } = {}) {
    const key = KEYS[side].find((k) => k.finger === finger);
    if (!key) return null;
    const volume = clamp(0.14 + 0.02 * speed, 0.16, 0.3);
    playPianoNotes(ctx, [key.midi], volume, 0);
    return key.name;
  }
};
