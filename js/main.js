import { startCamera } from './camera.js';
import { createHandDetector } from './hands.js';
import { createOverlay } from './overlay.js';
import { setupSoundTest } from './sound-test.js';

const video = document.getElementById('video');
const canvas = document.getElementById('overlay');
const button = document.getElementById('start');
const status = document.getElementById('status');

setupSoundTest();

button.addEventListener('click', async () => {
  button.disabled = true;
  try {
    status.textContent = 'Pidiendo cámara…';
    await startCamera(video);

    status.textContent = 'Cargando detección de manos…';
    const detect = await createHandDetector();
    const draw = createOverlay(canvas, video);

    button.hidden = true;
    status.textContent = 'Enseña las manos a la cámara';

    function loop() {
      const hands = detect(video);
      if (hands) {
        draw(hands);
        status.textContent = hands.length
          ? 'Manos detectadas: ' + hands.length
          : 'Enseña las manos a la cámara';
      }
      requestAnimationFrame(loop);
    }
    loop();
  } catch (e) {
    status.textContent = 'Error: ' + e.message;
    button.disabled = false;
  }
});
