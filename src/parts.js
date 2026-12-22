import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const P = (o) => o;   // material option bag; real materials are built in setQuality()
let LOW = false;
export function setQuality(low) {
  LOW = low;
  document.documentElement.classList.toggle('lite', low);
  MAT = {};
  for (const k in MATDEF) MAT[k] = low ? std(MATDEF[k]) : new THREE.MeshPhysicalMaterial(MATDEF[k]);
}
const std = (o) => { const { clearcoat, clearcoatRoughness, sheen, sheenColor, specularIntensity, ...r } = o; return new THREE.MeshStandardMaterial(r); };
export let MAT = {};
const MATDEF = {
  steel:  P({ color: 0xc6ccd4, metalness: 1, roughness: 0.13, envMapIntensity: 1.25 }),
  brushed:P({ color: 0x9ea4ab, metalness: 1, roughness: 0.34, envMapIntensity: 1.0 }),
  gold:   P({ color: 0xd8a44a, metalness: 1, roughness: 0.15, envMapIntensity: 1.6 }),
  plate:  P({ color: 0x8e949b, metalness: 1, roughness: 0.44, envMapIntensity: 1.1 }),
  gear:   P({ color: 0xc9a35a, metalness: 1, roughness: 0.22, envMapIntensity: 1.5 }),
  dial:   P({ color: 0x0a1a33, metalness: 0.35, roughness: 0.42, clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 0.9 }),
  jewel:  P({ color: 0x9e1327, metalness: 0.1, roughness: 0.05, clearcoat: 1, envMapIntensity: 2.2, emissive: 0x240308 }),
  onyx:   P({ color: 0x0a0a0b, metalness: 0.3, roughness: 0.06, clearcoat: 1 }),
  strap:  P({ color: 0x17120e, metalness: 0.05, roughness: 0.7, sheen: 0.5, sheenColor: 0x35261a }),
  stitch: P({ color: 0xbfa27a, metalness: 0, roughness: 0.85 }),
  strapBand: P({ color: 0x241a13, metalness: 0.0, roughness: 0.62, sheen: 0.4, sheenColor: 0x45311f, side: THREE.DoubleSide }),
  sapphire: P({ color: 0x9cc0ff, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.19,
    envMapIntensity: 3.0, clearcoat: 1, clearcoatRoughness: 0, depthWrite: false, side: THREE.DoubleSide })
};

export const mesh = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = true; x.receiveShadow = true; return x; };

export function gearGeo(teeth = 40, r = 0.4, depth = 0.05, tooth = 0.035, hole = 0.05) {
  const s = new THREE.Shape(); const ri = r - tooth;
  for (let i = 0; i < teeth; i++) {
    const k = Math.PI * 2 / teeth;
    const pts = [[i * k, ri], [i * k + k * .2, r], [i * k + k * .45, r], [i * k + k * .65, ri]];
    pts.forEach(([a, rad], j) => {
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
      (i === 0 && j === 0) ? s.moveTo(x, y) : s.lineTo(x, y);
    });
  }
  s.closePath();
  if (hole > 0) { const h = new THREE.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: LOW ? 1 : 2, curveSegments: LOW ? 2 : 4 });
  g.rotateX(-Math.PI / 2); g.translate(0, -depth / 2, 0);
  return g;
}
const q = (n) => (LOW ? Math.max(8, Math.round(n * 0.5)) : n);
export const cyl = (rt, rb, h, seg = 64, open = false) => new THREE.CylinderGeometry(rt, rb, h, q(seg), 1, open);
export const torus = (R, r, s = 12, t = 64, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, Math.max(6, Math.round(s * (LOW ? 0.6 : 1))), q(t), arc);

