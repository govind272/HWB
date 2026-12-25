import * as THREE from "./three.module.js";

const mount = document.getElementById("room3d");
const loading = document.getElementById("loading");
const entryCard = document.getElementById("entryCard");
const insideCard = document.getElementById("insideCard");
const openButton = document.getElementById("openDoors");
const celebrateButton = document.getElementById("startCelebration");
const cakeStage = document.getElementById("cakeStage");
const stageTitle = document.getElementById("stageTitle");
const stageCopy = document.getElementById("stageCopy");
const stageEyebrow = document.getElementById("stageEyebrow");
const stageActions = document.getElementById("stageActions");
const stageNote = document.getElementById("stageNote");

let audioCtx = null;
let masterGain = null;
let musicGain = null;
let sfxGain = null;
let musicSource = null;
let musicBuffer = null;
let isMusicPlaying = false;

async function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.35;
  masterGain.connect(audioCtx.destination);

  musicGain = audioCtx.createGain();
  musicGain.gain.value = 0.18;
  musicGain.connect(masterGain);

  sfxGain = audioCtx.createGain();
  sfxGain.gain.value = 0.35;
  sfxGain.connect(masterGain);

  await resumeAudio();
}

async function resumeAudio() {
  if (audioCtx && audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }
}

function createOscillator(freq, type = 'sine', duration = 0.5, gain = 0.5, startTime = 0) {
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gainNode.gain.setValueAtTime(0, audioCtx.currentTime + startTime);
  gainNode.gain.linearRampToValueAtTime(gain, audioCtx.currentTime + startTime + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + startTime + duration);
  osc.connect(gainNode);
  gainNode.connect(sfxGain);
  osc.start(audioCtx.currentTime + startTime);
  osc.stop(audioCtx.currentTime + startTime + duration + 0.1);
  return osc;
}

function playTone(freq, duration = 0.3, type = 'sine', gain = 0.3, delay = 0) {
  if (!audioCtx) return;
  createOscillator(freq, type, duration, gain, delay);
}

function playChord(frequencies, duration = 0.6, type = 'sine', gain = 0.2, delay = 0) {
  frequencies.forEach((f, i) => playTone(f, duration, type, gain, delay + i * 0.05));
}

function playCandleLight() {
  playChord([523.25, 659.25, 783.99, 1046.5], 0.8, 'sine', 0.15);
  setTimeout(() => playTone(1318.5, 0.3, 'triangle', 0.2, 0.1), 50);
}

function playCandleBlow() {
  const noise = audioCtx.createBufferSource();
  const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.4, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < buffer.length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.08));
  }
  noise.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 800;
  const gainNode = audioCtx.createGain();
  gainNode.gain.value = 0.4;
  noise.connect(filter).connect(gainNode).connect(sfxGain);
  noise.start();
}

function playCutSound() {
  playTone(300, 0.15, 'square', 0.3);
  setTimeout(() => playTone(200, 0.2, 'sawtooth', 0.25), 50);
  setTimeout(() => playTone(150, 0.3, 'triangle', 0.2), 100);
}

function playConfetti() {
  for (let i = 0; i < 12; i++) {
    const freq = 600 + Math.random() * 800;
    const delay = i * 0.04;
    playTone(freq, 0.25, 'sine', 0.12, delay);
  }
}

function playMagicChime() {
  playChord([783.99, 987.77, 1174.66, 1567.98], 1.2, 'sine', 0.1);
}

function playDoorOpen() {
  playChord([164.81, 220, 246.94], 1.5, 'sine', 0.08);
  setTimeout(() => playChord([293.66, 369.99, 440], 1, 'sine', 0.06), 400);
}

async function loadMusicBuffer(url) {
  try {
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    musicBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    return true;
  } catch (e) {
    console.warn('Could not load music file, using generated ambient:', e);
    return false;
  }
}

function playMusic() {
  if (!audioCtx || isMusicPlaying) return;
  if (musicBuffer) {
    musicSource = audioCtx.createBufferSource();
    musicSource.buffer = musicBuffer;
    musicSource.loop = true;
    musicSource.connect(musicGain);
    musicSource.start();
    isMusicPlaying = true;
  } else {
    startAmbientMusic();
  }
}

function stopMusic() {
  if (musicSource) {
    musicSource.stop();
    musicSource.disconnect();
    musicSource = null;
    isMusicPlaying = false;
  }
  stopAmbientMusic();
}

let ambientInterval = null;
let ambientNotes = [261.63, 293.66, 329.63, 392, 440, 493.88, 523.25];
let ambientIndex = 0;

function startAmbientMusic() {
  if (ambientInterval) return;
  isMusicPlaying = true;
  playAmbientNote();
  ambientInterval = setInterval(playAmbientNote, 3500);
}

