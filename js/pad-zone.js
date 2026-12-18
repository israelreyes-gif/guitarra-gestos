// Zona de una cuadrícula de `rows` filas por `cols` columnas que contiene el
// punto (x, y) de la pantalla (0 a 1). Devuelve { row, col }.
export function zoneAt(x, y, rows, cols) {
  const col = Math.min(cols - 1, Math.max(0, Math.floor(x * cols)));
  const row = Math.min(rows - 1, Math.max(0, Math.floor(y * rows)));
  return { row, col };
}
