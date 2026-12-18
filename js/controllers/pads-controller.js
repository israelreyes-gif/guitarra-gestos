import { splitHands } from '../zones.js';
import { createHitDetector } from '../hit-detector.js';
import { zoneAt } from '../pad-zone.js';
import { createPadGrid } from '../pad-grid.js';
import { createChordButtons } from '../chord-buttons.js';
import { getAudio } from '../audio.js';

// Control por zonas: cada mano golpea hacia abajo y suena el pad de la zona
// de la pantalla donde frena. Sirve para cualquier instrumento con
// `pads` (filas de { id, name }) y `hit(ctx, id, { speed })`.
export function createPadsController(instrument) {
  const pads = instrument.pads;
  const rows = pads.length;
  const cols = pads[0].length;
  const detectors = { left: createHitDetector(), right: createHitDetector() };
  let grid = null;
  let panel = null;

  const names = pads.map((row) => row.map((p) => p.name));
  const byName = new Map(pads.flat().map((p) => [p.name, p]));

  return {
    hint:
      'Golpea hacia abajo con cualquier mano, como con una baqueta · el sitio decide el tambor: ' +
      names.map((row, i) => (i === 0 ? 'arriba ' : 'abajo ') + row.join(', ')).join(' · '),

    mount(root) {
      const stage = document.getElementById('stage');
      const video = document.getElementById('video');
      grid = createPadGrid(stage, video, pads);

      panel = createChordButtons(root, names, ['Arriba', 'Abajo'], (name) => {
        instrument.hit(getAudio(), byName.get(name).id);
      }, { direction: false });
    },

    unmount() {
      if (grid) grid.remove();
      if (panel) panel.remove();
      grid = null;
      panel = null;
    },

    update(hands, now) {
      if (grid) grid.layout();
      const found = splitHands(hands);
      let label = '–';
      let highlight = null;

      for (const side of ['left', 'right']) {
        const hand = found[side];
        const hit = detectors[side](hand, now);
        if (!hit) continue;
        const { row, col } = zoneAt(hit.x, hit.y, rows, cols);
        instrument.hit(getAudio(), pads[row][col].id, { speed: hit.speed });
        if (grid) grid.flash(row, col);
        label = pads[row][col].name;
        highlight = hand;
      }

      return { label, highlight };
    }
  };
}
