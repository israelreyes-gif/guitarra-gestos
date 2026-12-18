import { splitHands } from '../zones.js';
import { createHeightZone } from '../hand-height.js';
import { createChordPicker } from '../chord-picker.js';
import { createRightHand } from '../right-hand.js';
import { countFingers } from '../fingers.js';
import { createChordButtons } from '../chord-buttons.js';
import { getAudio } from '../audio.js';

// Control por acordes: la mano izquierda elige el acorde con los dedos y la
// derecha lo toca con un rasgueo. Sirve para cualquier instrumento con
// `chordGroups` (o `chords`, un solo grupo) y `play(ctx, acorde, { direction, speed })`.
// Si hay varios grupos, la altura de la mano izquierda elige el grupo.
export function createChordsController(instrument) {
  const groups = instrument.chordGroups || [instrument.chords];
  const names = instrument.chordGroupNames || groups.map((g, i) => 'Grupo ' + (i + 1));
  const pick = createChordPicker(groups);
  const heightOf = createHeightZone();
  const readRight = createRightHand();
  let panel = null;

  const fingers = groups.map((g) => g.map((c, i) => i + 1 + '=' + c).join(' '));
  const arrows = groups.length > 1 ? ['▲', '▼'] : [''];

  return {
    hint:
      'Izquierda (dedos) ' +
      fingers.map((f, i) => arrows[i] + ' ' + f).join(' · ') +
      ' · puño = silencio · Derecha: ' +
      (instrument.rightHint || 'rasguea abierta, golpe con puño'),

    // Crea los botones de apoyo
    mount(root) {
      panel = createChordButtons(root, groups, names, (chord, direction) => {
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

      const zone = heightOf(left);
      const { chord } = pick(left, zone);
      const rightFist = !!right && countFingers(right) === 0;
      const { strum, hit } = readRight(right, rightFist, now);
      if (strum && chord) {
        instrument.play(getAudio(), chord, strum);
      }

      if (hit && instrument.hit) instrument.hit(getAudio(), hit);

      // Con varios grupos, una flecha delante del acorde dice cuál está activo
      return { label: (arrows[zone] ? arrows[zone] + ' ' : '') + (chord || '–'), highlight: left };
    }
  };
}
