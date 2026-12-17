// Muestra el acorde activo en grande sobre el vídeo.
export function createChordDisplay(stage) {
  const label = document.createElement('div');
  label.id = 'chord-label';
  stage.appendChild(label);

  return function show(chord) {
    label.textContent = chord || '–';
  };
}
