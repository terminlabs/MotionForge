import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import './style.css';

const viewport = document.querySelector('#viewport');
const wrap = document.querySelector('#viewport-wrap');
const loading = document.querySelector('#loading-overlay');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#101522');
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(4.2, 3.1, 6.2);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
viewport.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.15, 0); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * .48; controls.minDistance = 2.5; controls.maxDistance = 12;
scene.add(new THREE.HemisphereLight(0xb9c8ff, 0x282338, 2.0));
const keyLight = new THREE.DirectionalLight(0xffffff, 3.2); keyLight.position.set(4, 7, 5); scene.add(keyLight);
const rimLight = new THREE.PointLight(0x9877ff, 24, 12); rimLight.position.set(-3, 3, -3); scene.add(rimLight);
const fillLight = new THREE.PointLight(0x5edbd0, 10, 10); fillLight.position.set(3, 1, -4); scene.add(fillLight);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: .88, metalness: .12 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.035; scene.add(floor);
const grid = new THREE.GridHelper(20, 40, 0x4b5270, 0x293047); grid.position.y = -.02; scene.add(grid);
const platform = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.3, .12, 64), new THREE.MeshStandardMaterial({ color: 0x24283a, metalness: .48, roughness: .48 })); platform.position.y = .02; scene.add(platform);
const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, .012, 8, 96), new THREE.MeshBasicMaterial({ color: 0x9276ef })); ring.rotation.x = Math.PI / 2; ring.position.y = .09; scene.add(ring);

const material = new THREE.MeshStandardMaterial({ color: 0x9b85ef, roughness: .38, metalness: .18 });
const jointMaterial = new THREE.MeshStandardMaterial({ color: 0xc4b6ff, roughness: .32, metalness: .12 });
const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x34334f, roughness: .55, metalness: .1 });
const sphereGeo = new THREE.SphereGeometry(1, 24, 16);
function capsuleBetween(a, b, radius, mat) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), 16), mat);
  mesh.position.copy(start).add(end).multiplyScalar(.5); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  const cap1 = new THREE.Mesh(sphereGeo, mat); cap1.scale.setScalar(radius); cap1.position.copy(start);
  const cap2 = new THREE.Mesh(sphereGeo, mat); cap2.scale.setScalar(radius); cap2.position.copy(end);
  return { mesh, cap1, cap2 };
}
function makeLimb(parent, a, b, radius, mat) { const parts = capsuleBetween(a, b, radius, mat); parent.add(parts.mesh, parts.cap1, parts.cap2); return parts; }
function updateLimb(limb, a, b) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b), d = new THREE.Vector3().subVectors(end, start);
  limb.mesh.position.copy(start).add(end).multiplyScalar(.5); limb.mesh.scale.y = 1; limb.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); limb.mesh.scale.y = d.length() / limb.mesh.geometry.parameters.height;
  limb.cap1.position.copy(start); limb.cap2.position.copy(end);
}
const character = new THREE.Group(); scene.add(character);
const rig = { root: new THREE.Group(), torso: null, head: null, leftArm: null, rightArm: null, leftLeg: null, rightLeg: null, leftFoot: null, rightFoot: null, imported: false, mixer: null, actions: [], model: null };
character.add(rig.root);
function buildMannequin() {
  rig.root.clear(); rig.imported = false; rig.mixer = null; rig.actions = [];
  rig.torso = new THREE.Mesh(new THREE.CapsuleGeometry(.29, .62, 6, 16), material); rig.torso.position.y = 1.25; rig.root.add(rig.torso);
  rig.head = new THREE.Mesh(new THREE.SphereGeometry(.235, 32, 24), jointMaterial); rig.head.position.y = 2.05; rig.root.add(rig.head);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, .14, 16), jointMaterial); neck.position.y = 1.85; rig.root.add(neck);
  const hip = new THREE.Mesh(new THREE.SphereGeometry(.22, 20, 16), darkMaterial); hip.scale.set(1.25, .65, .75); hip.position.y = .82; rig.root.add(hip);
  rig.leftArm = makeLimb(rig.root, [-.34, 1.63, 0], [-.58, 1.02, .02], .105, material);
  rig.rightArm = makeLimb(rig.root, [.34, 1.63, 0], [.58, 1.02, .02], .105, material);
  rig.leftLeg = makeLimb(rig.root, [-.14, .77, 0], [-.17, .17, 0], .125, darkMaterial);
  rig.rightLeg = makeLimb(rig.root, [.14, .77, 0], [.17, .17, 0], .125, darkMaterial);
  rig.leftFoot = new THREE.Mesh(new THREE.BoxGeometry(.2, .12, .36), jointMaterial); rig.leftFoot.position.set(-.17, .09, .09); rig.root.add(rig.leftFoot);
  rig.rightFoot = new THREE.Mesh(new THREE.BoxGeometry(.2, .12, .36), jointMaterial); rig.rightFoot.position.set(.17, .09, .09); rig.root.add(rig.rightFoot);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0x6ce0d0 })); chest.position.set(0, 1.43, .27); chest.scale.set(1, .7, .3); rig.root.add(chest);
}
buildMannequin();

