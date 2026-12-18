import { startCamera } from './camera.js';
import { createHandDetector } from './hands.js';
import { createOverlay } from './overlay.js';
import { createStageLabel } from './stage-label.js';
import { createInstrumentSelector } from './instrument-selector.js';
import { INSTRUMENTS } from './instruments/registry.js';
import { createController } from './controllers/index.js';
import { getAudio } from './audio.js';
import { lockGestures } from './lock-gestures.js';

lockGestures();

const stage = document.getElementById('stage');
const video = document.getElementById('video');
const canvas = document.getElementById('overlay');
const button = document.getElementById('start');
const status = document.getElementById('status');

// Instrumento activo: su control se recrea cada vez que se elige otro
let controller = null;

createInstrumentSelector(INSTRUMENTS, stage, (instrument) => {
  if (controller) controller.unmount();
  controller = createController(instrument);
  controller.mount(document.body);
});

button.addEventListener('click', async () => {
  button.disabled = true;
  try {
    // Se activa el audio aquí, con el toque del usuario (necesario en iOS)
    getAudio();

    status.textContent = 'Pidiendo cámara…';
    await startCamera(video);

    status.textContent = 'Cargando detección de manos…';
    const detect = await createHandDetector();
    const draw = createOverlay(canvas, video);
    const showLabel = createStageLabel(stage);

    button.hidden = true;
    // Unos segundos se avisa de qué detección se usa; luego, la ayuda del instrumento
    const noticeUntil = performance.now() + 3000;
    status.textContent = 'Detección ' + detect.kind + ' lista';

    async function loop() {
      try {
        const hands = await detect(video);
        if (hands) {
          const { label, highlight } = controller.update(hands, performance.now());
          draw(hands, highlight);
          showLabel(label);
          if (performance.now() > noticeUntil) {
            status.textContent = hands.length ? controller.hint : 'Enseña las manos a la cámara';
          }
        }
      } catch (e) {
        console.error(e);
      }
      requestAnimationFrame(loop);
    }
    loop();
  } catch (e) {
    status.textContent = 'Error: ' + e.message;
    button.disabled = false;
  }
});