export const META = {
  strap:     { name: 'Alligator Strap',   purpose: 'Hand-stitched alligator leather that anchors the watch to the wrist and absorbs the daily pull of movement.', spec: '21 mm tapered to 18 mm · 320 lb tear strength · quick-release spring bars' },
  caseback:  { name: 'Sapphire Case Back',purpose: 'A exhibition back sealed to 100 m that protects the movement while letting its architecture be read.', spec: '316L steel · 5 ATM · sapphire window AR-coated on both faces' },
  rotor:     { name: 'Oscillating Weight',purpose: 'A gold rotor that swings with wrist motion, winding the mainspring back up without ever asking for a battery.', spec: '22k gold · 0.32 g·cm² inertia · 360° unidirectional ball bearing' },
  plate:     { name: 'Movement Mainplate',purpose: 'The chassis every bridge, jewel and arbor is anchored to; hand-beveled edges catch light across its 1.9 mm thickness.', spec: 'Rhodium-plated brass · 28.4 mm · 6 bridges · 21 ruby bearings' },
  gear:      { name: 'Gear Train',        purpose: 'A cascade of wheels that multiplies the slow unwind of the barrel to the 28,800 beating of the escape wheel.', spec: '4 wheels · 7 / 64 / 60 / 15 teeth · 8 beats per second' },
  balance:   { name: 'Balance Wheel',     purpose: 'The regulating organ: its oscillation sets the pace, and the hairspring breathes with every swing.', spec: '4 Hz · 28,800 vph · free-sprung with gold inertia weights' },
  barrel:    { name: 'Mainspring Barrel', purpose: 'The engine room — a coiled steel spring storing three days of energy in one tight rotor-shaped drum.', spec: '72 h power reserve · 0.09 mm spring · 23 jewel arbor' },
  dial:      { name: 'Sunburst Dial',     purpose: 'A hand-brushed deep-blue face with applied gold indices that turns light into a slow radial shimmer.', spec: 'Brass base · 41 mm · galvanic blue · 12 applied 18k markers' },
  hands:     { name: 'Faceted Hands',     purpose: 'Dauphine hands cut and polished by hand so a single glance tells hour, minute and second in any light.', spec: '18k gold · 0.18 mm tips · Super-LumiNova BGW9' },
  crystal:   { name: 'Sapphire Crystal',  purpose: 'A domed, double-AR-coated sapphire lens that shields the dial from keys, desks and time itself.', spec: '9 Mohs · 1.6 mm thick · 99.6% transmission · anti-reflective both sides' }
};

function handGeo(len, w, tail) {
  const s = new THREE.Shape();
  s.moveTo(0, -w * 1.4); s.lineTo(tail, w * 0.55); s.lineTo(0, w); s.lineTo(-len, 0.02);
  s.lineTo(0, -w * 0.55); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2); return g;
}

function crystal() {
  const g = new THREE.Group(); const R = 1.155, H = 0.105, pts = [];
  for (let i = 0; i <= 18; i++) { const r = R * (i / 18); pts.push(new THREE.Vector2(r, H * (1 - (r / R) ** 2))); }
  pts.push(new THREE.Vector2(R, -0.010));
  g.add(mesh(new THREE.LatheGeometry(pts, q(96)), MAT.sapphire));
  const rim = mesh(torus(R - 0.004, 0.008, 8, q(96)), MAT.steel);
  rim.rotation.x = Math.PI / 2; rim.position.y = -0.008; g.add(rim);
  return g;
}

function hands() {
  const g = new THREE.Group();
  const h = mesh(handGeo(0.60, 0.07, 0.10), MAT.gold); h.rotation.y = 0.9; h.position.y = 0.0;
  const m = mesh(handGeo(0.92, 0.05, 0.12), MAT.gold); m.rotation.y = -0.5; m.position.y = 0.03;
  const s = mesh(new THREE.BoxGeometry(0.012, 0.012, 1.05), MAT.steel); s.position.set(0, 0.055, 0.5); s.rotation.y = 0.25;
  const cap = mesh(cyl(0.06, 0.075, 0.07, 32), MAT.gold); cap.position.y = 0.04;
  const sw = mesh(new THREE.BoxGeometry(0.05, 0.035, 0.05), MAT.steel); sw.position.set(0, 0.055, 0.47);
  g.add(h, m, s, cap, sw); return g;
}

function dialTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  const g = x.createRadialGradient(256, 256, 8, 256, 256, 256);
  g.addColorStop(0, '#1d4a86'); g.addColorStop(0.45, '#0d2748'); g.addColorStop(1, '#04101f');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  x.save(); x.translate(256, 256);
  for (let i = 0; i < 360; i++) { const a = i * Math.PI / 180;
    x.strokeStyle = i % 2 ? 'rgba(180,215,255,0.09)' : 'rgba(0,0,0,0.12)';
    x.lineWidth = 1.1; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 256, Math.sin(a) * 256); x.stroke(); }
  x.strokeStyle = 'rgba(210,205,190,0.5)'; x.lineWidth = 1;
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r0 = i % 5 ? 236 : 226;
    x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * 246, Math.sin(a) * 246); x.stroke(); }
  x.restore();
  x.fillStyle = 'rgba(214,190,140,0.92)'; x.textAlign = 'center';
  x.font = '500 26px Georgia, serif'; x.fillText('A U R E L I A', 256, 104);
  x.font = '400 12px Georgia, serif'; x.fillStyle = 'rgba(214,190,140,0.7)';
  x.fillText('CALIBRE A-72 · AUTOMATIC', 256, 424);
  // skeleton opening: transparent centre so the gold movement reads through the dial
  x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(256, 256, 138, 0, Math.PI * 2); x.fill();
  x.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function dial() {
  const g = new THREE.Group();
  if (!MAT.dial.map) { MAT.dial.map = dialTexture(); MAT.dial.color.set(0xffffff); MAT.dial.transparent = true; MAT.dial.depthWrite = false; MAT.dial.needsUpdate = true; }
  g.add(mesh(cyl(1.11, 1.11, 0.035, 96), MAT.dial));
  const open = mesh(torus(0.60, 0.013, 10, 96), MAT.gold); open.rotation.x = Math.PI / 2; open.position.y = 0.022; g.add(open);
  const track = mesh(torus(1.02, 0.006, 8, 96), MAT.steel); track.rotation.x = Math.PI / 2; track.position.y = 0.022; g.add(track);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, big = i % 3 === 0;
    const mk = mesh(new THREE.BoxGeometry(big ? 0.055 : 0.03, 0.014, big ? 0.22 : 0.13), MAT.gold);
    mk.position.set(Math.sin(a) * 0.86, 0.026, Math.cos(a) * 0.86); mk.rotation.y = a; g.add(mk);
  }
  const sub = mesh(torus(0.24, 0.012, 10, 64), MAT.brushed); sub.rotation.x = Math.PI / 2; sub.position.set(0.52, 0.016, 0.30); g.add(sub);
  return g;
}

function barrel() {
  const g = new THREE.Group();
  const teeth = mesh(gearGeo(54, 0.40, 0.09, 0.03, 0.0), MAT.brushed); g.add(teeth);
  const drum = mesh(cyl(0.35, 0.35, 0.11, 64), MAT.plate); g.add(drum);
  const lid = mesh(cyl(0.34, 0.34, 0.012, 64), MAT.steel); lid.position.y = 0.06; g.add(lid);
  const hub = mesh(cyl(0.07, 0.07, 0.17, 24), MAT.steel); g.add(hub);
  const ratchet = mesh(gearGeo(26, 0.16, 0.03, 0.022, 0.03), MAT.steel); ratchet.position.y = 0.085; g.add(ratchet);
  g.userData.gear = 0.22; g.userData.axis = true; return g;
}

function balance() {
  const g = new THREE.Group();
  const wheel = mesh(torus(0.30, 0.028, 12, 80), MAT.gold); wheel.rotation.x = Math.PI / 2; g.add(wheel);
  for (let i = 0; i < 3; i++) {
    const sp = mesh(new THREE.BoxGeometry(0.025, 0.016, 0.58), MAT.gold); sp.rotation.y = i * Math.PI / 3; g.add(sp);
    const wt = mesh(cyl(0.035, 0.035, 0.05, 16), MAT.gold); wt.position.set(Math.sin(i * Math.PI / 3 + Math.PI / 2) * 0.29, 0, Math.cos(i * Math.PI / 3 + Math.PI / 2) * 0.29); wt.rotation.z = Math.PI / 2; g.add(wt);
  }
  const staff = mesh(cyl(0.022, 0.022, 0.22, 16), MAT.steel); g.add(staff);
  const pts = []; for (let i = 0; i <= (LOW ? 60 : 120); i++) { const t = i / (LOW ? 60 : 120), a = t * Math.PI * 9, r = 0.05 + t * 0.13; pts.push(new THREE.Vector3(Math.cos(a) * r, 0.07, Math.sin(a) * r)); }
  const spring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x4a6fa5 }));
  g.add(spring);
  const pallet = mesh(new THREE.BoxGeometry(0.22, 0.02, 0.06), MAT.steel); pallet.position.set(-0.34, -0.06, 0.1); pallet.rotation.y = 0.5; g.add(pallet);
  const cock = mesh(new THREE.BoxGeometry(0.5, 0.03, 0.14), MAT.brushed); cock.position.set(0.06, 0.14, 0); g.add(cock);
  const jew = mesh(cyl(0.035, 0.035, 0.025, 20), MAT.jewel); jew.position.set(0.03, 0.155, 0); g.add(jew);
  g.userData.balance = true; return g;
}

