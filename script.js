
const video = document.getElementById("camera");
const canvas = document.getElementById("output");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("status");
const startButton = document.getElementById("startButton");

let audio;
let previousState = [false, false, false, false, false];

const notes = [261.63, 293.66, 329.63, 349.23, 392.00];

const emojis = ["🎵", "💖", "🌟", "🎶", "✨"];

function playNote(frequency) {
  if (!audio) return;

  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(0.3, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001, audio.currentTime + 0.6
  );

  oscillator.connect(gain);
  gain.connect(audio.destination);

  oscillator.start();
  oscillator.stop(audio.currentTime + 0.6);
}

function showEmoji(emoji) {
  const element = document.createElement("div");
  element.className = "floating";
  element.textContent = emoji;

  element.style.left = Math.random() * 85 + "%";
  element.style.top = (40 + Math.random() * 40) + "%";

  document.getElementById("emojiArea").appendChild(element);

  setTimeout(() => element.remove(), 2000);
}

function detectFingers(landmarks) {
  const tips = [8, 12, 16, 20];
  const joints = [6, 10, 14, 18];

  const fingers = [];

  // Thumb
  fingers.push(
    Math.abs(landmarks[4].x - landmarks[2].x) > 0.06
  );

  // Four fingers
  for (let i = 0; i < 4; i++) {
    fingers.push(
      landmarks[tips[i]].y < landmarks[joints[i]].y
    );
  }

  return fingers;
}

const hands = new Hands({
  locateFile: (file) =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.6
});

hands.onResults(results => {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (results.multiHandLandmarks &&
      results.multiHandLandmarks.length > 0) {

    const landmarks = results.multiHandLandmarks[0];

    drawConnectors(ctx, landmarks, HAND_CONNECTIONS, {
      color: "#00ffcc",
      lineWidth: 4
    });

    drawLandmarks(ctx, landmarks, {
      color: "#ff00ff",
      lineWidth: 2,
      radius: 4
    });

    const fingers = detectFingers(landmarks);

    fingers.forEach((raised, index) => {
      // A transition from raised to lowered plays a note
      if (previousState[index] && !raised) {
        playNote(notes[index]);
        showEmoji(emojis[index]);
      }
    });

    previousState = fingers;

    statusText.textContent = "Hand detected! Play your piano 🎹";
  } else {
    statusText.textContent = "Show your hand to the camera";
    previousState = [false, false, false, false, false];
  }
});

let cameraStream;

startButton.addEventListener("click", async () => {
  try {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    await audio.resume();

    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false
    });

    video.srcObject = cameraStream;
    await video.play();

    const camera = new Camera(video, {
      onFrame: async () => {
        await hands.send({ image: video });
      },
      width: 640,
      height: 480
    });

    camera.start();

    startButton.textContent = "CAMERA STARTED";
    statusText.textContent = "Show your hand!";
  } catch (error) {
    statusText.textContent =
      "Camera error: " + error.message;
  }
});
