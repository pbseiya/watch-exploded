import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';
import { buildWatch, META, MAT, setQuality } from './parts.js?v=29';

gsap.registerPlugin(ScrollTrigger);

/* ---------- quality probe: this box has no GPU (SwiftShader), so drop to a light path ---------- */
function probeGpu() {
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
    const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    return { name, soft: /swiftshader|llvmpipe|software|basic render/i.test(name) };
  } catch (e) { return { name: 'unknown', soft: false }; }
}
const GPU = probeGpu();
const SOFT = GPU.soft && !new URLSearchParams(location.search).has('hq');
const RESQ = parseFloat(new URLSearchParams(location.search).get('res') || (SOFT ? '0.62' : '1.75'));
setQuality(SOFT);

/* ---------- renderer / scene ---------- */
const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !SOFT, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(RESQ);
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.98;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.05, 80);

/* procedural studio environment for polished-steel reflections */
function makeEnv() {
  const s = new THREE.Scene();
  const box = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0x07080a, side: THREE.BackSide }));
  s.add(box);
  const panel = (w, h, x, y, z, rx, ry, color, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.material.color.multiplyScalar(k);
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); s.add(m);
  };
  panel(14, 8, 0, 9, -1.5, Math.PI / 2, 0, 0xfff6ea, 2.4);     // overhead softbox
  panel(2.4, 12, -9, 3, 1, 0, Math.PI / 2, 0x9dc0ff, 3.4);     // cool strip left
  panel(2.2, 12, 9, 2, 2, 0, -Math.PI / 2, 0xffd7a4, 3.0);    // warm strip right
  panel(10, 2.4, 0, 1, -11, 0, 0, 0xdfe8ff, 1.1);              // back rim card
  panel(6, 2, 2, -5, 8, -0.6, 0.3, 0x7f8ea8, 0.8);             // low fill
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.04).texture; pm.dispose();
  return tex;
}
scene.environment = makeEnv();

const spot = new THREE.SpotLight(0xfff4e6, 95, 30, 0.48, 0.65, 1.4);
spot.position.set(3.2, 8.5, 4.2); scene.add(spot);
const rim = new THREE.DirectionalLight(0xffd9ae, 0.75); rim.position.set(-5, 3, -6); scene.add(rim);
const key = new THREE.DirectionalLight(0xfff2e2, 0.55); key.position.set(2.5, 6, 5); scene.add(key);
const fill = new THREE.DirectionalLight(0x8fb1ff, 0.35); fill.position.set(5, 1, 3); scene.add(fill);
scene.add(new THREE.AmbientLight(0xffffff, 0.09));

/* ---------- watch ---------- */
const { root, layers } = buildWatch();
scene.add(root);

const ORDER = ['strap', 'caseback', 'rotor', 'plate', 'gear', 'balance', 'barrel', 'dial', 'hands', 'crystal'];
const MACRO = {
  strap:    { d: 11.5, el: 0.34, az: 1.50, lift: -2.15 },
  caseback: { d: 3.9, el: 0.44, az: 0.45, lift: 0 },
  rotor:    { d: 3.2, el: -0.34, az: 0.55, lift: 0 },
  plate:    { d: 3.5, el: 0.50, az: -0.5, lift: 0 },
  gear:     { d: 3.1, el: 0.52, az: 0.35, lift: 0 },
  balance:  { d: 2.5, el: 0.42, az: -0.45, lift: 0 },
  barrel:   { d: 2.8, el: 0.14, az: 0.5, lift: 0 },
  dial:     { d: 3.5, el: 0.62, az: 0.2, lift: 0.45 },
  hands:    { d: 2.0, el: 0.44, az: -0.25, lift: 0.30 },
  crystal:  { d: 3.8, el: 0.34, az: 0.42, lift: 0.35 }
};

/* ---------- smooth scroll (Lenis + ScrollTrigger) ---------- */
const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

const spacer = document.getElementById('scroll-spacer');
const HERO = 0.085, FINAL = 0.965, STEP = (FINAL - HERO) / 10;
function sizePage() {
  const h = window.innerHeight * 13.6 + 'px';
  if (spacer.style.height !== h) spacer.style.height = h;
}
sizePage();
const FORCE_P_RAW = new URLSearchParams(location.search).get('p');
let FORCE_P = FORCE_P_RAW === null ? 0 : (FORCE_P_RAW === 'auto' ? 0 : parseFloat(FORCE_P_RAW));
let p = 0;
ScrollTrigger.create({
  trigger: spacer, start: 'top top', end: 'bottom bottom',
  onUpdate: (self) => { p = FORCE_P_RAW === null ? self.progress : (FORCE_P_RAW === 'auto' ? self.progress : FORCE_P); },
  onRefresh: (self) => { p = FORCE_P_RAW === null || FORCE_P_RAW === 'auto' ? self.progress : FORCE_P; }
});

