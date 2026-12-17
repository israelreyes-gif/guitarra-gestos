// Pares [punta, nudillo medio] de índice, corazón, anular y meñique.
// El pulgar no cuenta.
const FINGERS = [[8, 6], [12, 10], [16, 14], [20, 18]];

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// Cuenta los dedos levantados (0 a 4). Un dedo está levantado si su punta
// queda más lejos de la muñeca que su nudillo medio; así funciona aunque la
// mano esté girada.
export function countFingers(hand) {
  const wrist = hand[0];
  let count = 0;
  for (const [tip, pip] of FINGERS) {
    if (dist(wrist, hand[tip]) > dist(wrist, hand[pip]) * 1.1) count++;
  }
  return count;
}
