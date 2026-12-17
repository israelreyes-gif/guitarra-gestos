import { startCamera } from './camera.js';
import { createHandDetector } from './hands.js';
import { createOverlay } from './overlay.js';
import { setupSoundTest } from './sound-test.js';
import { splitHands } from './zones.js';
import { createChordPicker } from './chord-picker.js';
import { createChordDisplay } from './chord-display.js';
import { getAudio } from './audio.js';
import { chordFrequencies } from './chords.js';
import { strumChord } from './strum.js';

const stage = document.getElementById('stage');
const video = document.getElementById('video');
const canvas = document.getElementById('overlay');
const button = document.getElementById('start');
const status = document.getElementById('status');

setupSoundTest();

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
    const pick = createChordPicker();
    const showChord = createChordDisplay(stage);

    button.hidden = true;
    status.textContent = 'Mano izquierda a la izquierda de la pantalla';

    function loop() {
      const hands = detect(video);
      if (hands) {
        const { left } = splitHands(hands);
        draw(hands, left);

        const { chord, changed } = pick(left);
        showChord(chord);
        // Prueba del paso 4: suena el acorde cada vez que cambia
        if (changed && chord) {
          strumChord(getAudio(), chordFrequencies(chord), { direction: 'down' });
        }

        status.textContent = left
          ? '1 dedo Am · 2 dedos G · 3 dedos F · 4 dedos E'
          : 'Mano izquierda a la izquierda de la pantalla';
      }
      requestAnimationFrame(loop);
    }
    loop();
  } catch (e) {
    status.textContent = 'Error: ' + e.message;
    button.disabled = false;
  }
});
