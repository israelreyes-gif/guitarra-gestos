// Cuadrícula de zonas sobre el vídeo, con el nombre de cada una. Se coloca
// justo sobre la imagen (el vídeo va "contain", con bandas negras si sobra).
// pads: filas de { name }. Devuelve { flash(fila, columna), layout(), remove() }.
export function createPadGrid(stage, video, pads) {
  const rows = pads.length;
  const cols = pads[0].length;

  const grid = document.createElement('div');
  grid.className = 'pad-grid';
  grid.style.gridTemplateRows = 'repeat(' + rows + ', 1fr)';
  grid.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
  const cells = [];
  pads.forEach((row, r) => {
    cells.push([]);
    row.forEach((pad) => {
      const cell = document.createElement('div');
      cell.className = 'pad';
      cell.textContent = pad.name;
      grid.appendChild(cell);
      cells[r].push(cell);
    });
  });
  stage.appendChild(grid);

  // Ajusta la cuadrícula al rectángulo que ocupa la imagen del vídeo
  function layout() {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const vw = video.videoWidth || 4;
    const vh = video.videoHeight || 3;
    const scale = Math.min(W / vw, H / vh);
    const w = vw * scale;
    const h = vh * scale;
    grid.style.width = w + 'px';
    grid.style.height = h + 'px';
    grid.style.left = (W - w) / 2 + 'px';
    grid.style.top = (H - h) / 2 + 'px';
  }
  layout();

  return {
    layout,
    flash(row, col) {
      const cell = cells[row][col];
      cell.classList.add('hit');
      setTimeout(() => cell.classList.remove('hit'), 140);
    },
    remove() {
      grid.remove();
    }
  };
}
