// Detecta qué dedo "pulsa una tecla" en una mano: la punta baja en la imagen
// respecto a su nudillo. Sirve con la mano en horizontal (dedos hacia la
// cámara) y con la mano de cara a la cámara (al doblar el dedo la punta baja).
//
// Pares [punta, nudillo] de índice, corazón, anular y meñique.
const FINGERS = [[8, 5], [12, 9], [16, 13], [20, 17]];

const ON = 0.2;        // bajada (en tamaños de palma) para contar como pulsación
const OFF = 0.08;      // hay que subir hasta aquí para poder pulsar otra vez
const LOW = 0.05;      // por debajo de esto el dedo se considera en reposo
const DRIFT = 0.05;    // lo rápido que se adapta la posición de reposo
const MIN_GAP = 80;    // ms mínimos entre dos pulsaciones del mismo dedo
const MIN_SIZE = 0.03; // palma mínima (evita dividir por casi cero)

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function makeFinger() {
  return { base: null, down: false, lowAdj: 0, lowT: 0, last: -1e9 };
}

// Un detector por mano. update(mano, ahora) devuelve las pulsaciones de este
// fotograma: [{ finger: 0..3, speed }] (speed = tamaños de palma por segundo).
export function createFingerPress() {
  let fingers = FINGERS.map(makeFinger);

  return {
    update(hand, now) {
      if (!hand) {
        fingers = FINGERS.map(makeFinger);
        return [];
      }

      const size = Math.max(MIN_SIZE, dist(hand[0], hand[9]));
      const d = FINGERS.map(([tip, mcp]) => (hand[tip].y - hand[mcp].y) / size);

      for (let i = 0; i < fingers.length; i++) {
        if (fingers[i].base === null) fingers[i].base = d[i];
      }

      const delta = d.map((v, i) => v - fingers[i].base);
      // Si bajan todos los dedos a la vez (la mano se mueve o se inclina), no
      // es una pulsación: se descuenta lo que se mueve el dedo más quieto.
      const common = Math.max(0, Math.min(...delta));

      const presses = [];
      fingers.forEach((f, i) => {
        const adj = delta[i] - common;

        if (!f.down) {
          if (adj <= LOW) {
            f.lowAdj = adj;
            f.lowT = now;
          }
          if (adj < ON * 0.6) f.base += DRIFT * (d[i] - f.base);
          if (adj > ON && now - f.last > MIN_GAP) {
            f.down = true;
            f.last = now;
            const dt = Math.max(16, now - f.lowT) / 1000;
            presses.push({ finger: i, speed: (adj - f.lowAdj) / dt });
          }
        } else if (adj < OFF) {
          f.down = false;
        }
      });

      return presses;
    }
  };
}