function geartrain() {
  const g = new THREE.Group();
  const spec = [[40, 0.30, 0, 0], [30, 0.21, 0.42, 0.24], [24, 0.16, 0.26, -0.44], [14, 0.11, -0.36, -0.30], [12, 0.09, -0.30, 0.32]];
  spec.forEach(([t, r, x, z], i) => {
    const w = mesh(gearGeo(t, r, 0.045, 0.026, 0.035), i % 2 ? MAT.gear : MAT.brushed);
    w.position.set(x, 0, z);
    const pin = mesh(cyl(0.02, 0.02, 0.13, 12), MAT.steel); pin.position.set(x, 0.01, z);
    const jw = mesh(cyl(0.03, 0.03, 0.02, 16), MAT.jewel); jw.position.set(x, 0.065, z);
    w.userData.gear = (i % 2 ? -1 : 1) * (1.8 - i * 0.28) * (i === 0 ? -1 : 1);
    g.add(w, pin, jw); g.userData.wheels = g.userData.wheels || []; g.userData.wheels.push(w);
  });
  const br = mesh(new THREE.BoxGeometry(0.72, 0.03, 0.10), MAT.steel); br.position.set(-0.02, 0.07, 0.02); br.rotation.y = 0.6; g.add(br);
  g.userData.gear = 0.9; return g;
}

function plate() {
  const g = new THREE.Group();
  g.add(mesh(cyl(1.07, 1.07, 0.06, 96), MAT.plate));
  const rim = mesh(torus(1.07, 0.03, 10, 96), MAT.brushed); rim.rotation.x = Math.PI / 2; g.add(rim);
  const br1 = mesh(new THREE.BoxGeometry(1.5, 0.05, 0.2), MAT.brushed); br1.position.set(0.05, 0.055, -0.42); br1.rotation.y = 0.25; g.add(br1);
  const br2 = mesh(new THREE.BoxGeometry(0.85, 0.05, 0.16), MAT.brushed); br2.position.set(-0.3, 0.055, 0.5); br2.rotation.y = -0.4; g.add(br2);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2 + 0.3;
    const j = mesh(cyl(0.04, 0.04, 0.09, 20), MAT.jewel); j.position.set(Math.cos(a) * 0.72, 0.04, Math.sin(a) * 0.72); g.add(j);
    const sc = mesh(cyl(0.035, 0.035, 0.03, 16), MAT.steel); sc.position.set(Math.cos(a + 0.45) * 0.92, 0.055, Math.sin(a + 0.45) * 0.92); g.add(sc);
  }
  return g;
}

function rotor() {
  const g = new THREE.Group();
  const s = new THREE.Shape(); s.absarc(0, 0, 1.0, 0.25, Math.PI - 0.25, false);
  s.absarc(0, 0.30, 0.30, Math.PI - 0.25, 0.25, true); s.closePath();
  const half = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: q(48) });
  half.rotateX(-Math.PI / 2); half.translate(0, 0.03, 0);
  g.add(mesh(half, MAT.gold));
  const hub = mesh(cyl(0.16, 0.2, 0.1, 40), MAT.steel); g.add(hub);
  const cap = mesh(cyl(0.07, 0.07, 0.13, 24), MAT.gold); g.add(cap);
  const weight = mesh(torus(0.93, 0.03, 10, 48, Math.PI - 0.5), MAT.gold); weight.rotation.x = Math.PI / 2; weight.rotation.z = -Math.PI / 2; weight.position.y = 0.03; g.add(weight);
  g.rotation.z = 0; g.userData.rotor = true; return g;
}

let brushMap = null;
function getBrush() {
  if (brushMap) return brushMap;
  const c = document.createElement('canvas'); c.width = 512; c.height = 4; const x = c.getContext('2d');
  for (let i = 0; i < 512; i++) { const v = 165 + ((Math.random() * 80) | 0); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, 0, 1, 4); }
  brushMap = new THREE.CanvasTexture(c); brushMap.wrapS = THREE.RepeatWrapping; brushMap.repeat.set(14, 1);
  return brushMap;
}

