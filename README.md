# emoji-piano
 # 🎹 EMOJI PIANO – Play Music With Your Hands

**Emoji Piano** is an interactive, camera-based virtual piano website that transforms hand gestures into musical notes and colorful emoji animations.

Instead of touching a physical keyboard, users can show their hands to the camera and control music simply by moving their fingers.

The project combines computer vision, hand tracking, JavaScript audio technology, and creative animations to create a unique musical experience.

## ✨ Features

- 📷 **Live Camera Access:** Uses your webcam to capture hand movements.
- 🖐️ **Multi-Hand Detection:** Configured to detect up to 7 hands simultaneously.
- 🎹 **Virtual Piano:** Five different musical notes controlled by fingers.
- 🎵 **Finger Gesture Music:** Lower a raised finger to trigger a piano note.
- 💖 **Floating Emojis:** Every detected finger movement creates a floating emoji.
- 🌈 **Neon Hand Tracking:** Displays colorful tracking points and connecting lines.
- 🎶 **Different Octaves:** Different detected hands can play different octave ranges.
- ⏹️ **Camera Controls:** Start and stop the camera whenever needed.
- 💻 **Responsive Design:** Works on desktop and mobile browsers that support the required technologies.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and animations |
| JavaScript | Main functionality |
| MediaPipe Hands | Hand and finger tracking |
| WebRTC | Camera access |
| Web Audio API | Generating piano sounds |
| GitHub Pages | Website hosting |

## 🎮 How To Play

1. Open the Emoji Piano website.
2. Click the START CAMERA button.
3. Allow camera permission.
4. Show your hands clearly in front of the camera.
5. Raise your fingers.
6. Slowly lower one finger.
7. Listen to the piano note.
8. Watch colorful emojis float across the screen.

## 🎼 Piano Controls

| Finger | Piano Note | Emoji |
|---|---|---|
| Thumb | C | 🎵 |
| Index | D | 💖 |
| Middle | E | 🌟 |
| Ring | F | 🎶 |
| Little | G | ✨ |

## 🖐️ Multi-Hand Detection

The hand-tracking system is configured with a maximum of seven hands.

Each detected hand is processed separately and receives a different tracking color.

The website also assigns different octave ranges to different hands.

**Note:** Actual simultaneous hand detection depends on camera quality, lighting, model limitations, and computer performance. Seven-hand detection is a configured target, not a guarantee.

## 📁 Project Structure

```text
emoji-piano/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## 🚀 Installation

You don't need to install complicated software to run the hosted version.

### Run with GitHub Pages

1. Create a GitHub repository named `emoji-piano`.
2. Upload all three project files.
3. Open repository Settings.
4. Select Pages.
5. Choose Deploy from a branch.
6. Select the `main` branch.
7. Select the root folder.
8. Save the settings.
9. Open your published website.

## 📷 Camera Requirements

- Camera permission must be enabled.
- HTTPS or localhost is required for camera access.
- A working internet connection is needed to load MediaPipe from its CDN.
- Good lighting improves hand detection.
- Keep your hands visible inside the camera frame.

## 🎯 Project Goals

The goal of Emoji Piano is to explore how computer vision can turn ordinary human movements into interactive digital experiences.

Future improvements may include:

- More musical instruments.
- Realistic piano samples.
- Better finger-position detection.
- Custom emoji selection.
- Music recording and playback.
- Adjustable sound volume.
- Multiple musical modes.
- Improved multi-hand tracking.
- 3D visual effects.

## 👨‍💻 Developer

**Project Name:** Emoji Piano  
**Category:** Creative Technology / Computer Vision / Music  
**Platform:** Web Browser  
**Hosting:** GitHub Pages

## ❤️ Credits

Built with HTML, CSS, JavaScript, MediaPipe Hands, and Web Audio API.

**Move your fingers. Create music. Spread emojis.**

#EmojiPiano #HandTracking #JavaScript #MediaPipe #VirtualPiano #ComputerVision #GitHubProjects #WebDevelopment
