import { cropRegion, toFrame } from './crop.js';

// Detector principal: MediaPipe Hands con el modelo LIGERO (modelComplexity 0).
// Con movimientos rápidos (imagen borrosa) pierde mucho menos las manos que el
// modelo estándar: en pruebas con movimiento simulado ve las dos manos en
// bastantes más fotogramas (ver README, apartado Detección).
const VERSION = '0.4.1675469240';
const BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@' + VERSION + '/';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (window.Hands) return resolve();
    const script = document.createElement('script');
    script.src = src;
    script.crossOrigin = 'anonymous';
    script.onload = resolve;
    script.onerror = () => reject(new Error('No se pudo cargar la detección ligera'));
    document.head.appendChild(script);
  });
}

export async function createLiteDetector() {
  await loadScript(BASE + 'hands.js');
  const hands = new window.Hands({ locateFile: (file) => BASE + file });
  hands.setOptions({
    maxNumHands: 2,
    modelComplexity: 0,
    // Igual de tolerante que antes (0,5 es lo normal) para no perder la mano
    minDetectionConfidence: 0.2,
    minTrackingConfidence: 0.2,
    selfieMode: false
  });

  let latest = [];
  hands.onResults((results) => {
    latest = results.multiHandLandmarks || [];
  });
  await hands.initialize();

  let lastTime = -1;
  const zone = document.createElement('canvas');
  const zoneCtx = zone.getContext('2d');

  // Devuelve null si no hay fotograma nuevo; si lo hay, una lista de manos
  // (cada mano son 21 puntos con x, y entre 0 y 1).
  return async function detect(video) {
    if (video.currentTime === lastTime) return null;
    lastTime = video.currentTime;
    const w = video.videoWidth;
    const h = video.videoHeight;
    if (!w || !h) return null;

    // En vídeo vertical solo se detecta en la zona cuadrada (ver crop.js)
    const region = cropRegion(w, h);
    if (!region) {
      await hands.send({ image: video });
      return latest;
    }
    if (zone.width !== region.size) {
      zone.width = region.size;
      zone.height = region.size;
    }
    zoneCtx.drawImage(video, region.x, region.y, region.size, region.size, 0, 0, region.size, region.size);
    await hands.send({ image: zone });
    return toFrame(latest, region, w, h);
  };
}
