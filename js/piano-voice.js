// Una nota de piano generada por código (síntesis aditiva):
// - parciales algo desafinados hacia arriba (inarmonicidad de la cuerda)
// - los agudos se apagan antes que el fundamental
// - dos cuerdas casi iguales en el fundamental (un leve latido)
// - golpe de martillo: un soplo de ruido muy corto
// - más fuerza = más brillo
const noiseCache = new WeakMap();

function noiseBuffer(ctx) {
  let buffer = noiseCache.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseCache.set(ctx, buffer);
  }
  return buffer;
}

export function pianoNote(ctx, dest, freq, when, volume = 0.1) {
  const partials = freq < 400 ? 8 : freq < 900 ? 6 : 4;
  const sustain = Math.min(5, 4.5 * Math.pow(110 / freq, 0.35));
  const inharm = 0.0004;
  const hammer = 1 / 8; // el martillo golpea a 1/8 de la cuerda

  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = Math.min(9000, 1500 + volume * 24000);
  tone.connect(dest);

  const end = when + sustain;
  for (let n = 1; n <= partials; n++) {
    const f = n * freq * Math.sqrt(1 + inharm * n * n);
    if (f > 11000) break;
    const comb = Math.abs(Math.sin(Math.PI * n * hammer)) + 0.15;
    const level = (volume * comb) / Math.pow(n, 1.1);
    const life = sustain / (1 + 0.7 * (n - 1));
    const strings = n === 1 ? [0, 0.7] : [0];

    for (const detune of strings) {
      const osc = ctx.createOscillator();
      osc.frequency.value = f + detune;
      const amp = ctx.createGain();
      amp.gain.setValueAtTime(0.0001, when);
      amp.gain.linearRampToValueAtTime(level / strings.length, when + 0.004);
      amp.gain.exponentialRampToValueAtTime(0.0001, when + life);
      osc.connect(amp);
      amp.connect(tone);
      osc.start(when);
      osc.stop(Math.min(end, when + life) + 0.05);
    }
  }

  // Golpe del martillo
  const click = ctx.createBufferSource();
  click.buffer = noiseBuffer(ctx);
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = Math.min(4000, freq * 4);
  band.Q.value = 0.8;
  const clickAmp = ctx.createGain();
  clickAmp.gain.setValueAtTime(volume * 0.5, when);
  clickAmp.gain.exponentialRampToValueAtTime(0.0001, when + 0.03);
  click.connect(band);
  band.connect(clickAmp);
  clickAmp.connect(dest);
  click.start(when);
  click.stop(when + 0.05);
}
