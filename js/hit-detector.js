import { createStrumDetector } from './strum-detector.js';

// Detecta un golpe: la mano cerrada en puño que baja rápido.
// Devuelve una función detect(mano, esPuño, ahoraEnMs) que da null o { speed }.
// Reutiliza el detector de rasgueo, pero solo mientras hay puño; al abrir la
// mano se empieza de cero para no contar el movimiento de abrir y cerrar.
export function createHitDetector() {
  let strum = createStrumDetector();

  return function detect(hand, isFist, now) {
    if (!hand || !isFist) {
      strum = createStrumDetector();
      return null;
    }
    const hit = strum(hand, now);
    return hit && hit.direction === 'down' ? { speed: hit.speed } : null;
  };
}