function stopAmbientMusic() {
  if (ambientInterval) {
    clearInterval(ambientInterval);
    ambientInterval = null;
  }
  isMusicPlaying = false;
}

function playAmbientNote() {
  if (!audioCtx || audioCtx.state !== 'running') return;
  const freq = ambientNotes[ambientIndex % ambientNotes.length];
  ambientIndex = (ambientIndex + 1) % ambientNotes.length;
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  const now = audioCtx.currentTime;
  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.08, now + 0.5);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 3);
  osc.connect(gainNode);
  gainNode.connect(musicGain);
  osc.start(now);
  osc.stop(now + 3.2);
}

function createMusicToggle() {
  const btn = document.createElement('button');
  btn.className = 'music-toggle';
  btn.innerHTML = '🔊';
  btn.title = 'Toggle Music';
  btn.style.cssText = `
    position: fixed; top: 16px; right: 16px; z-index: 100;
    width: 44px; height: 44px; border-radius: 50%;
    border: 1px solid rgba(245,213,139,.5);
    background: rgba(16,11,32,.9);
    color: #f5d58b; font-size: 18px;
    cursor: pointer; backdrop-filter: blur(8px);
    box-shadow: 0 4px 20px rgba(0,0,0,.4);
    transition: transform .2s, box-shadow .2s;
  `;
  btn.onmouseover = () => btn.style.transform = 'scale(1.1)';
  btn.onmouseout = () => btn.style.transform = 'scale(1)';
  btn.onclick = async () => {
    await initAudio();
    await resumeAudio();
    if (isMusicPlaying) {
      stopMusic();
      btn.innerHTML = '🔇';
      btn.style.opacity = '0.6';
    } else {
      playMusic();
      btn.innerHTML = '🔊';
      btn.style.opacity = '1';
    }
  };
  document.body.appendChild(btn);
  return btn;
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x100b20);
scene.fog = new THREE.Fog(0x100b20, 18, 42);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 4.55, 11.5);
const cameraTarget = new THREE.Vector3(0, 1.85, -2.8);
camera.lookAt(cameraTarget);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
} catch (error) {
  console.error("WebGL is unavailable:", error);
  if (mount) {
    mount.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center;background:#100b20;color:#fff5e5;font-family:Poppins,sans-serif"><div><strong style="display:block;color:#f5d58b;font:600 28px Georgia,serif;margin-bottom:10px">This surprise needs WebGL</strong>Please open the website in an updated browser with hardware acceleration enabled.</div></div>';
  }
  if (loading) loading.classList.add("done");
  throw error;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
mount.appendChild(renderer.domElement);
fitCamera();

const mat = (color, roughness = 0.7, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const gold = mat(0xd8ae61, 0.35, 0.65);
const blush = mat(0xe9a8c2, 0.48);
const plum = mat(0x422344, 0.75);
const cream = mat(0xf1dfc8, 0.8);
const dark = mat(0x21172d, 0.8);
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xa8c5d1, roughness: 0.12, metalness: 0.08, transmission: 0.42, transparent: true, opacity: 0.38, thickness: 0.12 });
const add = (geometry, material, position, parent = scene) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

scene.add(new THREE.HemisphereLight(0xffdce9, 0x21162f, 1.45));
const warm = new THREE.PointLight(0xffc77c, 85, 28, 2);
warm.position.set(0, 5.8, -1);
scene.add(warm);
const pinkLight = new THREE.PointLight(0xe77bb8, 45, 18, 2);
pinkLight.position.set(-4, 3.5, -2);
scene.add(pinkLight);
const key = new THREE.DirectionalLight(0xffe5c1, 2.1);
key.position.set(-4, 8, 6);
key.castShadow = true;
scene.add(key);

// A small dark foyer outside the party room.
add(new THREE.BoxGeometry(30, .22, 30), mat(0x21182b, .35), [0, -.16, 0]);
const outsideRunner = add(new THREE.BoxGeometry(3.5, .025, 7), mat(0x6e355a, .8), [0, -.025, 7.2]);
outsideRunner.receiveShadow = true;

// Room shell: floor, side walls, back wall and ceiling.
add(new THREE.BoxGeometry(12, .25, 15), mat(0x5a3a50, .48), [0, -.05, -2.2]);
add(new THREE.BoxGeometry(.22, 6.2, 15), mat(0x3a2540), [-6, 3, -2.2]);
add(new THREE.BoxGeometry(.22, 6.2, 15), mat(0x3a2540), [6, 3, -2.2]);
add(new THREE.BoxGeometry(12, 6.2, .22), mat(0x35213c), [0, 3, -9.6]);
add(new THREE.BoxGeometry(12, .2, 15), mat(0x281b35), [0, 6.15, -2.2]);

