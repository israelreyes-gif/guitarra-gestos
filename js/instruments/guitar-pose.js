import { splitHands } from '../zones.js';

const HOLD_MS = 300;   // tras perder una mano, la guitarra se queda así de tiempo
const FADE_MS = 600;   // y luego se desvanece en este tiempo
const SMOOTH = 0.35;   // suavizado de la posición (0 a 1; más = más pegada a la mano)
const MIN_DIST = 0.12; // tamaño mínimo: distancia entre manos (en anchos de imagen)
const DEFAULT_DIST = 0.35; // distancia entre manos si solo se ha visto una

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
// null si aún no se ha visto ninguna mano. `dist` es la distancia entre manos.
export function createGuitarPose() {
  let pose = null;
  let lastSeen = -Infinity;

  return function update(hands, w, h, now) {
    const { left, right } = splitHands(hands);
    const L = left ? center(left, w, h) : null;
    const R = right ? center(right, w, h) : null;

    // Con las dos manos: posición, tamaño e inclinación salen de ellas.
    // Con una sola: la guitarra se coloca a partir de ella y conserva el
    // tamaño y la inclinación de antes (o unos valores normales la primera vez).
    let target = null;
    if (L && R) {
      const dist = Math.hypot(L.x - R.x, L.y - R.y);
      // Si las manos están casi juntas (lejos de la cámara) el ángulo no es
      // fiable: se conserva el de antes y el tamaño nunca baja del mínimo.
      const angle = dist > MIN_DIST * w || !pose ? Math.atan2(L.y - R.y, L.x - R.x) : pose.angle;
      target = { x: R.x, y: R.y, angle, dist: Math.max(dist, MIN_DIST * w) };
    } else if (L || R) {
      const angle = pose ? pose.angle : 0;
      const dist = pose ? pose.dist : DEFAULT_DIST * w;
      target = R
        ? { x: R.x, y: R.y, angle, dist }
        : { x: L.x - Math.cos(angle) * dist, y: L.y - Math.sin(angle) * dist, angle, dist };
    }

    if (target) {
      pose = pose
        ? {
            x: pose.x + SMOOTH * (target.x - pose.x),
            y: pose.y + SMOOTH * (target.y - pose.y),
            angle: lerpAngle(pose.angle, target.angle, SMOOTH),
            dist: pose.dist + SMOOTH * (target.dist - pose.dist)
          }
        : target;
      lastSeen = now;
    }

    if (!pose) return null;
    const away = now - lastSeen;
    const alpha = away <= HOLD_MS ? 1 : Math.max(0, 1 - (away - HOLD_MS) / FADE_MS);
    return alpha > 0 ? { ...pose, alpha } : null;
  };
}