let activeAnimation = 'idle', playing = true, elapsed = 0, duration = 8, speed = 1, intensity = 1, zoom = 100, lastFrame = performance.now(), frameCount = 0, fpsStart = performance.now();
const animationNames = { idle: 'Idle', walk: 'Walk', run: 'Run', jump: 'Jump', dance: 'Dance' };
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
function setClip(name) {
  activeAnimation = name; elapsed = 0;
  document.querySelectorAll('.animation-item').forEach(el => el.classList.toggle('active', el.dataset.animation === name));
  document.querySelector('#timeline-animation').textContent = animationNames[name];
  document.querySelector('#clip-label').textContent = `${animationNames[name]} · Loop`;
  document.querySelector('#clip-block').style.width = `${duration / 10 * 100}%`;
  updateTimeline();
}
function pose(t) {
  if (rig.imported) return;
  const phase = t * (activeAnimation === 'run' ? 11 : activeAnimation === 'walk' ? 5.5 : activeAnimation === 'dance' ? 4 : 2.5);
  const wave = Math.sin(phase), wave2 = Math.sin(phase + Math.PI);
  const s = intensity;
  let bob = 0, armL = 0, armR = 0, legL = 0, legR = 0, twist = 0, lean = 0;
  if (activeAnimation === 'walk' || activeAnimation === 'run') { const factor = activeAnimation === 'run' ? 1.45 : 1; legL = wave * .62 * factor * s; legR = wave2 * .62 * factor * s; armL = wave2 * .48 * factor * s; armR = wave * .48 * factor * s; bob = Math.abs(wave) * (activeAnimation === 'run' ? .12 : .045) * s; lean = activeAnimation === 'run' ? .13 : .035; }
  else if (activeAnimation === 'jump') { const p = (t % 2.4) / 2.4; const jump = Math.pow(Math.max(0, Math.sin(p * Math.PI)), 1.2); bob = jump * .8 * s; armL = -.9 * jump * s; armR = -.9 * jump * s; legL = .25 * jump; legR = -.25 * jump; }
  else if (activeAnimation === 'dance') { legL = wave * .38 * s; legR = wave2 * .38 * s; armL = Math.sin(phase * .7) * .9 * s - .3; armR = Math.sin(phase * .7 + 2) * .9 * s - .3; bob = Math.abs(Math.sin(phase * 1.4)) * .12 * s; twist = Math.sin(phase * .5) * .3 * s; }
  else { bob = Math.sin(t * 2) * .018 * s; armL = Math.sin(t * 1.3) * .035 * s; armR = -armL; twist = Math.sin(t * .7) * .025 * s; }
  rig.root.position.y = bob; rig.root.rotation.y = twist; rig.torso.rotation.z = lean; rig.head.rotation.y = -twist * .45;
  updateLimb(rig.leftLeg, [-.14, .77 + bob, 0], [-.17 + Math.sin(legL) * .14, .17 + bob, Math.cos(legL) * .24]);
  updateLimb(rig.rightLeg, [.14, .77 + bob, 0], [.17 + Math.sin(legR) * .14, .17 + bob, Math.cos(legR) * .24]);
  updateLimb(rig.leftArm, [-.34, 1.63 + bob, 0], [-.58 + Math.sin(armL) * .17, 1.02 + bob - Math.abs(armL) * .1, Math.cos(armL) * .12]);
  updateLimb(rig.rightArm, [.34, 1.63 + bob, 0], [.58 + Math.sin(armR) * .17, 1.02 + bob - Math.abs(armR) * .1, Math.cos(armR) * .12]);
  rig.leftFoot.position.set(-.17 + Math.sin(legL) * .14, .09 + bob, .09 + Math.cos(legL) * .24);
  rig.rightFoot.position.set(.17 + Math.sin(legR) * .14, .09 + bob, .09 + Math.cos(legR) * .24);
}
function updateTimeline() {
  const progress = clamp(elapsed / duration, 0, 1);
  document.querySelector('#playhead').style.left = `${progress * 100}%`;
  const totalFrames = Math.floor(elapsed * 30); const mm = String(Math.floor(totalFrames / 1800)).padStart(2, '0'); const ss = String(Math.floor((totalFrames % 1800) / 30)).padStart(2, '0'); const ff = String(totalFrames % 30).padStart(2, '0');
  document.querySelector('#timecode').textContent = `${mm}:${ss}:${ff}`;
}
function resize() { const w = Math.max(1, viewport.clientWidth), h = Math.max(1, viewport.clientHeight); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false); }
new ResizeObserver(resize).observe(viewport); resize();
function animate(now) {
  requestAnimationFrame(animate); const dt = Math.min((now - lastFrame) / 1000, .05); lastFrame = now;
  if (playing) { elapsed += dt * speed; if (elapsed >= duration) elapsed %= duration; }
  if (rig.mixer && playing) rig.mixer.update(dt * speed);
  pose(elapsed); controls.update(); renderer.render(scene, camera); updateTimeline();
  frameCount++; if (now - fpsStart > 1000) { document.querySelector('#fps-label').textContent = `${Math.round(frameCount * 1000 / (now - fpsStart))} FPS`; frameCount = 0; fpsStart = now; }
}
requestAnimationFrame(animate);
setTimeout(() => loading.classList.add('hidden'), 450);