/* ---------- DOM panel ---------- */
const $ = (id) => document.getElementById(id);
const ui = { panel: $('panel'), idx: $('p-index'), name: $('p-name'), purpose: $('p-purpose'), spec: $('p-spec'),
  bar: $('progress-bar'), hint: $('hint'), hero: $('hero'), flash: $('click-flash'),
  hud: $('hud'), chips: Array.from(document.querySelectorAll('#hud span')), outro: $('outro') };
let shown = -1;
function showPanel(i) {
  if (i === shown) return;
  shown = i;
  if (i < 0) { ui.panel.classList.remove('on'); return; }
  const key = ORDER[i], m = META[key];
  ui.idx.textContent = String(i + 1).padStart(2, '0') + ' / 10';
  ui.name.textContent = m.name; ui.purpose.textContent = m.purpose; ui.spec.textContent = m.spec;
  ui.panel.classList.add('on');
}

/* ---------- explode mapping ---------- */
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function applyExplode(time) {
  const back = smooth(FINAL, 0.995, p);            // 1 while reassembling
  let lastQ = 0;
  ORDER.forEach((key, i) => {
    const L = layers[key];
    const s0 = HERO + i * STEP + STEP * 0.02;
    let q = smooth(s0, s0 + STEP * 0.30, p);
    q *= (1 - back);
    if (i === 9) lastQ = q;
    const float = q * Math.sin(time * 0.7 + i * 1.7) * 0.022;
    L.holder.position.y = L.baseY + q * (L.explodeY - L.baseY) + float;
    L.holder.rotation.y = q * (i % 2 ? 0.22 : -0.22);
  });
  return lastQ;
}

/* ---------- camera rig ---------- */
const cam = { az: 0.52, el: 0.30, d: 5.9, tx: 0, ty: 0.05, tz: 0 };
const _v = new THREE.Vector3();
const fade = (a, b, k) => (b - a) * k + a;
function mixCam(a, b, w) {
  return { az: fade(a.az, b.az, w), el: fade(a.el, b.el, w), d: fade(a.d, b.d, w),
    tx: fade(a.tx, b.tx, w), ty: fade(a.ty, b.ty, w), tz: fade(a.tz, b.tz, w) };
}
function desiredCam(time) {
  const heroSide = 1 - smooth(0, HERO * 0.9, p);   // hero: watch sits right of the headline
  let d = { az: 0.46 + time * 0.045, el: 0.72, d: 9.4 + 1.15 * heroSide, tx: -2.35 * heroSide, ty: -0.10 - 0.40 * heroSide, tz: 0 };
  if (p >= HERO && p < FINAL) {
    const raw = (p - HERO) / STEP, idx = Math.min(9, Math.floor(raw)), u = raw - idx;
    const key = ORDER[idx], m = MACRO[key], L = layers[key];
    L.body.getWorldPosition(_v);
    const w = smooth(0, 0.32, u) * (1 - smooth(0.94, 1, u));
    const target = { az: m.az + Math.sin(time * 0.35) * 0.07, el: m.el, d: m.d, tx: _v.x, ty: _v.y + m.lift, tz: _v.z };
    d = mixCam(d, target, w);
  } else if (p >= FINAL) {
    const w = smooth(FINAL, 1, p);
    d = mixCam(d, { az: 0.42, el: 0.26, d: 7.6, tx: 0, ty: 1.55, tz: 0 }, w);   // watch drops, room for the closing line
  }
  return d;
}

/* ---------- mechanical click (WebAudio, no assets) ---------- */
let audio = null;
function playClick() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext; audio = audio || new AC();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime, sr = audio.sampleRate;
    const buf = audio.createBuffer(1, Math.floor(sr * 0.04), sr), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 7);
    const src = audio.createBufferSource(); src.buffer = buf;
    const bp = audio.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 5;
    const g = audio.createGain(); g.gain.setValueAtTime(0.42, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    src.connect(bp).connect(g).connect(audio.destination); src.start(t);
    const o = audio.createOscillator(), og = audio.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.08);
    og.gain.setValueAtTime(0.45, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(og).connect(audio.destination); o.start(t); o.stop(t + 0.11);
  } catch (e) { /* audio is a bonus, never fatal */ }
}