// Decorative wall panels and skirting.
for (const x of [-4.7, -2.4, 0, 2.4, 4.7]) {
  add(new THREE.BoxGeometry(.035, 4.7, .07), gold, [x, 3, -9.43]);
}
add(new THREE.BoxGeometry(11.8, .12, .12), gold, [0, .18, -9.42]);
add(new THREE.BoxGeometry(11.8, .12, .12), gold, [0, 5.78, -9.42]);

// Entrance frame and sliding glass panels.
const frame = new THREE.Group();
scene.add(frame);
for (const x of [-2.15, 2.15]) add(new THREE.BoxGeometry(.13, 4.7, .18), gold, [x, 2.35, 5.0], frame);
add(new THREE.BoxGeometry(4.4, .13, .18), gold, [0, 4.7, 5.0], frame);
add(new THREE.BoxGeometry(4.4, .13, .18), gold, [0, .04, 5.0], frame);
const leftDoor = new THREE.Group(), rightDoor = new THREE.Group();
scene.add(leftDoor, rightDoor);
const doorPanel = (group, x) => {
  add(new THREE.BoxGeometry(2.05, 4.42, .055), glassMat, [x, 2.36, 4.98], group);
  add(new THREE.BoxGeometry(.055, 4.48, .09), gold, [x - 1.02, 2.36, 4.98], group);
  add(new THREE.BoxGeometry(.055, 4.48, .09), gold, [x + 1.02, 2.36, 4.98], group);
  add(new THREE.BoxGeometry(2.08, .055, .09), gold, [x, .13, 4.98], group);
  add(new THREE.BoxGeometry(2.08, .055, .09), gold, [x, 4.59, 4.98], group);
};
doorPanel(leftDoor, -1.04);
doorPanel(rightDoor, 1.04);
leftDoor.position.x = 0;
rightDoor.position.x = 0;

// Ceiling string lights.
for (let i = 0; i < 9; i++) {
  const x = -4.6 + i * 1.15;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd88e }));
  bulb.position.set(x, 5.7, -4.4);
  scene.add(bulb);
  const glow = new THREE.PointLight(0xffc978, 1.3, 2.4);
  glow.position.copy(bulb.position);
  scene.add(glow);
}

// Backdrop sign and neon-style lettering.
add(new THREE.BoxGeometry(5.6, 1.65, .18), plum, [0, 4.25, -9.38]);
add(new THREE.BoxGeometry(5.45, 1.5, .04), gold, [0, 4.25, -9.26]);
const signCanvas = document.createElement("canvas");
signCanvas.width = 1024; signCanvas.height = 300;
const ctx = signCanvas.getContext("2d");
ctx.clearRect(0, 0, 1024, 300);
ctx.textAlign = "center";
ctx.shadowColor = "#ff9fc9"; ctx.shadowBlur = 24;
ctx.fillStyle = "#fff0d0"; ctx.font = "bold 92px Georgia";
ctx.fillText("HAPPY BIRTHDAY", 512, 125);
ctx.shadowBlur = 14; ctx.fillStyle = "#ffd995"; ctx.font = "italic 62px Georgia";
ctx.fillText("beautiful soul", 512, 220);
const signTexture = new THREE.CanvasTexture(signCanvas);
signTexture.colorSpace = THREE.SRGBColorSpace;
const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.25, 1.53), new THREE.MeshBasicMaterial({ map: signTexture, transparent: true }));
sign.position.set(0, 4.25, -9.21);
scene.add(sign);

// Cake table and cake. The cake is grouped so its scale and details stay consistent.
const tableTop = add(new THREE.CylinderGeometry(1.25, 1.25, .16, 48), gold, [0, 1.12, -2.8]);
add(new THREE.CylinderGeometry(.12, .18, 1.05, 24), cream, [0, .55, -2.8]);
const cakeGroup = new THREE.Group();
cakeGroup.position.set(0, 1.12, -2.8);
cakeGroup.scale.setScalar(.89); // slightly smaller while keeping the cake prominent
scene.add(cakeGroup);

// Two softly rounded tiers with buttercream caps and piped borders.
add(new THREE.CylinderGeometry(.82, .88, .48, 64, 1), blush, [0, .31, 0], cakeGroup);
add(new THREE.CylinderGeometry(.85, .85, .075, 64), cream, [0, .565, 0], cakeGroup);
add(new THREE.CylinderGeometry(.68, .73, .29, 64, 1), cream, [0, .695, 0], cakeGroup);
add(new THREE.CylinderGeometry(.72, .72, .065, 64), blush, [0, .875, 0], cakeGroup);

