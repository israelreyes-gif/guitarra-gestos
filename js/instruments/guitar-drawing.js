// Dibujo de una guitarra española vista de frente. Todas las medidas están en
// centímetros, con el origen en la cola (x crece hacia la cabeza, y a lo
// ancho). Una guitarra de verdad mide unos 100 cm.

const BODY_END = 48;     // donde empieza el mástil
const BRIDGE = 20;       // puente
const NUT = 85;          // cejilla
const SCALE = 65;        // longitud de cuerda
const HOLE = { x: 31, r: 4.2 };
const HAND_X = 28;       // punto del dibujo que se pega a la mano derecha
const HAND_DIST = 49;    // cm entre la mano derecha y la izquierda al tocar

// Contorno del cuerpo: [x, medio ancho]
const OUTLINE = [
  [0, 0], [1.5, 7], [5, 14], [13, 18], [21, 16.3], [28, 12.2],
  [33, 12.8], [39, 14.3], [44, 11], [48, 3.5]
];

const BASS_COLOR = '#c9a96a';
const TREBLE_COLOR = '#efe9dc';
const WIDTHS = [0.34, 0.28, 0.23, 0.17, 0.14, 0.12];

// Curva suave (Catmull-Rom) que pasa por los puntos del contorno
function outlinePoints() {
  const pts = [];
  const P = OUTLINE;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)];
    const p1 = P[i];
    const p2 = P[i + 1];
    const p3 = P[Math.min(P.length - 1, i + 2)];
    for (let t = 0; t < 1; t += 0.1) {
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a, b, c, d) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      pts.push([f(p0[0], p1[0], p2[0], p3[0]), Math.max(0, f(p0[1], p1[1], p2[1], p3[1]))]);
    }
  }
  pts.push(P[P.length - 1]);
  return pts;
}

const BODY = outlinePoints();

function bodyPath(ctx) {
  ctx.beginPath();
  for (const [x, w] of BODY) ctx.lineTo(x, -w);
  for (let i = BODY.length - 1; i >= 0; i--) ctx.lineTo(BODY[i][0], BODY[i][1]);
  ctx.closePath();
}

// Posición de un traste (cm desde la cola)
function fretX(n) {
  return NUT - SCALE * (1 - Math.pow(2, -n / 12));
}

// Altura de la cuerda `i` (0 grave a 5 aguda) en la posición x
function stringY(i, x) {
  const t = (NUT - x) / (NUT - BRIDGE);
  const half = 2.15 + (2.9 - 2.15) * t;
  return ((i - 2.5) / 2.5) * half;
}

