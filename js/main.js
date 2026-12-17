import { startCamera } from './camera.js';

const video = document.getElementById('video');
const button = document.getElementById('start');
const status = document.getElementById('status');

button.addEventListener('click', async () => {
  button.disabled = true;
  status.textContent = 'Pidiendo cámara…';
  try {
    await startCamera(video);
    button.hidden = true;
    status.textContent = 'Cámara lista';
  } catch (e) {
    status.textContent = 'No se pudo abrir la cámara: ' + e.message;
    button.disabled = false;
  }
});