function cakeRing(radius, tube, y, material) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 10, 64), material);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, y, 0);
  ring.castShadow = true;
  cakeGroup.add(ring);
  return ring;
}
cakeRing(.835, .038, .53, cream);
cakeRing(.70, .032, .82, blush);
cakeRing(.69, .022, .60, gold);

// Rounded buttercream drips around both tiers.
for (let i = 0; i < 22; i++) {
  const a = (i / 22) * Math.PI * 2;
  const r = .835;
  const drip = new THREE.Mesh(new THREE.SphereGeometry(.075 + (i % 3) * .008, 12, 10), cream);
  drip.position.set(Math.cos(a) * r, .455 - (i % 4) * .018, Math.sin(a) * r);
  drip.scale.set(.72, 1.45 + (i % 3) * .18, .72);
  drip.castShadow = true;
  cakeGroup.add(drip);
}
for (let i = 0; i < 18; i++) {
  const a = (i / 18) * Math.PI * 2;
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 10), gold);
  pearl.position.set(Math.cos(a) * .73, .69, Math.sin(a) * .73);
  cakeGroup.add(pearl);
}

// Five candles, positioned on the upper tier.
const candleFlames = [];
for (let i = 0; i < 5; i++) {
  const x = -.38 + i * .19;
  add(new THREE.CylinderGeometry(.026, .03, .34, 16), i % 2 ? cream : blush, [x, 1.075, 0], cakeGroup);
  const wick = add(new THREE.CylinderGeometry(.006, .006, .045, 8), dark, [x, 1.265, 0], cakeGroup);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(.065, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffbd55 }));
  flame.position.set(x, 1.34, 0);
  flame.scale.set(.62, 1.45, .62);
  flame.userData.isFlame = true; flame.visible = false;
  cakeGroup.add(flame); candleFlames.push(flame);
}

// Small strawberries and gold sugar pearls add detail without clutter.
for (let i = 0; i < 5; i++) {
  const a = i * Math.PI * 2 / 5 + .25;
  const fruit = new THREE.Mesh(new THREE.SphereGeometry(.105, 18, 14), mat(0xc94e62, .38));
  fruit.position.set(Math.cos(a) * .49, .94, Math.sin(a) * .49);
  fruit.scale.set(.82, 1.18, .82);
  fruit.castShadow = true;
  cakeGroup.add(fruit);
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 10), mat(0x668b58, .65));
  leaf.position.set(fruit.position.x, 1.055, fruit.position.z);
  leaf.scale.set(1.2, .35, .8);
  cakeGroup.add(leaf);
}
for (let i = 0; i < 16; i++) {
  const a = i * Math.PI * 2 / 16;
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(.025, 10, 8), gold);
  pearl.position.set(Math.cos(a) * .57, .94, Math.sin(a) * .57);
  cakeGroup.add(pearl);
}

// Balloon clusters along both sides, with thin strings.
function balloon(x, y, z, color, scale = 1) {
  const b = add(new THREE.SphereGeometry(.34 * scale, 20, 16), mat(color, .25, .08), [x, y, z]);
  b.scale.set(.82, 1.08, .82);
  const string = add(new THREE.CylinderGeometry(.008, .008, .75 * scale, 6), cream, [x, y - .63 * scale, z]);
  return b;
}
const balloonColors = [0xeaa6c5, 0xd9b6ed, 0xf0d18c, 0x9b79b7];
for (const side of [-1, 1]) {
  for (let i = 0; i < 8; i++) {
    const x = side * (4.4 + (i % 2) * .38);
    const y = 2.0 + (i % 4) * .72;
    const z = -7.4 + Math.floor(i / 2) * 1.65;
    balloon(x, y, z, balloonColors[i % balloonColors.length], .78 + (i % 3) * .12);
  }
}

// Sofa, side tables, flower vases and gift boxes.
function sofa(x, z) {
  add(new THREE.BoxGeometry(3.2, .72, 1.0), plum, [x, .65, z]);
  add(new THREE.BoxGeometry(3.2, 1.25, .35), blush, [x, 1.35, z - .34]);
  for (const dx of [-1.45, 1.45]) add(new THREE.BoxGeometry(.34, 1.0, 1.0), blush, [x + dx, .95, z]);
  for (const dx of [-.85, 0, .85]) add(new THREE.BoxGeometry(.76, .14, .72), cream, [x + dx, 1.08, z - .05]);
}
sofa(-3.55, -5.2);
sofa(3.55, -5.2);
for (const x of [-4.9, 4.9]) {
  add(new THREE.CylinderGeometry(.48, .55, .12, 24), gold, [x, .85, -3.2]);
  add(new THREE.CylinderGeometry(.11, .16, .55, 16), cream, [x, .55, -3.2]);
  add(new THREE.CylinderGeometry(.22, .2, .32, 20), blush, [x, 1.08, -3.2]);
  for (let p = 0; p < 5; p++) {
    const a = p * Math.PI * 2 / 5;
    const flower = add(new THREE.SphereGeometry(.12, 12, 10), mat(0xffd8e5), [x + Math.cos(a)*.16, 1.34, -3.2 + Math.sin(a)*.16]);
    flower.scale.set(1, .55, 1);
  }
}
for (let i = 0; i < 4; i++) {
  const x = -1.7 + i * 1.12;
  add(new THREE.BoxGeometry(.72, .62, .65), i % 2 ? blush : cream, [x, .38, -6.8]);
  add(new THREE.BoxGeometry(.76, .07, .69), gold, [x, .72, -6.8]);
  add(new THREE.BoxGeometry(.1, .68, .68), gold, [x, .39, -6.8]);
}

