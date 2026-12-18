const TH_HIT = 1.0;       // pantallas por segundo hacia abajo para empezar un golpe
const TH_STOP = 0.3;      // el golpe cae cuando la mano frena o rebota
const MAX_SWING_MS = 260; // si sigue bajando más que esto, golpea igualmente
const MIN_GAP_MS = 110;   // tiempo mínimo entre dos golpes de la misma mano
const LOST_MS = 100;      // mano perdida (imagen borrosa) a mitad de golpe
const FORGET_MS = 400;    // más que esto sin verla: se olvida el golpe
const MIN_DROP = 0.1;     // bajada mínima (alturas de pantalla) para contar un golpe perdido
const BACK_DROP = 0.15;   // bajada mínima para contar un golpe si la mano reaparece más abajo
const AFTER_LOST_MS = 300; // tras un golpe con la mano perdida no se cuenta otro enseguida

// Detecta golpes de baqueta con una mano: baja rápido y frena. El golpe se
// da donde la mano frena, que es donde estaría el parche.
// Devuelve update(mano, ahoraEnMs) que da null o { x, y, speed }:
// x e y de la mano en pantalla (0 a 1; x ya en espejo) y speed en pantallas
// por segundo.
export function createHitDetector() {
  let smooth = null;
  let prevY = null;
  let rawY = null; // última altura sin suavizar
  let prevT = 0;
  let swing = null; // { startY, startT, peak } mientras la mano baja
  let last = null;  // última posición vista { x, y, t }
  let lastHit = -Infinity;

  function fire(x, y, peak, now) {
    swing = null;
    lastHit = now;
    return { x, y, speed: Math.min(peak, 6) };
  }

  return function update(hand, now) {
    if (!hand) {
      // Se perdió la mano a mitad de golpe: si había bajado bastante, cuenta
      if (swing && last && now - last.t > LOST_MS) {
        const drop = last.y - swing.startY;
        const hit = drop >= MIN_DROP && now - lastHit > MIN_GAP_MS
          ? fire(last.x, last.y, Math.max(swing.peak, drop / ((last.t - swing.startT || 50) / 1000)), now)
          : null;
        swing = null;
        return hit;
      }
      if (last && now - last.t > FORGET_MS) {
        smooth = null;
        prevY = null;
        rawY = null;
        swing = null;
      }
      return null;
    }

    // Punto 9 = base del dedo corazón, centro de la palma
    const x = 1 - hand[9].x;
    const y = hand[9].y;

    // La mano desapareció unos instantes (imagen borrosa) y vuelve más abajo
    if (prevY !== null && now - prevT > LOST_MS) {
      const away = now - prevT;
      const dy = y - prevY;
      last = { x, y, t: now };
      smooth = y;
      prevY = y;
      rawY = y;
      prevT = now;
      swing = null;
      if (away <= FORGET_MS && dy >= BACK_DROP && now - lastHit > AFTER_LOST_MS) {
        return fire(x, y, dy / (away / 1000), now);
      }
      return null;
    }
    last = { x, y, t: now };

    smooth = smooth === null ? y : smooth + 0.6 * (y - smooth);
    if (prevY === null) {
      prevY = smooth;
      rawY = y;
      prevT = now;
      return null;
    }

    const dt = (now - prevT) / 1000;
    if (dt <= 0) return null;
    const v = (smooth - prevY) / dt; // positivo = hacia abajo
    const vRaw = (y - rawY) / dt;    // lo mismo sin suavizar: frena antes
    const startY = prevY;
    prevY = smooth;
    rawY = y;
    prevT = now;

    if (!swing) {
      if (v > TH_HIT && now - lastHit > MIN_GAP_MS) {
        swing = { startY, startT: now - dt * 1000, peak: v, maxY: y };
      }
      return null;
    }

    swing.peak = Math.max(swing.peak, v);
    swing.maxY = Math.max(swing.maxY, y);
    if (v < TH_STOP || vRaw < TH_STOP || now - swing.startT > MAX_SWING_MS) {
      return fire(x, swing.maxY, swing.peak, now);
    }
    return null;
  };
}
