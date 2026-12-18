// Dice si la mano está "alta" (0) o "baja" (1) en la imagen.
// La raya está a `boundary` de la altura del fotograma (0 = arriba, 1 = abajo).
// Para cambiar de zona hay que pasarse `margin` de la raya, así no salta de
// un lado a otro cuando la mano está justo encima.
export function createHeightZone({ boundary = 0.55, margin = 0.04 } = {}) {
  let zone = 0;

  // Sin mano se mantiene la última zona.
  return function height(hand) {
    if (!hand) return zone;
    const y = hand[9].y; // centro de la palma
    if (zone === 0 && y > boundary + margin) zone = 1;
    else if (zone === 1 && y < boundary - margin) zone = 0;
    return zone;
  };
}