function drawBody(ctx, flash) {
  const wood = ctx.createLinearGradient(0, -18, 0, 18);
  wood.addColorStop(0, '#cf9650');
  wood.addColorStop(0.5, '#dfa860');
  wood.addColorStop(1, '#c58845');
  bodyPath(ctx);
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = '#6b3f17';
  ctx.stroke();

  // Boca con rosetón
  for (const [r, color] of [[HOLE.r + 1.6, '#3b2412'], [HOLE.r + 1.0, '#e8d5a8'], [HOLE.r + 0.4, '#3b2412']]) {
    ctx.beginPath();
    ctx.arc(HOLE.x, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(HOLE.x, 0, HOLE.r, 0, Math.PI * 2);
  ctx.fillStyle = '#140b06';
  ctx.fill();

  // Puente
  ctx.fillStyle = '#2a170b';
  ctx.fillRect(BRIDGE - 1.3, -7.5, 3.2, 15);
  ctx.fillStyle = '#e9e4d6';
  ctx.fillRect(BRIDGE + 0.5, -6.2, 0.35, 12.4);

  // Brillo del golpe
  if (flash > 0.01) {
    bodyPath(ctx);
    ctx.fillStyle = 'rgba(255,255,255,' + flash * 0.45 + ')';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(HAND_X - 3, 0, 4 + (1 - flash) * 16, 0, Math.PI * 2);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(255,240,210,' + flash * 0.8 + ')';
    ctx.stroke();
  }
}

function drawNeck(ctx) {
  // Mástil de madera
  ctx.beginPath();
  ctx.moveTo(BODY_END - 2, -2.9);
  ctx.lineTo(NUT, -2.5);
  ctx.lineTo(NUT, 2.5);
  ctx.lineTo(BODY_END - 2, 2.9);
  ctx.closePath();
  ctx.fillStyle = '#9a6330';
  ctx.fill();

  // Diapasón, hasta el traste 19
  const end = fretX(19);
  ctx.beginPath();
  ctx.moveTo(end, -3.1);
  ctx.lineTo(NUT, -2.45);
  ctx.lineTo(NUT, 2.45);
  ctx.lineTo(end, 3.1);
  ctx.closePath();
  ctx.fillStyle = '#2b1a10';
  ctx.fill();

  // Trastes y marcas
  ctx.strokeStyle = '#cfcab9';
  ctx.lineWidth = 0.22;
  for (let n = 1; n <= 19; n++) {
    const x = fretX(n);
    const half = 2.45 + (3.1 - 2.45) * ((NUT - x) / (NUT - end));
    ctx.beginPath();
    ctx.moveTo(x, -half);
    ctx.lineTo(x, half);
    ctx.stroke();
  }
  ctx.fillStyle = '#d9d2bd';
  for (const n of [3, 5, 7, 9, 15]) {
    ctx.beginPath();
    ctx.arc((fretX(n - 1) + fretX(n)) / 2, 0, 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const dy of [-0.9, 0.9]) {
    ctx.beginPath();
    ctx.arc((fretX(11) + fretX(12)) / 2, dy, 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cejilla
  ctx.fillStyle = '#efe9dc';
  ctx.fillRect(NUT - 0.3, -2.5, 0.6, 5);

  // Pala con las clavijas
  ctx.beginPath();
  ctx.moveTo(NUT, -2.5);
  ctx.lineTo(NUT + 2, -3.4);
  ctx.lineTo(NUT + 15, -3.6);
  ctx.quadraticCurveTo(NUT + 16.5, 0, NUT + 15, 3.6);
  ctx.lineTo(NUT + 2, 3.4);
  ctx.lineTo(NUT, 2.5);
  ctx.closePath();
  ctx.fillStyle = '#2b1a10';
  ctx.fill();
  ctx.fillStyle = '#c9c4b3';
  for (let k = 0; k < 3; k++) {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(NUT + 5 + k * 3.6, s * 4.4, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawStrings(ctx, strings, sounding, now) {
  const x0 = BRIDGE + 0.6;
  for (let i = 0; i < 6; i++) {
    const { a, phase } = strings.get(i, now);
    ctx.beginPath();
    for (let k = 0; k <= 28; k++) {
      const t = k / 28;
      const x = x0 + (NUT - x0) * t;
      const wave = a * 1.4 * Math.sin(Math.PI * t) * Math.sin(phase);
      ctx.lineTo(x, stringY(i, x) + wave);
    }
    ctx.lineWidth = WIDTHS[i] * (1 + a * 0.5);
    ctx.strokeStyle = i < 3 ? BASS_COLOR : TREBLE_COLOR;
    ctx.globalAlpha = sounding[i] ? 1 : 0.45;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Dibuja la guitarra en la posición `pose` ({x, y, angle, dist, alpha}).
// state: { strings, sounding, flash, now }
export function drawGuitar(ctx, pose, state) {
  const k = pose.dist / HAND_DIST;
  ctx.save();
  ctx.globalAlpha = pose.alpha;
  ctx.translate(pose.x, pose.y);
  ctx.rotate(pose.angle);
  ctx.scale(k, k);
  ctx.translate(-HAND_X, 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  drawNeck(ctx);
  drawBody(ctx, state.flash);
  drawStrings(ctx, state.strings, state.sounding, state.now);
  ctx.restore();
}
