// Detecta qué dedo "pulsa una tecla" en una mano: la punta baja en la imagen
// respecto a su nudillo. Pensado para tocar con las manos extendidas hacia la
// cámara, palmas hacia abajo; también sirve con la mano de cara a la cámara.
//
// Dedos 0..3: índice, corazón, anular, meñique. Dedo 4: pulgar.
// Todo se mide en "anchos de nudillos" (índice a meñique): la palma se ve muy
// acortada cuando apunta a la cámara, pero el ancho no.
// El pulgar es más corto, así que baja menos: umbrales más bajos. Además se
// mide respecto a la línea de los nudillos, para que girar la mano en la imagen
// no cuente como pulsación.
const FINGERS = [
  { tip: 8, mcp: 5, on: 0.15, off: 0.06, low: 0.04 },
  { tip: 12, mcp: 9, on: 0.15, off: 0.06, low: 0.04 },
  { tip: 16, mcp: 13, on: 0.15, off: 0.06, low: 0.04 },
  { tip: 20, mcp: 17, on: 0.15, off: 0.06, low: 0.04 },
  { tip: 4, mcp: 2, on: 0.12, off: 0.05, low: 0.03, thumb: true }
];
export const THUMB = 4;

const DRIFT = 0.05;       // lo rápido que se adapta la posición de reposo
const MIN_GAP = 80;       // ms mínimos entre dos pulsaciones del mismo dedo
const MIN_SIZE = 0.03;    // ancho de nudillos mínimo (evita dividir por casi cero)
const CONFIRM = 2;        // fotogramas seguidos con el dedo bajado para contar
const NOISE_K = 2;        // el umbral sube a K veces el temblor medido del dedo
const NOISE_RATE = 0.04;  // lo rápido que se actualiza el temblor medido
const NOISE_CAP = 0.2;    // un salto mayor no cuenta como temblor
const MOVE_RATE = 0.15;   // suavizado de la velocidad de la mano
const MOVE_LIMIT = 2.5;   // anchos de nudillos por segundo: por encima, mano en movimiento
const MOVE_FACTOR = 1.6;  // con la mano en movimiento el umbral se multiplica por esto
const SETTLE = 300;       // ms sin pulsaciones cuando la mano aparece o el seguimiento da un salto
const SIZE_JUMP = 0.25;   // cambio del ancho de nudillos entre fotogramas que delata un fallo de seguimiento
const POS_JUMP = 1.2;     // salto de la palma entre fotogramas (en anchos de nudillos) que delata un fallo
const MAX_GAP = 150;      // ms entre fotogramas a partir de los cuales la mano cuenta como nueva

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function makeFinger() {
  return { base: null, down: false, lowAdj: 0, lowT: 0, last: -1e9, seen: 0, prev: null, noise: 0.03 };
}

// Pendiente de la línea de los nudillos (índice -> meñique): 0 = mano recta.
function knuckleSlope(hand) {
  const dx = hand[5].x - hand[17].x;
  const dy = hand[5].y - hand[17].y;
  if (Math.abs(dx) < 0.01) return 0;
  return Math.max(-1, Math.min(1, dy / dx));
}

// Cuánto baja la punta respecto al nudillo, en anchos de nudillos.
function drop(hand, f, size, slope) {
  const dy = hand[f.tip].y - hand[f.mcp].y;
  if (!f.thumb) return dy / size;
  return (dy - slope * (hand[f.tip].x - hand[f.mcp].x)) / size;
}

// Un detector por mano. update(mano, ahora) devuelve las pulsaciones de este
// fotograma: [{ finger: 0..4, speed }] (speed = anchos de nudillos por segundo).
export function createFingerPress() {
  let fingers = FINGERS.map(makeFinger);
  let prevHand = null;
  let prevT = 0;
  let move = 0;
  let quietUntil = 0;

  // Reinicia la posición de reposo de los dedos y no deja contar pulsaciones
  // durante un momento: el seguimiento acaba de fallar o de encontrar la mano.
  function settle(now) {
    const noise = fingers.map((f) => f.noise);
    fingers = FINGERS.map(makeFinger);
    fingers.forEach((f, i) => { f.noise = noise[i]; });
    move = 0;
    quietUntil = now + SETTLE;
  }

  return {
    update(hand, now) {
      if (!hand) {
        fingers = FINGERS.map(makeFinger);
        prevHand = null;
        move = 0;
        return [];
      }

      const size = Math.max(MIN_SIZE, dist(hand[5], hand[17]));

      // Mano recién encontrada, o salto raro del seguimiento (la mano "se
      // encoge" o se teletransporta): los dedos medidos no son de fiar.
      if (!prevHand || now - prevT > MAX_GAP) {
        settle(now);
      } else {
        const prevSize = Math.max(MIN_SIZE, dist(prevHand[5], prevHand[17]));
        const sizeJump = Math.abs(size - prevSize) / prevSize;
        const posJump = dist(hand[9], prevHand[9]) / Math.max(size, prevSize);
        if (sizeJump > SIZE_JUMP || posJump > POS_JUMP) settle(now);
      }
      const slope = knuckleSlope(hand);

      // Velocidad de la mano (se mueve o se gira): con la mano en movimiento
      // es más fácil que un dedo parezca bajar sin querer.
      if (prevHand) {
        const dt = Math.max(16, now - prevT) / 1000;
        const widthChange = Math.abs(size - dist(prevHand[5], prevHand[17]));
        const speed = (dist(hand[9], prevHand[9]) + widthChange) / size / dt;
        move += MOVE_RATE * (speed - move);
      }
      prevHand = hand;
      prevT = now;
      const factor = move > MOVE_LIMIT ? MOVE_FACTOR : 1;

      const d = FINGERS.map((f) => drop(hand, f, size, slope));
      fingers.forEach((f, i) => {
        if (f.base === null) f.base = d[i];
      });

      const delta = d.map((v, i) => v - fingers[i].base);
      // Si bajan varios dedos a la vez (la mano se mueve o se inclina), no es
      // una pulsación: se descuenta lo que se mueve el segundo dedo más quieto
      // (así valen hasta tres dedos pulsando a la vez).
      const common = Math.max(0, [...delta].sort((a, b) => a - b)[1]);

      const presses = [];
      const quiet = now < quietUntil;
      fingers.forEach((f, i) => {
        const cfg = FINGERS[i];
        const adj = delta[i] - common;

        // Temblor propio del dedo: salto medio entre fotogramas cuando está quieto
        if (f.prev !== null && !f.down && adj < cfg.on * 0.6) {
          const jump = Math.min(NOISE_CAP, Math.abs(d[i] - f.prev));
          f.noise += NOISE_RATE * (jump / 1.128 - f.noise);
        }
        f.prev = d[i];
        const on = Math.max(cfg.on, NOISE_K * f.noise) * factor;

        if (!f.down) {
          if (adj <= cfg.low) {
            f.lowAdj = adj;
            f.lowT = now;
          }
          if (adj < cfg.on * 0.6) f.base += DRIFT * (d[i] - f.base);
          if (adj > on && now - f.last > MIN_GAP && !quiet) {
            f.seen++;
            if (f.seen >= CONFIRM) {
              f.down = true;
              f.last = now;
              f.seen = 0;
              const dt = Math.max(16, now - f.lowT) / 1000;
              presses.push({ finger: i, speed: (adj - f.lowAdj) / dt });
            }
          } else {
            f.seen = 0;
          }
        } else if (adj < cfg.off) {
          f.down = false;
        }
      });

      return presses;
    }
  };
}
