// Botones de acorde de apoyo: tocar uno rasguea ese acorde, alternando
// hacia abajo y hacia arriba. Sirven para probar sin cámara.
// groups: lista de grupos de acordes; names: nombre de cada grupo.
// onTap(acorde, dirección, grupo, posición en el grupo). Con { direction: false} no se habla de abajo/arriba
// (por ejemplo en la batería). Devuelve el panel (con .remove()).
export function createChordButtons(root, groups, names, onTap, { direction: showDirection = true } = {}) {
  const panel = document.createElement('div');
  panel.id = 'chords';

  const title = document.createElement('p');
  title.textContent = showDirection ? 'Acordes de apoyo: toca uno' : 'Botones de apoyo: toca uno';
  panel.appendChild(title);

  const info = document.createElement('p');
  info.textContent = 'Si no oyes nada, sube el volumen y quita el modo silencio';

  let down = true;
  groups.forEach((chords, g) => {
    if (groups.length > 1) {
      const name = document.createElement('p');
      name.className = 'group';
      name.textContent = names[g];
      panel.appendChild(name);
    }
    const row = document.createElement('div');
    row.className = 'row';
    panel.appendChild(row);

    chords.forEach((chord, position) => {
      const button = document.createElement('button');
      button.textContent = chord;
      button.addEventListener('click', () => {
        const direction = down ? 'down' : 'up';
        onTap(chord, direction, g, position);
        info.textContent = chord + (showDirection ? (down ? ' ↓ hacia abajo' : ' ↑ hacia arriba') : '');
        down = !down;
      });
      row.appendChild(button);
    });
  });

  panel.appendChild(info);
  root.appendChild(panel);
  return panel;
}
