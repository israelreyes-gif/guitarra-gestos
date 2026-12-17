// Botones de acorde de apoyo: tocar uno rasguea ese acorde, alternando
// hacia abajo y hacia arriba. Sirven para probar sin cámara.
// onTap(acorde, dirección). Devuelve el panel (con .remove()).
export function createChordButtons(root, chords, onTap) {
  const panel = document.createElement('div');
  panel.id = 'chords';

  const title = document.createElement('p');
  title.textContent = 'Acordes de apoyo: toca uno';
  panel.appendChild(title);

  const row = document.createElement('div');
  row.className = 'row';
  panel.appendChild(row);

  const info = document.createElement('p');
  info.textContent = 'Si no oyes nada, sube el volumen y quita el modo silencio';
  panel.appendChild(info);

  let down = true;
  for (const chord of chords) {
    const button = document.createElement('button');
    button.textContent = chord;
    button.addEventListener('click', () => {
      const direction = down ? 'down' : 'up';
      onTap(chord, direction);
      info.textContent = chord + (down ? ' ↓ hacia abajo' : ' ↑ hacia arriba');
      down = !down;
    });
    row.appendChild(button);
  }

  root.appendChild(panel);
  return panel;
}