// Soft overhead balloon arch: spheres placed in a wide arc.
for (let i = 0; i < 17; i++) {
  const t = Math.PI * (i / 16);
  const x = Math.cos(t) * 4.5;
  const y = 4.7 + Math.sin(t) * 1.0;
  balloon(x, y, -8.95, balloonColors[i % balloonColors.length], .55);
}

// Premium blush-and-champagne party styling: rug, drapes, chandelier, florals and gifts.
const roseGold = mat(0xb97968, .32, .55);
const ivory = mat(0xffedda, .62);
const deepRose = mat(0x9f496c, .5);
const softPink = mat(0xf4bfd0, .42);

// A soft central rug beneath the cake table.
add(new THREE.CylinderGeometry(3.15, 3.15, .055, 64), mat(0xead9d5, .95), [0, .105, -2.75]);
add(new THREE.TorusGeometry(2.92, .025, 8, 64), roseGold, [0, .14, -2.75]).rotation.x = Math.PI / 2;

// Rich fabric-like wall drapes framing the birthday backdrop.
for (const side of [-1, 1]) {
  const drape = add(new THREE.PlaneGeometry(1.15, 5.35, 12, 20), mat(0x8f4668, .95), [side * 5.25, 3.0, -9.36]);
  drape.position.x = side * 5.18;
  // Slim champagne tie-backs.
  add(new THREE.TorusGeometry(.25, .035, 8, 24), gold, [side * 5.13, 2.55, -9.22]);
}

// Layered ring chandelier overhead.
const chandelier = new THREE.Group();
scene.add(chandelier);
for (const [radius, y, tube] of [[1.12, 5.75, .055], [.78, 5.42, .045], [.46, 5.12, .035]]) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 12, 64), gold);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, y, -2.3);
  chandelier.add(ring);
}
for (let i = 0; i < 10; i++) {
  const a = i * Math.PI * 2 / 10;
  const x = Math.cos(a) * 1.12, z = -2.3 + Math.sin(a) * 1.12;
  add(new THREE.CylinderGeometry(.012, .012, .42, 6), gold, [x, 5.92, z]);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd99a }));
  lamp.position.set(x, 5.68, z); chandelier.add(lamp);
}

// Warm fairy-light strands across the back wall and side walls.
for (let row = 0; row < 3; row++) {
  for (let i = 0; i < 19; i++) {
    const x = -5.2 + i * .58;
    const y = 5.35 - row * .48 - Math.sin(i * .55) * .16;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 8), new THREE.MeshBasicMaterial({ color: row === 1 ? 0xffb7cf : 0xffd994 }));
    bulb.position.set(x, y, -9.22 + row * .025);
    scene.add(bulb);
  }
}

// Small hanging star ornaments around the room.
for (let i = 0; i < 9; i++) {
  const x = -4.7 + i * 1.17;
  const y = 4.7 + (i % 3) * .22;
  const z = -8.9;
  const string = add(new THREE.CylinderGeometry(.008, .008, .55, 5), gold, [x, y + .27, z]);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(.16, 0), gold);
  star.position.set(x, y, z); star.scale.y = 1.25; scene.add(star);
}

// Floral arrangements: layered petals, golden centres and leafy stems.
function flowerCluster(x, z, size = 1) {
  add(new THREE.CylinderGeometry(.18 * size, .24 * size, .62 * size, 20), roseGold, [x, .42 * size, z]);
  add(new THREE.CylinderGeometry(.2 * size, .2 * size, .045, 20), gold, [x, .75 * size, z]);
  for (let f = 0; f < 7; f++) {
    const a = f * Math.PI * 2 / 7;
    const petal = add(new THREE.SphereGeometry(.16 * size, 12, 10), f % 2 ? softPink : ivory,
      [x + Math.cos(a) * .17 * size, .92 * size, z + Math.sin(a) * .17 * size]);
    petal.scale.set(1.0, .58, .72);
  }
  add(new THREE.SphereGeometry(.09 * size, 12, 10), gold, [x, .95 * size, z]);
  for (let j = 0; j < 3; j++) {
    const leaf = add(new THREE.SphereGeometry(.13 * size, 10, 8), mat(0x536c4c, .9), [x + (j - 1) * .18 * size, .58 * size, z + .1 * size]);
    leaf.scale.set(1.5, .45, .7);
  }
}
flowerCluster(-2.0, -3.5, 1.0);
flowerCluster(2.0, -3.5, 1.0);
flowerCluster(-4.9, -7.0, 1.1);
flowerCluster(4.9, -7.0, 1.1);

