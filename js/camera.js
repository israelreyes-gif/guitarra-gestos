export async function startCamera(video) {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      facingMode: 'user',
      width: { ideal: 640 },
      height: { ideal: 480 },
      // Más imágenes por segundo = menos borrosidad en los rasgueos rápidos
      frameRate: { ideal: 60 }
    },
    audio: false
  });
  video.srcObject = stream;
  await video.play();
  return video;
}
