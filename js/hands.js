import {
  HandLandmarker,
  FilesetResolver
} from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

function create(vision, delegate) {
  return HandLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: MODEL, delegate },
    runningMode: 'VIDEO',
    numHands: 2,
    // Más tolerante que lo normal (0.5) para no perder la mano cuando la
    // imagen sale borrosa por un movimiento rápido
    minHandDetectionConfidence: 0.35,
    minHandPresenceConfidence: 0.35,
    minTrackingConfidence: 0.35
  });
}

export async function createHandDetector() {
  const vision = await FilesetResolver.forVisionTasks(WASM);
  let landmarker;
  try {
    landmarker = await create(vision, 'GPU');
  } catch (e) {
    landmarker = await create(vision, 'CPU');
  }

  let lastTime = -1;

  // Devuelve null si no hay fotograma nuevo; si lo hay, una lista de manos
  // (cada mano son 21 puntos con x, y entre 0 y 1).
  return function detect(video) {
    if (video.currentTime === lastTime) return null;
    lastTime = video.currentTime;
    const result = landmarker.detectForVideo(video, performance.now());
    return result.landmarks;
  };
}
