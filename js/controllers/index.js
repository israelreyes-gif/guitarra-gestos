import { createChordsController } from './chords-controller.js';
import { createFingersController } from './fingers-controller.js';
import { createPadsController } from './pads-controller.js';

// Tipo de control (campo `control` del instrumento) -> fábrica del control.
// Para un tipo nuevo (por ejemplo 'pads' para la batería): crear su fichero
// en js/controllers/ y añadirlo aquí.
const BY_TYPE = {
  chords: createChordsController,
  fingers: createFingersController,
  pads: createPadsController
};

export function createController(instrument) {
  const make = BY_TYPE[instrument.control];
  if (!make) throw new Error('Tipo de control no soportado: ' + instrument.control);
  return make(instrument);
}
