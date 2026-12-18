const FINGERS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
const PALM = [0, 1, 2, 5, 9, 13, 17];

// Recorta las manos reales del vídeo y las pinta encima de lo que haya
// dibujado ya (por ejemplo la guitarra), para que parezca que la sujetas.
// No usa otro modelo: el recorte se construye con los 21 puntos de cada mano
// (palma, dedos con grosor y antebrazo).
export function createHandCutout() {
  const mask = document.createElement('canvas');
  const mctx = mask.getContext('2d');

  return function cut(ctx, video, hands, w, h) {
    if (!hands.length) return;
    if (mask.width !== w || mask.height !== h) {
      mask.width = w;
      mask.height = h;
    }
    mctx.globalCompositeOperation = 'source-over';
    mctx.clearRect(0, 0, w, h);
    mctx.fillStyle = '#fff';
    mctx.strokeStyle = '#fff';
    mctx.lineCap = 'round';
    mctx.lineJoin = 'round';

    for (const hand of hands) {
      const p = hand.map((q) => ({ x: q.x * w, y: q.y * h }));
      const palm = Math.hypot(p[5].x - p[17].x, p[5].y - p[17].y);

      // Palma
      mctx.beginPath();
      PALM.forEach((i, k) => (k ? mctx.lineTo(p[i].x, p[i].y) : mctx.moveTo(p[i].x, p[i].y)));
      mctx.closePath();
      mctx.fill();
      mctx.lineWidth = palm * 0.22;
      mctx.stroke();

      // Dedos (el pulgar un poco más gordo)
      FINGERS.forEach((chain, f) => {
        mctx.lineWidth = palm * (f === 0 ? 0.34 : 0.3);
        mctx.beginPath();
        chain.forEach((i, k) => (k ? mctx.lineTo(p[i].x, p[i].y) : mctx.moveTo(p[i].x, p[i].y)));
        mctx.stroke();
      });

      // Antebrazo: desde la muñeca, alejándose de la mano
      const dx = p[0].x - p[9].x;
      const dy = p[0].y - p[9].y;
      const len = Math.hypot(dx, dy) || 1;
      mctx.lineWidth = palm * 0.95;
      mctx.beginPath();
      mctx.moveTo(p[0].x, p[0].y);
      mctx.lineTo(p[0].x + (dx / len) * palm * 2.2, p[0].y + (dy / len) * palm * 2.2);
      mctx.stroke();
    }

    // Se deja solo el vídeo que cae dentro del recorte
    mctx.globalCompositeOperation = 'source-in';
    mctx.drawImage(video, 0, 0, w, h);
    mctx.globalCompositeOperation = 'source-over';

    ctx.drawImage(mask, 0, 0);
  };
}
