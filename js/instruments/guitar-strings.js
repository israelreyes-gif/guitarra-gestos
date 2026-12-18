const STRINGS = 6;
const DECAY = 4.5;     // rapidez con la que se apaga la vibración
const STAGGER = 0.028; // segundos entre una cuerda y la siguiente

// Vibración visual de las 6 cuerdas (0 = la más grave).
export function createStringVibration() {
  const amp = new Float32Array(STRINGS);
  const start = new Float64Array(STRINGS).fill(Infinity); // en ms

  return {
    // Un rasgueo hace vibrar las cuerdas una tras otra.
    // sounding: lista de 6 booleanos (cuerdas que suenan en el acorde).
    strum(direction, speed, sounding, now) {
      const order = direction === 'down' ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2];
      const base = Math.min(1, 0.55 + 0.15 * speed) * (direction === 'down' ? 1 : 0.7);
      order.forEach((s, k) => {
        if (!sounding[s]) return;
        amp[s] = base;
        start[s] = now + k * STAGGER * 1000;
      });
    },

    // { a: amplitud 0 a 1, phase: fase de la onda } de una cuerda
    get(string, now) {
      const dt = (now - start[string]) / 1000;
      if (dt < 0) return { a: 0, phase: 0 };
      const a = amp[string] * Math.exp(-dt * DECAY);
      return a < 0.01 ? { a: 0, phase: 0 } : { a, phase: dt * Math.PI * 2 * 17 };
    }
  };
}
