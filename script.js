 
const video = document.getElementById("camera");
const canvas = document.getElementById("output");
const ctx = canvas.getContext("2d");

const statusText = document.getElementById("status");
const startButton = document.getElementById("startButton");

let audio;
let previousState = [true, true, true, true, true];
let camera;

const notes = [261.63, 293.66, 329.63, 349.23, 392];
const emojis = ["🎵", "💖", "🌟", "🎶", "✨"];

function playNote(frequency) {
  if (!audio) return;

  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(0.25, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001, audio.currentTime + 0.7
  );

  oscillator.connect(gain);
  gain.connect(audio.destination);

  oscillator.start();
  oscillator.stop(audio.currentTime + 0.7);
}

function showEmoji(emoji) {
  const element = document.createElement("div");

  element.className = "floating";
  element.textContent = emoji;
  element.style.left = Math.random() * 85 + "%";
  element.style.top = "65%";

  document.getElementById("emojiArea").appendChild(element);

  setTimeout(() => element.remove(), 2000);
}

function detectFingers(hand) {
  const tips = [8, 12, 16, 20];
  const joints = [6, 10, 14, 18];

  const raised = [];

  // Thumb
  raised.push(
    Math.abs(hand[4].x - hand[2].x) > 0.06
  );

  // Index, middle, ring and little finger
  for (let i = 0; i < 4; i++) {
    raised.push(
      hand[tips[i]].y < hand[joints[i]].y
    );
  }

  return raised;
}

const hands = new Hands({
  locateFile: file =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});

hands.onResults(results => {

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (
    results.multiHandLandmarks &&
    results.multiHandLandmarks.length > 0
  ) {

    const hand = results.multiHandLandmarks[0];

    drawConnectors(
      ctx,
      hand,
      HAND_CONNECTIONS,
      { color: "#00FFCC", lineWidth: 4 }
    );

    drawLandmarks(
      ctx,
      hand,
      { color: "#FF00FF", lineWidth: 2 }
    );

    const fingers = detectFingers(hand);

    fingers.forEach((isRaised, index) => {

      // Finger was raised and is now lowered
      if (previousState[index] && !isRaised) {

        playNote(notes[index]);
        showEmoji(emojis[index]);

      }

    });

    previousState = fingers;

    statusText.textContent =
      "HAND DETECTED! 🎹 Play your music!";

  } else {

    statusText.textContent =
      "Show your hand inside the camera!";

    previousState = [true, true, true, true, true];
  }
});

startButton.addEventListener("click", async () => {

  try {

    startButton.disabled = true;
    statusText.textContent = "Starting camera...";

    audio = new (
      window.AudioContext ||
      window.webkitAudioContext
    )();

    await audio.resume();

    camera = new Camera(video, {
      onFrame: async () => {
        await hands.send({ image: video });
      },
      width: 640,
      height: 480
    });

    await camera.start();

    startButton.textContent = "CAMERA STARTED";
    statusText.textContent = "Show your hand!";

  } catch (error) {

    console.error(error);

    statusText.textContent =
      "ERROR: " + error.message;

    startButton.disabled = false;
  }

});