/* ---------- moving parts ---------- */
const spinners = [];
layers.gear.body.userData.wheels.forEach((w) => { w.userData.spin = w.userData.gear || 0.8; spinners.push(w); });
layers.barrel.body.children.forEach((c) => {
  if (c.geometry && c.geometry.type === 'ExtrudeGeometry') { c.userData.spin = 0.55; spinners.push(c); }
});

const clock = new THREE.Clock();
let shake = 0, clicked = false;
function loop() {
  const dt = Math.min(0.34, clock.getDelta()), time = clock.elapsedTime;

  const heroW = 1 - smooth(0, HERO * 0.9, p);
  root.rotation.y = heroW * (time * 0.26 + 0.35);
  applyExplode(time);

  spinners.forEach((w) => { w.rotation.y += dt * w.userData.spin; });
  layers.balance.body.rotation.y = Math.sin(time * Math.PI * 4.0) * 1.05;
  layers.rotor.body.rotation.y = Math.sin(time * 0.5) * 0.95 + 0.4;
  const hb = layers.hands.body;
  hb.children[0].rotation.y -= dt * 0.06; hb.children[1].rotation.y -= dt * 0.5;

  let panelIdx = -1;
  if (p >= HERO && p < FINAL) {
    const raw = (p - HERO) / STEP, idx = Math.floor(raw), u = raw - idx;
    if (u > 0.30 && u < 0.97) panelIdx = Math.min(9, idx);
  }
  showPanel(panelIdx);
  ui.hud.classList.toggle('on', p > HERO * 0.55 && p < FINAL + 0.01);
  if (shown !== ui._hl) { ui._hl = shown; ui.chips.forEach((c, j) => c.classList.toggle('cur', j === shown)); }
  ui.bar.style.width = (p * 100).toFixed(1) + '%';
  ui.hero.style.opacity = String(1 - smooth(0, HERO * 0.55, p));
  ui.hint.style.opacity = p > 0.015 ? '0' : '1';

  const back = smooth(FINAL, 0.995, p);
  if (back > 0.8 && !clicked) {
    clicked = true; playClick(); shake = 0.055;
    gsap.fromTo(ui.flash, { opacity: 0 }, { opacity: 1, duration: 0.09, yoyo: true, repeat: 1, ease: 'power2.out' });
  }
  if (p < FINAL - 0.03) clicked = false;
  ui.outro.classList.toggle('on', back > 0.72);

  const want = desiredCam(time), k = 1 - Math.exp(-3.4 * dt);
  for (const key in cam) cam[key] += (want[key] - cam[key]) * k;
  const aspect = window.innerWidth / window.innerHeight;
  const dfit = cam.d * Math.max(1, 1.02 / aspect);
  const el = cam.el, az = cam.az;
  camera.position.set(
    cam.tx + Math.sin(az) * Math.cos(el) * dfit,
    cam.ty + Math.sin(el) * dfit + shake * Math.sin(time * 95),
    cam.tz + Math.cos(az) * Math.cos(el) * dfit
  );
  camera.lookAt(cam.tx, cam.ty, cam.tz);
  shake *= Math.exp(-6 * dt);

  renderer.render(scene, camera);
}
gsap.ticker.add(loop);

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  sizePage();
  ScrollTrigger.refresh();
});

/* ---------- diagnostics (?diag in URL): FPS + GL renderer shown in the tab title ---------- */
if (location.search.includes('diag')) {
  const gl = renderer.getContext();
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = GPU.name || 'unknown';
  let n = 0, t0 = performance.now();
  gsap.ticker.add(() => {
    n++; const t = performance.now();
    if (t - t0 > 600) {
      const fps = (n / (t - t0) * 1000).toFixed(1);
      document.title = `${document.visibilityState}/${document.hasFocus() ? 'focus' : 'blur'} FPS ${fps} | dpr ${renderer.getPixelRatio().toFixed(2)} | ${renderer.info.render.triangles} tri | ${renderer.info.render.calls} calls | ${gpu}`;
      n = 0; t0 = t;
    }
  });
}