// Elegant gift stack on the right side of the cake table.
function giftBox(x, y, z, w, h, d, color) {
  add(new THREE.BoxGeometry(w, h, d), mat(color, .48), [x, y, z]);
  add(new THREE.BoxGeometry(w + .035, .07, d + .035), gold, [x, y + h / 2 - .015, z]);
  add(new THREE.BoxGeometry(.09, h + .02, d + .04), ivory, [x, y, z]);
  add(new THREE.BoxGeometry(w + .04, h + .02, .09), ivory, [x, y, z]);
  const bow1 = add(new THREE.TorusGeometry(.13, .035, 8, 20), roseGold, [x - .1, y + h / 2 + .08, z]);
  bow1.scale.set(1, .7, .65);
  const bow2 = add(new THREE.TorusGeometry(.13, .035, 8, 20), roseGold, [x + .1, y + h / 2 + .08, z]);
  bow2.scale.set(1, .7, .65);
}
giftBox(4.15, .45, -4.15, .85, .85, .72, 0xf0c2cf);
giftBox(4.75, .35, -4.95, .72, .65, .65, 0xe8d5bd);
giftBox(4.2, 1.22, -4.55, .65, .62, .62, 0x9d6687);

// Rose petals scattered around the rug for a soft celebration finish.
for (let i = 0; i < 38; i++) {
  const a = i * 2.399;
  const r = 1.8 + (i % 8) * .22;
  const petal = add(new THREE.SphereGeometry(.075, 8, 6), i % 2 ? softPink : deepRose,
    [Math.cos(a) * r, .15, -2.75 + Math.sin(a) * r]);
  petal.scale.set(1.5, .22, .75);
  petal.rotation.y = a;
}

// A few floating glitter particles.
const particles = new THREE.Group();
scene.add(particles);
for (let i = 0; i < 90; i++) {
  const p = new THREE.Mesh(new THREE.SphereGeometry(.018 + Math.random() * .025, 6, 6), new THREE.MeshBasicMaterial({ color: i % 3 ? 0xffd995 : 0xf5a8c7 }));
  p.position.set((Math.random() - .5) * 11, Math.random() * 5.3 + .3, -8 + Math.random() * 12);
  p.userData.baseY = p.position.y;
  particles.add(p);
}

let entering = false;
let entered = false;
let startTime = performance.now();
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  particles.children.forEach((p, i) => { p.position.y = p.userData.baseY + Math.sin(elapsed * .7 + i) * .12; });
  candleFlames.forEach((f, i) => { if (f.visible) f.scale.y = 1.45 + Math.sin(elapsed * 9 + i) * .16; });
  // Gentle light breathing keeps the room alive without heavy effects.
  warm.intensity = 82 + Math.sin(elapsed * 1.4) * 5;
  renderer.render(scene, camera);
}
animate();

function easeInOut(t) { return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; }
function animateEntry() {
  if (entering || entered) return;
  entering = true;
  openButton.disabled = true;
  openButton.textContent = "OPENING…";
  const from = performance.now();
  const duration = 4200;
  const initialZ = camera.position.z;
  const initialY = camera.position.y;
  const initialTarget = new THREE.Vector3(0, 1.85, 0);
  const finalTarget = new THREE.Vector3(0, 1.85, -2.8);
  const finalY = 4.25;
  const finalZ = 3.55;

  function step(now) {
    const raw = Math.min(1, (now - from) / duration);
    const t = easeInOut(raw);
    leftDoor.position.x = -2.18 * t;
    rightDoor.position.x = 2.18 * t;
    camera.position.z = initialZ + (finalZ - initialZ) * t;
    camera.position.y = initialY + (finalY - initialY) * t;
    const target = initialTarget.clone().lerp(finalTarget, t);
    cameraTarget.copy(target);
    camera.lookAt(cameraTarget);
    if (raw < 1) requestAnimationFrame(step);
    else {
      entered = true;
      entering = false;
      entryCard.classList.add("hidden");
      window.setTimeout(() => insideCard.classList.remove("hidden"), 450);
      document.getElementById("soundNote").textContent = "Make a wish… the best part is just beginning ✨";
    }
  }
  requestAnimationFrame(step);
}
openButton.addEventListener("click", async () => {
  await initAudio();
  await resumeAudio();
  playDoorOpen();
  animateEntry();
});
let cakePhase = "ready";
let litCount = 0;
let micStream = null;
let audioContext = null;
let cakeSlice = null;