document.querySelectorAll('.animation-item').forEach(btn => btn.addEventListener('click', () => { setClip(btn.dataset.animation); playing = true; updatePlayButton(); if (rig.imported) playImportedClip(); }));
function updatePlayButton() { document.querySelector('#play-btn').textContent = playing ? 'Ⅱ' : '▶'; }
document.querySelector('#play-btn').addEventListener('click', () => { playing = !playing; updatePlayButton(); });
document.querySelector('#start-btn').addEventListener('click', () => { elapsed = 0; updateTimeline(); });
document.querySelector('#end-btn').addEventListener('click', () => { elapsed = duration; updateTimeline(); });
document.querySelector('#speed-select').addEventListener('change', e => { speed = Number(e.target.value); });
document.querySelector('#duration').addEventListener('change', e => { duration = clamp(Number(e.target.value) || 8, 2, 20); e.target.value = duration; document.querySelector('#clip-block').style.width = `${duration / 10 * 100}%`; elapsed = Math.min(elapsed, duration); });
document.querySelector('#intensity').addEventListener('input', e => { intensity = Number(e.target.value) / 100; document.querySelector('#intensity-value').textContent = `${e.target.value}%`; });
document.querySelector('#scale').addEventListener('change', e => { const v = clamp(Number(e.target.value) || 1, .5, 2); e.target.value = v; character.scale.setScalar(v); });
document.querySelector('#grid-btn').addEventListener('click', e => { grid.visible = !grid.visible; e.currentTarget.classList.toggle('active', grid.visible); });
document.querySelector('#orbit-btn').addEventListener('click', () => { camera.position.set(4.2, 3.1, 6.2); controls.target.set(0, 1.15, 0); controls.update(); });
document.querySelector('#zoom-in').addEventListener('click', () => { zoom = Math.min(150, zoom + 10); document.querySelector('#zoom-label').textContent = `${zoom}%`; camera.position.multiplyScalar(.92); });
document.querySelector('#zoom-out').addEventListener('click', () => { zoom = Math.max(60, zoom - 10); document.querySelector('#zoom-label').textContent = `${zoom}%`; camera.position.multiplyScalar(1.08); });
document.querySelector('#background-select').addEventListener('change', e => { const colors = { studio: '#101522', midnight: '#080b16', light: '#c9cfdd' }; scene.background.set(colors[e.target.value]); });
document.querySelector('#quality-select').addEventListener('change', e => { renderer.setPixelRatio(Math.min(window.devicePixelRatio, e.target.value === 'high' ? 2 : e.target.value === 'medium' ? 1.5 : 1)); });
document.querySelector('#reset-btn').addEventListener('click', () => { if (rig.imported) { scene.remove(rig.model); buildMannequin(); document.querySelector('#model-label').textContent = 'Default mannequin'; } character.position.set(0, 0, 0); character.scale.setScalar(1); document.querySelector('#scale').value = 1; document.querySelector('#intensity').value = 100; intensity = 1; document.querySelector('#intensity-value').textContent = '100%'; duration = 8; document.querySelector('#duration').value = 8; setClip('idle'); playing = true; updatePlayButton(); });

