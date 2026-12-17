// Texto grande sobre el vídeo (por ejemplo, el acorde activo).
export function createStageLabel(stage) {
  const label = document.createElement('div');
  label.id = 'stage-label';
  stage.appendChild(label);

  return function show(text) {
    label.textContent = text || '–';
  };
}
