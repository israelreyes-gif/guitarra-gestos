import { createStrumDetector } from './strum-detector.js';

// Separa los movimientos de la mano derecha según su forma:
// - mano abierta: rasgueo (arriba o abajo)
// - puño que baja rápido: golpe sobre la tapa
// Devuelve una función detect(mano, esPuño, ahoraEnMs) que da
// { strum } (rasgueo o null) y { hit } (golpe o null).
// Cada gesto usa su propio detector, que se reinicia al cambiar la forma de
// la mano para no contar el movimiento de abrir o cerrar.
export function createRightHand() {
  let strumDetector = createStrumDetector();
  let hitDetector = createStrumDetector();

  return function detect(hand, isFist, now) {
    if (!hand) return { strum: null, hit: null };

    if (isFist) {
      strumDetector = createStrumDetector();
      const hit = hitDetector(hand, now);
      return { strum: null, hit: hit && hit.direction === 'down' ? { speed: hit.speed } : null };
    }

    hitDetector = createStrumDetector();
    return { strum: strumDetector(hand, now), hit: null };
  };
}