function showStage() { cakeStage.classList.remove("hidden"); }
function setStage(title, copy, eyebrow, buttonLabel, handler, note = "") {
  stageTitle.textContent = title; stageCopy.textContent = copy; stageEyebrow.textContent = eyebrow;
  stageNote.textContent = note; stageActions.innerHTML = "";
  const button = document.createElement("button"); button.className = "gold-button";
  button.textContent = buttonLabel; button.addEventListener("click", handler); stageActions.appendChild(button);
}
function lightCandles() {
  if (cakePhase !== "ready") return;
  cakePhase = "lighting"; litCount = 0;
  candleFlames.forEach((flame, i) => {
    window.setTimeout(() => { flame.visible = true; litCount++; playCandleLight(); }, i * 330);
  });
  setStage("Make a wish, birthday girl!", "Five little flames, five chances to wish for something wonderful. Keep your wish a secret… especially from me. 😉", "WISH TIME", "I'M READY ✨", showWishPrompt, "Lighting the candles…");
  window.setTimeout(() => { stageNote.textContent = "All candles are glowing. Your turn!"; }, 1900);
  cakePhase = "lit";
}
function showWishPrompt() {
  if (cakePhase !== "lit") return;
  cakePhase = "wish";
  setStage("Close your eyes & make a wish", "Take a little breath, make your most beautiful wish, then blow the candles out. If the mic is shy, the button will do the trick. 💗", "A LITTLE MAGIC", "🎤 BLOW THE CANDLES", blowCandles, "You can also tap the candles in the 3D scene to blow them out.");
  const mic = document.createElement("button"); mic.className = "secondary-button"; mic.textContent = "ENABLE MIC";
  mic.addEventListener("click", listenForBlow); stageActions.appendChild(mic);
}
function blowCandles() {
  if (!['wish','lit'].includes(cakePhase)) return;
  playCandleBlow();
  candleFlames.forEach((flame, i) => window.setTimeout(() => { flame.visible = false; }, i * 100));
  cakePhase = "blown";
  setStage("Wish sent to the stars ✨", "And just like that… the candles are out. I hope every little thing you wished for finds its way to you. Now, shall we cut the cake?", "WISH GRANTED", "LET'S CUT THE CAKE 🎂", prepareCut, "Psst… I saved the biggest slice for you.");
  document.getElementById("soundNote").textContent = "A wish has been made… ♡";
  stopMic();
}
async function listenForBlow() {
  try {
    await initAudio();
    await resumeAudio();
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const source = audioCtx.createMediaStreamSource(micStream);
    const analyser = audioCtx.createAnalyser(); analyser.fftSize = 512; source.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    stageNote.textContent = "Mic is ready. Blow gently towards your phone…";
    const check = () => {
      if (cakePhase !== "wish") return;
      analyser.getByteTimeDomainData(data);
      let sum = 0; for (const value of data) sum += Math.abs(value - 128);
      if (sum / data.length > 8) blowCandles(); else requestAnimationFrame(check);
    };
    check();
  } catch (error) { stageNote.textContent = "Mic unavailable — use the candle button instead. No worries!"; }
}
function stopMic() {
  if (micStream) micStream.getTracks().forEach(track => track.stop());
  micStream = null;
}
function prepareCut() {
  cakePhase = "cut-ready";
  setStage("Your cake, your rules", "Drag your finger or mouse across the cake to make the first cut. I'll pretend not to notice if you steal the frosting. 😏", "CAKE TIME", "CUT THE CAKE", cutCake, "You can press the button or swipe across the cake.");
}
function cutCake() {
  if (cakePhase !== "cut-ready") return;
  cakePhase = "cut";
  playCutSound();
  if (!cakeSlice) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0); shape.lineTo(.72, 0); shape.absarc(0, 0, .72, 0, Math.PI / 3, false); shape.lineTo(0, 0);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: .28, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: .025, bevelThickness: .025, curveSegments: 24 });
    cakeSlice = new THREE.Mesh(geometry, blush); cakeSlice.rotation.x = Math.PI / 2;
    cakeSlice.position.set(.02, .82, .32); cakeSlice.castShadow = true; cakeGroup.add(cakeSlice);
  }
  const from = performance.now();
  function moveSlice(now) {
    const t = Math.min(1, (now - from) / 1100); const e = easeInOut(t);
    cakeSlice.position.x = .02 + .72 * e; cakeSlice.position.y = .82 + .25 * Math.sin(e * Math.PI);
    cakeSlice.rotation.z = -.22 * e;
    if (t < 1) requestAnimationFrame(moveSlice);
  }
  requestAnimationFrame(moveSlice);
  setStage("The first slice is yours! 💗", "Official birthday rule: the birthday girl gets the first bite. Unofficial rule: I'm definitely asking for one tiny bite too. Happy birthday, beautiful!", "MADE WITH EXTRA LOVE", "LET'S CELEBRATE! 🎉", finishCake, "Cake successfully cut. Zero calories in virtual cake, obviously.");
  document.getElementById("soundNote").textContent = "The sweetest moment of the night ♡";
}
function finishCake() {
  cakePhase = "finished";
  playConfetti();
  playMagicChime();
  for (let i = 0; i < 65; i++) {
    const confetti = new THREE.Mesh(new THREE.BoxGeometry(.055, .08, .025), mat([0xf5a8c7,0xf5d58b,0xc8a5ed,0xfff0d0][i%4], .5));
    confetti.position.set((Math.random()-.5)*9, 5.7 + Math.random()*2, -2 + (Math.random()-.5)*5);
    confetti.userData.fall = .018 + Math.random()*.025; scene.add(confetti);
    const start = performance.now();
    const fall = () => { confetti.position.y -= confetti.userData.fall; confetti.rotation.x += .04; confetti.rotation.z += .03; if (confetti.position.y > .1) requestAnimationFrame(fall); else scene.remove(confetti); };
    requestAnimationFrame(fall);
  }
  setStage("Happy birthday, you little star!", "I hope today brings you as much happiness as you bring to the people around you. And yes, you can make one more wish… for me to behave. No promises. ❤️", "THE PARTY IS YOURS", "REPLAY CAKE MOMENT", () => { cakePhase="ready"; candleFlames.forEach(f=>f.visible=false); if (cakeSlice) { scene.remove(cakeSlice); cakeSlice=null; } setStage("Let's light your candles", "Tap to begin your birthday cake ceremony.", "THE SWEETEST PART", "LIGHT THE CANDLES ✨", lightCandles); }, "The cake is cut. Now for the best part…");
  // Open your gifts → gift-room
  const giftsBtn = document.createElement("button"); giftsBtn.className = "gold-button"; giftsBtn.textContent = "Open your gifts ✨";
  giftsBtn.addEventListener("click", () => { window.location.href = "gift-room.html"; });
  stageActions.appendChild(giftsBtn);
}

