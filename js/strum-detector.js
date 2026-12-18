const TH_HIGH = 1.1;        // pantallas por segundo para disparar un rasgueo
const TH_LOW = 0.45;        // por debajo de esto la mano "se rearma"
const MIN_GAP_MS = 120;     // tiempo mínimo entre dos rasgueos

// Si la cámara pierde la mano por un movimiento rápido (imagen borrosa):
const LOST_MIN_MS = 90;     // desde cuánto tiempo sin verla se considera "perdida"
const MAX_LOST_MS = 400;    // más que esto: se olvida y se empieza de cero
const LOST_MIN_DIST = 0.15; // recorrido mínimo (en alturas de pantalla) para contar
const AFTER_STRUM_MS = 400; // tras un rasgueo no se cuenta otro "perdido"

// Detecta rasgueos: movimientos rápidos de la mano arriba o abajo.
// Devuelve una función detect(mano, ahoraEnMs) que da null o
// { direction: 'down' | 'up', speed } (speed en pantallas por segundo).
export function createStrumDetector() {
  let smooth = null;
  let prevY = null; // última altura vista de la mano
  let prevT = 0;    // y cuándo se vio
  let armed = true;
  let lastTrigger = -Infinity;

  return function detect(hand, now) {
    // Sin mano: se conserva el último punto visto para comparar al volver
    if (!hand) return null;

    // Punto 9 = base del dedo corazón, más o menos el centro de la palma
    const y = hand[9].y;

    if (prevY !== null) {
      const away = now - prevT;

      if (away > MAX_LOST_MS) {
        smooth = null;
        prevY = null;
      } else if (away > LOST_MIN_MS) {
        // La mano ha desaparecido unos instantes y ha vuelto en otro sitio
        const dy = y - prevY;
        smooth = y;
        prevY = y;
        prevT = now;

        if (Math.abs(dy) >= LOST_MIN_DIST && now - lastTrigger > AFTER_STRUM_MS) {
          lastTrigger = now;
          armed = false;
          return {
            direction: dy > 0 ? 'down' : 'up',
            speed: Math.min(Math.abs(dy) / (away / 1000), 6)
          };
        }
        return null;
      }
    }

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
