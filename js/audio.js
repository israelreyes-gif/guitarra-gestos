let ctx = null;
let output = null;
let master = null;

// Crea (una sola vez) el motor de audio. En iOS hay que llamarlo desde un
// toque del usuario; si estaba suspendido, lo reactiva.
export function getAudio() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();
    // Limitador suave para que varias cuerdas a la vez no saturen
    const limiter = ctx.createDynamicsCompressor();
    limiter.connect(ctx.destination);
    master = limiter;

    // Caja de la guitarra: refuerza las resonancias del aire (~105 Hz) y de
    // la tapa (~215 Hz) y da un poco de cuerpo medio. Todo pasa por aquí.
    output = ctx.createGain();
    let node = output;
    for (const [freq, gain, q] of [[105, 4, 1.2], [215, 3, 1.4], [480, 1.5, 0.9]]) {
      const peak = ctx.createBiquadFilter();
      peak.type = 'peaking';
      peak.frequency.value = freq;
      peak.gain.value = gain;
      peak.Q.value = q;
      node.connect(peak);
      node = peak;
    }
    node.connect(limiter);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Salida directa (sin la caja de resonancia de la guitarra), para otros instrumentos
export function getMaster() {
  getAudio();
  return master;
}

export function getOutput() {
  getAudio();
  return output;
}
