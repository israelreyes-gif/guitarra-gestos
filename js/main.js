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
let scene = null; // dibujo del instrumento (si lo tiene)

createInstrumentSelector(INSTRUMENTS, stage, (instrument) => {
  if (controller) controller.unmount();
  controller = createController(instrument);
  scene = instrument.createScene ? instrument.createScene() : null;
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
    status.textContent = controller.hint;

    function loop() {
      const hands = detect(video);
      if (hands) {
        const now = performance.now();
        const { label, highlight, fx } = controller.update(hands, now);
        if (scene) {
          try {
            scene.update(hands, fx, label, video.videoWidth, video.videoHeight, now);
          } catch (e) {
            status.textContent = 'Error en la guitarra: ' + e.message;
            scene = null;
          }
        }
        draw(hands, highlight, scene, now);
        showLabel(label);
        status.textContent = hands.length ? controller.hint : 'Enseña las manos a la cámara';
      }
      requestAnimationFrame(loop);
    }
    loop();
  } catch (e) {
    status.textContent = 'Error: ' + e.message;
    button.disabled = false;
  }
});
