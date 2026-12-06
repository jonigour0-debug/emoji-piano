 
const video = document.getElementById("camera");
const canvas = document.getElementById("output");
const ctx = canvas.getContext("2d");

const statusText = document.getElementById("status");
const startButton = document.getElementById("startButton");

let audio;
let stream;
let processing = false;
let previous = [false, false, false, false, false];

const notes = [261.63, 293.66, 329.63, 349.23, 392];
const emojis = ["🎵", "💖", "🌟", "🎶", "✨"];

function playNote(freq) {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = freq;

  gain.gain.setValueAtTime(0.25, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001, audio.currentTime + 0.6
  );

  oscillator.connect(gain);
  gain.connect(audio.destination);

  oscillator.start();
  oscillator.stop(audio.currentTime + 0.6);
}

function showEmoji(emoji) {
  const el = document.createElement("div");
  el.className = "floating";
  el.textContent = emoji;
  el.style.left = Math.random() * 85 + "%";
  el.style.top = "65%";

  document.getElementById("emojiArea").appendChild(el);
  setTimeout(() => el.remove(), 2000);
}

function detectFingers(hand) {
  const tips = [8, 12, 16, 20];
  const joints = [6, 10, 14, 18];

  const result = [];

  // Thumb
  result.push(
    Math.abs(hand[4].x - hand[2].x) > 0.06
  );

  // Other four fingers
  for (let i = 0; i < 4; i++) {
    result.push(
      hand[tips[i]].y < hand[joints[i]].y
    );
  }

  return result;
}

function drawHand(hand) {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw finger landmark points
  hand.forEach(point => {
    ctx.beginPath();
    ctx.arc(
      point.x * canvas.width,
      point.y * canvas.height,
      6, 0, Math.PI * 2
    );
    ctx.fillStyle = "#ff00ff";
    ctx.fill();
  });

  // Draw connections between finger points
  const connections = [
    [0,1],[1,2],[2,3],[3,4],
    [0,5],[5,6],[6,7],[7,8],
    [5,9],[9,10],[10,11],[11,12],
    [9,13],[13,14],[14,15],[15,16],
    [13,17],[17,18],[18,19],[19,20],
    [0,17]
  ];

  ctx.strokeStyle = "#00ffcc";
  ctx.lineWidth = 4;

  connections.forEach(([a,b]) => {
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

  if (
    results.multiHandLandmarks &&
    results.multiHandLandmarks.length > 0
  ) {
    const hand = results.multiHandLandmarks[0];

    drawHand(hand);

    const fingers = detectFingers(hand);

    fingers.forEach((raised, i) => {
      if (previous[i] && !raised) {
        playNote(notes[i]);
        showEmoji(emojis[i]);
      }
    });

    previous = fingers;

    statusText.textContent = "Hand detected! 🎹";

  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    statusText.textContent = "Show your hand to camera";
    previous = [false, false, false, false, false];
  }
});

async function processVideo() {
  if (!processing) return;

  try {
    if (video.readyState >= 2) {
      await hands.send({ image: video });
    }
  } catch (error) {
    console.error(error);
    statusText.textContent = "Tracking error: " + error.message;
    processing = false;
    return;
  }

  if (processing) {
    requestAnimationFrame(processVideo);
  }
}

startButton.addEventListener("click", async () => {
  try {
    startButton.disabled = true;
    statusText.textContent = "Loading hand detection...";

    audio = new (
      window.AudioContext || window.webkitAudioContext
    )();

    await audio.resume();

    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: 640,
        height: 480
      },
      audio: false
    });

    video.srcObject = stream;
    await video.play();

    processing = true;
    processVideo();

    startButton.textContent = "PIANO IS READY 🎹";
    statusText.textContent = "Show your hand!";

  } catch (error) {
    console.error(error);
    statusText.textContent = "Error: " + error.message;
    startButton.disabled = false;
  }
});