function caseback() {
  const g = new THREE.Group();
  // mid-case: gently domed wall, wide polished chamfer at the top (lathe profile)
  const prof = [[0.82, -0.295], [1.19, -0.295], [1.275, -0.245], [1.30, -0.19], [1.30, 0.055],
                [1.282, 0.115], [1.225, 0.165], [1.135, 0.185], [1.118, 0.185],
                [1.105, 0.165], [1.098, 0.185 - 0.16]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, q(96)), MAT.brushed.clone());
  body.material.side = THREE.DoubleSide; body.material.roughness = 0.52;
  body.material.roughnessMap = getBrush(); body.material.needsUpdate = true;
  body.castShadow = body.receiveShadow = true; g.add(body);
  // polished bezel lip that seats the crystal
  const lip = mesh(torus(1.175, 0.024, 12, q(96)), MAT.steel); lip.rotation.x = Math.PI / 2; lip.position.y = 0.183; g.add(lip);
  // fine polished line where the case flank rolls over
  const roll = mesh(torus(1.301, 0.010, 8, q(96)), MAT.steel); roll.rotation.x = Math.PI / 2; roll.position.y = 0.06; g.add(roll);
  // exhibition back: sapphire window in a polished ring
  const win = mesh(torus(0.79, 0.042, 14, q(96)), MAT.steel); win.rotation.x = Math.PI / 2; win.position.y = -0.295; g.add(win);
  const glass = mesh(cyl(0.79, 0.79, 0.016, q(64)), MAT.sapphire); glass.position.y = -0.295; g.add(glass);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.36;
    const sc = mesh(cyl(0.036, 0.036, 0.028, 12), MAT.steel);
    sc.position.set(Math.cos(a) * 1.03, -0.30, Math.sin(a) * 1.03); g.add(sc); }
  // crown at 3 o'clock with a knurled cap
  const tube = mesh(cyl(0.075, 0.075, 0.10, 16), MAT.steel); tube.rotation.z = Math.PI / 2; tube.position.set(1.34, 0.02, 0); g.add(tube);
  const crown = mesh(cyl(0.135, 0.135, 0.16, 28), MAT.steel); crown.rotation.z = Math.PI / 2; crown.position.set(1.45, 0.02, 0); g.add(crown);
  return g;
}

function leatherBand(R, yc, phi0, phi1, width, thick, segs, x0) {
  const pos = [], idx = [];
  const P = (phi, r, x) => [x, yc + Math.sin(phi) * r, Math.cos(phi) * r];
  const ang = (t) => phi0 + (phi1 - phi0) * t;
  const strip = (fn) => {
    const base = pos.length / 3;
    for (let k = 0; k <= segs; k++) for (let j = 0; j < 2; j++) { const p = fn(j, k / segs); pos.push(p[0], p[1], p[2]); }
    for (let k = 0; k < segs; k++) { const a = base + k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  };
  strip((j, t) => P(ang(t), R + thick / 2, x0 + (j ? 1 : -1) * width / 2));
  strip((j, t) => P(ang(t), R - thick / 2, x0 + (j ? 1 : -1) * width / 2));
  strip((j, t) => P(ang(t), R - thick / 2 + j * thick, x0 - width / 2));
  strip((j, t) => P(ang(t), R - thick / 2 + j * thick, x0 + width / 2));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

function strap() {
  const g = new THREE.Group();
  const R = 1.62, yc = -0.925, W = 0.64, TH = 0.075, segs = LOW ? 44 : 96, A0 = -0.55, A1 = -Math.PI - 0.55;
  g.add(mesh(leatherBand(R, yc, A0, A1, W, TH, segs, 0), MAT.strapBand));
  for (const sx of [-0.285, 0.285]) {
    g.add(mesh(leatherBand(R + TH / 2 + 0.003, yc, A0 + 0.05, A1 - 0.05, 0.028, 0.012, segs, sx), MAT.stitch));
  }
  // steel buckle riding at the back of the loop
  const buckle = mesh(new THREE.BoxGeometry(W + 0.12, 0.10, 0.34), MAT.steel);
  buckle.position.set(0, yc - R - 0.02, 0); g.add(buckle);
  return g;
}

export const EXPLODE_Y = { strap: -5.7, caseback: -4.45, rotor: -3.35, plate: -2.45, gear: -1.65, balance: -0.85, barrel: -0.05, dial: 0.85, hands: 1.75, crystal: 2.75 };
const BUILD = { crystal: [crystal, 0.325], hands: [hands, 0.315], dial: [dial, 0.295], barrel: [barrel, 0.115],
  balance: [balance, 0.15], gear: [geartrain, 0.065], plate: [plate, 0.02], rotor: [rotor, -0.08], caseback: [caseback, 0.14], strap: [strap, 0] };

export function buildWatch() {
  const root = new THREE.Group(), layers = {};
  Object.entries(BUILD).forEach(([key, [fn, baseY]]) => {
    const g = fn(); const holder = new THREE.Group(); holder.add(g);
    holder.position.y = baseY;
    if (key === 'strap') { g.userData.strap = true; }
    if (key === 'barrel') g.position.set(-0.42, 0, 0.02);
    if (key === 'balance') g.position.set(0.44, 0, 0.12);
    root.add(holder);
    layers[key] = { key, holder, body: g, baseY, explodeY: EXPLODE_Y[key] };
  });
  return { root, layers };
}

setQuality(false);
