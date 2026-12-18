// El detector de manos reduce la imagen a un cuadrado pequeño. Si el vídeo es
// alargado (vertical en el iPhone), las manos quedan diminutas dentro de ese
// cuadrado. Por eso se detecta solo en una zona cuadrada del fotograma, donde
// suelen estar las manos, y las manos salen un tercio más grandes.

const SIZE = 0.875;      // lado del cuadrado, respecto al lado corto del vídeo
const TOP_PORTRAIT = 0.2; // en vídeo vertical, el cuadrado empieza al 20 % de la altura

// Zona cuadrada { x, y, size } en píxeles del fotograma de w × h, o null si el
// vídeo es casi cuadrado u horizontal: ahí se detecta en el fotograma entero,
// porque recortar dejaría fuera los lados, donde estarán las manos.
export function cropRegion(w, h) {
  if (h <= 1.15 * w) return null;
  const size = Math.round(SIZE * Math.min(w, h));
  const x = Math.round((w - size) / 2);
  const y = h > w ? Math.min(Math.round(TOP_PORTRAIT * h), h - size) : Math.round((h - size) / 2);
  return { x, y, size };
}

// Pasa las manos detectadas en la zona (coordenadas 0 a 1 dentro del
// cuadrado) a coordenadas 0 a 1 del fotograma completo.
export function toFrame(hands, region, w, h) {
  return hands.map((hand) =>
    hand.map((p) => ({
      x: (region.x + p.x * region.size) / w,
      y: (region.y + p.y * region.size) / h,
      z: p.z
    }))
  );
}
