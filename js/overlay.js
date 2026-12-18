const LINKS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17]
];

const COLOR = '#e8a33d';
const COLOR_HIGHLIGHT = '#4cd6a3';

export function createOverlay(canvas, video) {
  const ctx = canvas.getContext('2d');

  // `highlight` es la mano que se pinta en verde (la que elige el acorde).
  return function draw(hands, highlight = null) {
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.lineWidth = 3;
    ctx.fillStyle = '#ffffff';

    for (const hand of hands) {
      ctx.strokeStyle = hand === highlight ? COLOR_HIGHLIGHT : COLOR;
      for (const [a, b] of LINKS) {
        ctx.beginPath();
        ctx.moveTo(hand[a].x * w, hand[a].y * h);
        ctx.lineTo(hand[b].x * w, hand[b].y * h);
        ctx.stroke();
      }
      for (const p of hand) {
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
}
