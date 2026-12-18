import { splitHands } from '../zones.js';
import { createFingerPress } from '../finger-press.js';
import { createChordButtons } from '../chord-buttons.js';
import { getAudio } from '../audio.js';

const SIDES = ['left', 'right'];

// Control por dedos: cada dedo que baja toca su tecla. Sirve para cualquier
// instrumento con `fingerKeys: { left: [...], right: [...] }` (cada tecla es
// { finger: 0..4, name }, en el orden en que se ven en la mano) y
// `playFinger(ctx, lado, dedo, { speed })`, que devuelve el nombre tocado.
export function createFingersController(instrument) {
  const detectors = { left: createFingerPress(), right: createFingerPress() };
  const keys = instrument.fingerKeys;
  const names = (side) => keys[side].map((k) => k.name);
  let panel = null;

  return {
    hint:
      'Baja un dedo como si pulsaras una tecla · Izquierda: ' +
      names('left').join(' ') +
      ' · Derecha: ' +
      names('right').join(' '),

    // Botones de apoyo: una fila por mano
    mount(root) {
      panel = createChordButtons(
        root,
        [names('left'), names('right')],
        ['Mano izquierda', 'Mano derecha'],
        (name, direction, group, position) => {
          const side = SIDES[group];
          instrument.playFinger(getAudio(), side, keys[side][position].finger);
        },
        { direction: false }
      );
    },

    unmount() {
      if (panel) panel.remove();
      panel = null;
    },

    update(hands, now) {
      const found = splitHands(hands);
      let label = '–';
      let highlight = null;

      for (const side of SIDES) {
        const hand = found[side];
        for (const { finger, speed } of detectors[side].update(hand, now)) {
          label = instrument.playFinger(getAudio(), side, finger, { speed }) || label;
          highlight = hand;
        }
      }

      return { label, highlight };
    }
  };
}
