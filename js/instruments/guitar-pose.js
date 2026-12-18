import { splitHands } from '../zones.js';

const HOLD_MS = 300;   // tras perder una mano, la guitarra se queda así de tiempo
const FADE_MS = 600;   // y luego se desvanece en este tiempo
const SMOOTH = 0.35;   // suavizado de la posición (0 a 1; más = más pegada a la mano)
const MIN_DIST = 0.12; // distancia mínima entre manos (en anchos de imagen)

// Centro de la palma en píxeles
function center(hand, w, h) {
  let x = 0;
  let y = 0;
  for (const i of [0, 5, 9, 13, 17]) {
    x += hand[i].x;
    y += hand[i].y;
  }
  return { x: (x / 5) * w, y: (y / 5) * h };
}

function lerpAngle(a, b, t) {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

// Calcula dónde va la guitarra: el agujero queda en la mano derecha y el
// mástil apunta hacia la izquierda. Devuelve { x, y, angle, dist, alpha } o
// null si aún no se ha visto nunca. `dist` es la distancia entre manos.
export function createGuitarPose() {
  let pose = null;
  let lastSeen = -Infinity;

  return function update(hands, w, h, now) {
    const { left, right } = splitHands(hands);

    if (left && right) {
      const L = center(left, w, h);
      const R = center(right, w, h);
      const dist = Math.hypot(L.x - R.x, L.y - R.y);

      if (dist > MIN_DIST * w) {
        const angle = Math.atan2(L.y - R.y, L.x - R.x);
        pose = pose
          ? {
              x: pose.x + SMOOTH * (R.x - pose.x),
              y: pose.y + SMOOTH * (R.y - pose.y),
              angle: lerpAngle(pose.angle, angle, SMOOTH),
              dist: pose.dist + SMOOTH * (dist - pose.dist)
            }
          : { x: R.x, y: R.y, angle, dist };
        lastSeen = now;
      }
    }

    if (!pose) return null;
    const away = now - lastSeen;
    const alpha = away <= HOLD_MS ? 1 : Math.max(0, 1 - (away - HOLD_MS) / FADE_MS);
    return alpha > 0 ? { ...pose, alpha } : null;
  };
}
