// Detecta qué dedo "pulsa una tecla" en una mano: la punta baja en la imagen
// respecto a su nudillo. Sirve con la mano en horizontal (dedos hacia la
// cámara) y con la mano de cara a la cámara (al doblar el dedo la punta baja).
//
// Dedos 0..3: índice, corazón, anular, meñique. Dedo 4: pulgar.
// El pulgar es más corto, así que baja menos: umbrales más bajos. Además se
// mide respecto a la línea de los nudillos, para que inclinar la mano de lado
// (girarla en la imagen) no cuente como pulsación.
const FINGERS = [
  { tip: 8, mcp: 5, on: 0.2, off: 0.08, low: 0.05 },
  { tip: 12, mcp: 9, on: 0.2, off: 0.08, low: 0.05 },
  { tip: 16, mcp: 13, on: 0.2, off: 0.08, low: 0.05 },
  { tip: 20, mcp: 17, on: 0.2, off: 0.08, low: 0.05 },
  { tip: 4, mcp: 2, on: 0.15, off: 0.06, low: 0.04, thumb: true }
];
export const THUMB = 4;
const PALM_FINGERS = 4; // los cuatro dedos que se usan para descontar el movimiento común

const DRIFT = 0.05;    // lo rápido que se adapta la posición de reposo
const MIN_GAP = 80;    // ms mínimos entre dos pulsaciones del mismo dedo
const MIN_SIZE = 0.03; // palma mínima (evita dividir por casi cero)

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function makeFinger() {
  return { base: null, down: false, lowAdj: 0, lowT: 0, last: -1e9 };
}

// Pendiente de la línea de los nudillos (índice -> meñique): 0 = mano recta.
function knuckleSlope(hand) {
  const dx = hand[5].x - hand[17].x;
  const dy = hand[5].y - hand[17].y;
  if (Math.abs(dx) < 0.01) return 0;
  return Math.max(-1, Math.min(1, dy / dx));
}

// Cuánto baja la punta respecto al nudillo, en tamaños de palma.
function drop(hand, f, size, slope) {
  const dy = hand[f.tip].y - hand[f.mcp].y;
  if (!f.thumb) return dy / size;
  return (dy - slope * (hand[f.tip].x - hand[f.mcp].x)) / size;
}

// Un detector por mano. update(mano, ahora) devuelve las pulsaciones de este
// fotograma: [{ finger: 0..4, speed }] (speed = tamaños de palma por segundo).
export function createFingerPress() {
  let fingers = FINGERS.map(makeFinger);

  return {
    update(hand, now) {
      if (!hand) {
        fingers = FINGERS.map(makeFinger);
        return [];
      }

      const size = Math.max(MIN_SIZE, dist(hand[0], hand[9]));
      const slope = knuckleSlope(hand);
      const d = FINGERS.map((f) => drop(hand, f, size, slope));

      for (let i = 0; i < fingers.length; i++) {
        if (fingers[i].base === null) fingers[i].base = d[i];
      }

      const delta = d.map((v, i) => v - fingers[i].base);
      // Si bajan todos los dedos a la vez (la mano se mueve o se inclina), no
      // es una pulsación: se descuenta lo que se mueve el dedo más quieto.
      const common = Math.max(0, Math.min(...delta.slice(0, PALM_FINGERS)));

      const presses = [];
      fingers.forEach((f, i) => {
        const cfg = FINGERS[i];
        const adj = delta[i] - common;

        if (!f.down) {
          if (adj <= cfg.low) {
            f.lowAdj = adj;
            f.lowT = now;
          }
          if (adj < cfg.on * 0.6) f.base += DRIFT * (d[i] - f.base);
          if (adj > cfg.on && now - f.last > MIN_GAP) {
            f.down = true;
            f.last = now;
            const dt = Math.max(16, now - f.lowT) / 1000;
            presses.push({ finger: i, speed: (adj - f.lowAdj) / dt });
          }
        } else if (adj < cfg.off) {
          f.down = false;
        }
      });

      return presses;
    }
  };
}
