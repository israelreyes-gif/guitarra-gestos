let ctx = null;
let output = null;

// Crea (una sola vez) el motor de audio. En iOS hay que llamarlo desde un
// toque del usuario; si estaba suspendido, lo reactiva.
export function getAudio() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();
    // Limitador suave para que varias cuerdas a la vez no saturen
    output = ctx.createDynamicsCompressor();
    output.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function getOutput() {
  getAudio();
  return output;
}
