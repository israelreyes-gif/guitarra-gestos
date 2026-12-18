import { splitHands } from '../zones.js';
import { createChordPicker } from '../chord-picker.js';
import { createRightHand } from '../right-hand.js';
import { countFingers } from '../fingers.js';
import { createChordButtons } from '../chord-buttons.js';
import { getAudio } from '../audio.js';

// Control por acordes: la mano izquierda elige el acorde con los dedos y la
// derecha lo toca con un rasgueo. Sirve para cualquier instrumento con
// `chords` y `play(ctx, acorde, { direction, speed })`.
export function createChordsController(instrument) {
  const pick = createChordPicker(instrument.chords);
  const readRight = createRightHand();
  let panel = null;

  const fingers = instrument.chords.map((c, i) => i + 1 + '=' + c).join(' ');

  return {
    hint: 'Izquierda: ' + fingers + ' dedos, puño = silencio · Derecha: rasguea abierta, golpe con puño',

    // Crea los botones de apoyo
    mount(root) {
      panel = createChordButtons(root, instrument.chords, (chord, direction) => {
        instrument.play(getAudio(), chord, { direction });
      });
    },

    unmount() {
      if (panel) panel.remove();
      panel = null;
    },

    // Se llama con las manos de cada fotograma. Devuelve qué mostrar:
    // label (texto grande) y highlight (mano que se pinta en verde).
    update(hands, now) {
      const { left, right } = splitHands(hands);

      const { chord } = pick(left);
      const rightFist = !!right && countFingers(right) === 0;
      const { strum, hit } = readRight(right, rightFist, now);
      if (strum && chord) {
        instrument.play(getAudio(), chord, strum);
      }

      if (hit && instrument.hit) instrument.hit(getAudio(), hit);

      // fx: lo que acaba de sonar, para que la escena lo anime
      const fx = { strum: strum && chord ? strum : null, hit };
      return { label: chord, highlight: left, fx };
    }
  };
}
