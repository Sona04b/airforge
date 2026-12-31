import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

export async function startHands(video, canvas, onHands) {
  const files = await FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm'
  );
  const landmarker = await HandLandmarker.createFromOptions(files, {
    baseOptions: {
      modelAssetPath: import.meta.env.BASE_URL + 'models/hand/hand_landmarker.task'
    },
    runningMode: 'VIDEO',
    numHands: 2
  });

  video.srcObject = await navigator.mediaDevices.getUserMedia({
    video: { width: 640, height: 480 }
  });
  await video.play();
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext('2d');
  let last = -1;

  function frame() {
    if (video.currentTime !== last) {
      last = video.currentTime;
      const { landmarks } = landmarker.detectForVideo(video, performance.now());
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#1ec8ff';
      for (const p of landmarks.flat()) {
        ctx.fillRect(p.x * canvas.width - 3, p.y * canvas.height - 3, 6, 6);
      }
      onHands(landmarks);
    }
    requestAnimationFrame(frame);
  }
  frame();
}

import { startHands } from './hands.js';

let onHands = () => {};

$('camera').onclick = async () => {
  $('camera').disabled = true;
  $('status').textContent = 'Starting camera...';
  try {
    await startHands($('video'), $('overlay'), (hands) => onHands(hands));
    $('status').textContent = 'Camera on';
  } catch (error) {
    console.error(error);
    $('status').textContent = 'Camera failed: ' + error.message;
    $('camera').disabled = false;
  }
};