celebrateButton.addEventListener("click", async () => {
  await initAudio();
  await resumeAudio();
  playMusic();
  createMusicToggle();
  celebrateButton.disabled = true; insideCard.classList.add("hidden");
  showStage(); setStage("Let's light your candles", "Tap the button to light each candle, one by one. And no cheating… wishes are supposed to be secret! 😉", "THE SWEETEST PART", "LIGHT THE CANDLES ✨", lightCandles);
  document.getElementById("soundNote").textContent = "Your birthday moment starts now ♡";
});

// A tap on the candle area can extinguish flames during the wish phase.
let cutStart = null;
renderer.domElement.addEventListener("pointerdown", (event) => {
  if (cakePhase === "cut-ready") { cutStart = { x: event.clientX, y: event.clientY }; return; }
  if (cakePhase !== "wish") return;
  const rect = renderer.domElement.getBoundingClientRect();
  const pointer = new THREE.Vector2(((event.clientX-rect.left)/rect.width)*2-1, -((event.clientY-rect.top)/rect.height)*2+1);
  const raycaster = new THREE.Raycaster(); raycaster.setFromCamera(pointer, camera);
  if (raycaster.intersectObjects(candleFlames).length) blowCandles();
});
renderer.domElement.addEventListener("pointerup", (event) => {
  if (cakePhase !== "cut-ready" || !cutStart) return;
  const distance = Math.hypot(event.clientX - cutStart.x, event.clientY - cutStart.y);
  cutStart = null;
  if (distance > 42) cutCake();
});

function fitCamera() {
  const w = window.innerWidth, h = window.innerHeight;
  const aspect = w / h;
  camera.aspect = aspect;
  // Keep a gentle elevated view from the beginning; pull back on portrait screens.
  if (aspect < 0.9) {
    camera.fov = 53;
    camera.position.set(0, 4.65, 12.7 * (1.12 - aspect * 0.10));
  } else {
    camera.fov = 48;
    camera.position.set(0, 4.45, 11.8);
  }
  cameraTarget.set(0, 1.85, -2.8);
  camera.lookAt(cameraTarget);
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
}

window.addEventListener("resize", fitCamera);
window.addEventListener("orientationchange", () => window.setTimeout(fitCamera, 120));

window.addEventListener("load", () => {
  window.setTimeout(() => loading.classList.add("done"), 450);
});
