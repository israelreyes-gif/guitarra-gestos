import {
  HandLandmarker,
  FilesetResolver
} from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';

import { cropRegion, toFrame } from './crop.js';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

function create(vision, delegate) {
  return HandLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: MODEL, delegate },
    runningMode: 'VIDEO',
    numHands: 2,
    // Más tolerante que lo normal (0.5) para no perder la mano cuando la
    // imagen sale borrosa. En pruebas con 0,2 no aparecieron manos falsas.
    minHandDetectionConfidence: 0.2,
    minHandPresenceConfidence: 0.2,
    minTrackingConfidence: 0.2
  });
}

// Detector de respaldo: el modelo estándar de MediaPipe Tasks.
export async function createTasksDetector() {
  const vision = await FilesetResolver.forVisionTasks(WASM);
  let landmarker;
  try {
    landmarker = await create(vision, 'GPU');
  } catch (e) {
    landmarker = await create(vision, 'CPU');
  }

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
    if (!region) return landmarker.detectForVideo(video, performance.now()).landmarks;
    if (zone.width !== region.size) {
      zone.width = region.size;
      zone.height = region.size;
    }
    zoneCtx.drawImage(video, region.x, region.y, region.size, region.size, 0, 0, region.size, region.size);

    const result = landmarker.detectForVideo(zone, performance.now());
    return toFrame(result.landmarks, region, w, h);
  };
}
