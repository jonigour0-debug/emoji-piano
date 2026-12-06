 
const video = document.getElementById("camera");
const canvas = document.getElementById("output");
const ctx = canvas.getContext("2d");

const statusText = document.getElementById("status");
const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const handCount = document.getElementById("handCount");

let audio = null;
let stream = null;
let running = false;
let busy = false;

let previousByHand = {};

const notes = [261.63, 293.66, 329.63, 349.23, 392.00];
const emojis = ["🎵", "💖", "🌟", "🎶", "✨"];

const handColors = [
  "#00ffcc",
  "#ff4dff",
  "#ffff00",
  "#ff8844",
  "#55aaff",
  "#aaff55",
  "#ff6688"
];

// Create the hand detection model
if (typeof Hands === "undefined") {
  statusText.textContent =
    "MediaPipe failed to load. Check your internet connection.";
  throw new Error("MediaPipe Hands library not found");
}

const hands = new Hands({
  locateFile: file =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 7,
  modelComplexity: 1,
  minDetectionConfidence: 0.65,
  minTrackingConfidence: 0.65
});

// Play piano note
function playNote(frequency) {
  if (!audio) return;

  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(0.22, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audio.currentTime + 0.65
  );

  oscillator.connect(gain);
  gain.connect(audio.destination);

  oscillator.start();
  oscillator.stop(audio.currentTime + 0.65);
}

// Different octave for each hand
function playHandNote(frequency, handIndex) {
  const octaveMultiplier = Math.pow(2, handIndex % 3);
  playNote(frequency * octaveMultiplier);
}

// Floating emoji
function showEmoji(emoji, handIndex) {
  const element = document.createElement("div");

  element.className = "floating";
  element.textContent = emoji;

  element.style.left = (10 + Math.random() * 80) + "%";
  element.style.top = (45 + Math.random() * 35) + "%";

  element.style.filter =
    `drop-shadow(0 0 10px ${handColors[handIndex % 7]})`;

  document.getElementById("emojiArea").appendChild(element);

  setTimeout(() => element.remove(), 2000);
}

// Detect five fingers
function detectFingers(hand) {

  const tips = [8, 12, 16, 20];
  const joints = [6, 10, 14, 18];

  const result = [];

  // Thumb: compare its distance from wrist
  const wrist = hand[0];
  const thumbTip = hand[4];
  const thumbJoint = hand[3];

  const tipDistance = Math.hypot(
    thumbTip.x - wrist.x,
    thumbTip.y - wrist.y
  );

  const jointDistance = Math.hypot(
    thumbJoint.x - wrist.x,
    thumbJoint.y - wrist.y
  );

  result.push(tipDistance > jointDistance + 0.015);

  // Index, middle, ring and little fingers
  for (let i = 0; i < 4; i++) {
    result.push(
      hand[tips[i]].y < hand[joints[i]].y
    );
  }

  return result;
}

// Draw finger tracking
function drawHand(hand, handIndex) {

  const connections = [
    [0,1],[1,2],[2,3],[3,4],
    [0,5],[5,6],[6,7],[7,8],
    [5,9],[9,10],[10,11],[11,12],
    [9,13],[13,14],[14,15],[15,16],
    [13,17],[17,18],[18,19],[19,20],
    [0,17]
  ];

  const color = handColors[handIndex % 7];

  ctx.strokeStyle = color;
  ctx.lineWidth = 3;

  connections.forEach(([a, b]) => {
    ctx.beginPath();

    ctx.moveTo(
      hand[a].x * canvas.width,
      hand[a].y * canvas.height
    );

    ctx.lineTo(
      hand[b].x * canvas.width,
      hand[b].y * canvas.height
    );

    ctx.stroke();
  });

  hand.forEach(point => {
    ctx.beginPath();

    ctx.arc(
      point.x * canvas.width,
      point.y * canvas.height,
      5,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = color;
    ctx.fill();
  });
}

// Process every detected hand
hands.onResults(results => {

  if (!running) return;

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const detectedHands = results.multiHandLandmarks || [];

  handCount.textContent = detectedHands.length;

  if (detectedHands.length === 0) {
    previousByHand = {};
    statusText.textContent = "Show your hands to the camera! 👋";
    return;
  }

  detectedHands.forEach((hand, handIndex) => {

    drawHand(hand, handIndex);

    const fingers = detectFingers(hand);

    // First detection: save position without playing a note
    if (!previousByHand[handIndex]) {
      previousByHand[handIndex] = [...fingers];
      return;
    }

    // Check every finger
    fingers.forEach((isRaised, fingerIndex) => {

      const wasRaised =
        previousByHand[handIndex][fingerIndex];

      // Raised finger becomes lowered
      if (wasRaised && !isRaised) {

        playHandNote(notes[fingerIndex], handIndex);

        showEmoji(
          emojis[fingerIndex],
          handIndex
        );
      }

    });

    previousByHand[handIndex] = [...fingers];

  });

  statusText.textContent =
    `${detectedHands.length} HAND(S) DETECTED 🎹`;
});

// Camera processing loop
async function processVideo() {

  if (!running) return;

  if (!busy && video.readyState >= 2) {

    busy = true;

    try {
      await hands.send({ image: video });
    } catch (error) {
      console.error("Tracking error:", error);

      statusText.textContent =
        "Tracking error: " + error.message;

      stopCamera();
      return;
    } finally {
      busy = false;
    }
  }

  if (running) {
    requestAnimationFrame(processVideo);
  }
}

// Start camera
async function startCamera() {

  try {

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("Camera needs HTTPS or localhost.");
    }

    startButton.disabled = true;
    statusText.textContent = "Loading camera and hand model...";

    audio = new (
      window.AudioContext ||
      window.webkitAudioContext
    )();

    await audio.resume();

    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: "user"
      },
      audio: false
    });

    video.srcObject = stream;

    await new Promise((resolve, reject) => {
      video.onloadedmetadata = resolve;
      video.onerror = reject;
    });

    await video.play();

    running = true;
    previousByHand = {};

    startButton.disabled = true;
    stopButton.disabled = false;

    statusText.textContent = "Show your hands! 👋";

    requestAnimationFrame(processVideo);

  } catch (error) {

    console.error(error);

    statusText.textContent =
      "Camera error: " + error.message;

    startButton.disabled = false;
  }
}

// Stop camera
function stopCamera() {

  running = false;

  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    stream = null;
  }

  video.srcObject = null;

  if (audio) {
    audio.close();
    audio = null;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  previousByHand = {};
  handCount.textContent = "0";

  startButton.disabled = false;
  stopButton.disabled = true;

  statusText.textContent = "Camera stopped.";
}

// Buttons
startButton.addEventListener("click", startCamera);
stopButton.addEventListener("click", stopCamera);
