const TH_HIGH = 1.1;   // pantallas por segundo para disparar un rasgueo
const TH_LOW = 0.45;   // por debajo de esto la mano "se rearma"
const MIN_GAP_MS = 120; // tiempo mínimo entre dos rasgueos

// Detecta rasgueos: movimientos rápidos de la mano arriba o abajo.
// Devuelve una función detect(mano, ahoraEnMs) que da null o
// { direction: 'down' | 'up', speed } (speed en pantallas por segundo).
export function createStrumDetector() {
  let smooth = null;
  let prevY = null;
  let prevT = 0;
  let armed = true;
  let lastTrigger = -Infinity;

  return function detect(hand, now) {
    if (!hand) {
      smooth = null;
      prevY = null;
      return null;
    }

    // Punto 9 = base del dedo corazón, más o menos el centro de la palma
    const y = hand[9].y;
    smooth = smooth === null ? y : smooth + 0.6 * (y - smooth);

    if (prevY === null) {
      prevY = smooth;
      prevT = now;
      return null;
    }

    const dt = (now - prevT) / 1000;
    if (dt <= 0) return null;

    const v = (smooth - prevY) / dt; // positivo = hacia abajo
    prevY = smooth;
    prevT = now;

    const speed = Math.abs(v);
    if (speed < TH_LOW) {
      armed = true;
      return null;
    }

    if (armed && speed > TH_HIGH && now - lastTrigger > MIN_GAP_MS) {
      armed = false;
      lastTrigger = now;
      return { direction: v > 0 ? 'down' : 'up', speed };
    }
    return null;
  };
}