let importedMixerAction = null;
function playImportedClip() { if (!rig.actions.length) return; const index = Object.keys(animationNames).indexOf(activeAnimation); const action = rig.actions[index % rig.actions.length]; if (importedMixerAction && importedMixerAction !== action) importedMixerAction.fadeOut(.2); importedMixerAction = action; action.reset().fadeIn(.2).play(); }
document.querySelector('#model-input').addEventListener('change', async e => {
  const file = e.target.files?.[0]; if (!file) return;
  if (!/\.(glb|gltf)$/i.test(file.name)) { alert('Please choose a .glb or .gltf model.'); return; }
  loading.textContent = 'Loading 3D model…'; loading.classList.remove('hidden');
  const url = URL.createObjectURL(file); const loader = new GLTFLoader();
  loader.load(url, gltf => {
    if (rig.imported && rig.model) scene.remove(rig.model);
    const model = gltf.scene; const box = new THREE.Box3().setFromObject(model); const size = box.getSize(new THREE.Vector3()); const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1; model.scale.setScalar(2.25 / maxDim); model.position.sub(center.multiplyScalar(2.25 / maxDim)); model.position.y += 1.12;
    scene.add(model); rig.model = model; rig.imported = true; rig.root.visible = false;
    if (gltf.animations.length) { rig.mixer = new THREE.AnimationMixer(model); rig.actions = gltf.animations.map(clip => rig.mixer.clipAction(clip)); rig.actions.forEach(a => a.enabled = true); rig.actions[0].play(); importedMixerAction = rig.actions[0]; document.querySelector('#timeline-animation').textContent = gltf.animations[0].name || 'Imported clip'; document.querySelector('#clip-label').textContent = `${gltf.animations[0].name || 'Imported clip'} · Loop`; }
    else { document.querySelector('#timeline-animation').textContent = 'Static model'; document.querySelector('#clip-label').textContent = 'No animation clips'; }
    document.querySelector('#model-label').textContent = file.name; loading.classList.add('hidden'); URL.revokeObjectURL(url);
  }, undefined, err => { console.error(err); alert('Could not load this model. Check that the GLTF file and its referenced assets are valid.'); loading.classList.add('hidden'); URL.revokeObjectURL(url); });
});

document.querySelector('#export-btn').addEventListener('click', () => {
  if (!('MediaRecorder' in window) || !renderer.domElement.captureStream) { alert('Video recording is not supported in this browser. Try a recent version of Chrome, Edge or Firefox.'); return; }
  const stream = renderer.domElement.captureStream(30); const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
  let recorder; try { recorder = new MediaRecorder(stream, { mimeType: mime }); } catch { recorder = new MediaRecorder(stream); }
  const chunks = []; const oldPlaying = playing; const oldElapsed = elapsed; playing = true; elapsed = 0; updatePlayButton();
  recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  recorder.onstop = () => { const blob = new Blob(chunks, { type: 'video/webm' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `motionforge-${activeAnimation}-${Date.now()}.webm`; link.click(); URL.revokeObjectURL(link.href); stream.getTracks().forEach(track => track.stop()); playing = oldPlaying; elapsed = oldElapsed; updatePlayButton(); document.querySelector('#export-btn').innerHTML = '<span>↓</span> Export video'; };
  recorder.start(); document.querySelector('#export-btn').textContent = 'Recording…'; setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); }, duration * 1000);
});
setClip('idle');
