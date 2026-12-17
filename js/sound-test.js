import { getAudio } from './audio.js';
import { CHORDS, chordFrequencies } from './chords.js';
import { strumChord } from './strum.js';

// Panel de prueba: un botón por acorde. Cada toque rasguea y alterna
// entre hacia abajo y hacia arriba.
export function setupSoundTest() {
  const panel = document.createElement('div');
  panel.id = 'chords';

  const title = document.createElement('p');
  title.textContent = 'Prueba de sonido: toca un acorde';
  panel.appendChild(title);

  const row = document.createElement('div');
  row.className = 'row';
  panel.appendChild(row);

  const info = document.createElement('p');
  info.textContent = 'Si no oyes nada, sube el volumen y quita el modo silencio';
  panel.appendChild(info);

  let down = true;

  for (const name of Object.keys(CHORDS)) {
    const button = document.createElement('button');
    button.textContent = name;
    button.addEventListener('click', () => {
      const ctx = getAudio();
      const direction = down ? 'down' : 'up';
      strumChord(ctx, chordFrequencies(name), { direction });
      info.textContent = name + (down ? ' ↓ hacia abajo' : ' ↑ hacia arriba');
      down = !down;
    });
    row.appendChild(button);
  }

  document.body.appendChild(panel);
}
