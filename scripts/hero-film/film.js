import * as THREE from "three";
import { handheld, laptop, shadow } from "./devices.js";
import { ease, screens, settle } from "./screens.js";

const PORTRAIT = location.hash.includes("portrait");
const LOOP = 10;
const [W, H] = PORTRAIT ? [720, 1320] : [1600, 1000];
const mix = (a, b, k) => a + (b - a) * k;
const rad = THREE.MathUtils.degToRad;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1.5); // supersampled; the screenshot brings it back to size
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
document.body.append(renderer.domElement);
const scene = new THREE.Scene();

// ── Studio ───────────────────────────────────────────────────────────────────
// Seen only in reflections: a bright room, big soft boxes, and dark cards that
// give the metal its edges.
{
  const room = new THREE.Scene();
  // Soft boxes are brightest in the middle, which is what puts a gradient on metal.
  const c = Object.assign(document.createElement("canvas"), { width: 256, height: 256 });
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
  g.addColorStop(0, "#fff"); g.addColorStop(0.6, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const falloff = new THREE.CanvasTexture(c);
  const card = (color, power, w, h, [x, y, z]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: falloff, color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide, transparent: true }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  room.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.MeshBasicMaterial({ color: 0xb9bbc0, side: THREE.BackSide })));
  card(0xffffff, 6.5, 70, 34, [-10, 40, -18]);
  card(0xffffff, 4.2, 14, 46, [-44, 14, 14]);
  card(0xffffff, 3.2, 10, 46, [46, 12, 8]);
  card(0x101114, 1, 16, 50, [-34, 4, 38]);
  card(0x101114, 1, 16, 50, [36, 4, 36]);
  card(0x24262b, 1, 90, 30, [0, -40, 0]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, 0.02).texture;
}
// The backdrop: a paper sweep, white where the light falls.
{
  const c = Object.assign(document.createElement("canvas"), { width: 1024, height: 1024 });
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, "#f1f1f4"); g.addColorStop(0.5, "#fafafb"); g.addColorStop(0.72, "#f3f3f5"); g.addColorStop(1, "#e6e6ea");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  // A trace of noise keeps the sweep from banding once it is compressed.
  const px = ctx.getImageData(0, 0, 1024, 1024);
  let seed = 5;
  for (let i = 0; i < px.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const n = (seed % 3) - 1;
    px.data[i] += n; px.data[i + 1] += n; px.data[i + 2] += n;
  }
  ctx.putImageData(px, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  scene.background = t;
}

// ── Cast ─────────────────────────────────────────────────────────────────────
const shown = await screens();
const mark = await new THREE.TextureLoader().loadAsync("mark.png");
// mark.png carries its shape in alpha; alphaMap reads green, so flatten it.
{
  const c = Object.assign(document.createElement("canvas"), { width: mark.image.width, height: mark.image.height });
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(mark.image, 0, 0);
  mark.image = c;
  mark.needsUpdate = true;
}
const mac = laptop(shown.mac.texture, mark);
const phone = handheld({
  w: 7.2, h: 15.0, depth: 0.82, r: 1.22, border: 0.24, color: 0x6f7075, texture: shown.phone.texture,
  buttons: [[-1, 4.2, 0.7], [-1, 2.6, 1.3], [-1, 0.9, 1.3], [1, 2.4, 2.1]],
});
// The phone cut is too narrow for a tablet, so a second phone takes its place.
const tablet = PORTRAIT ? handheld({
  w: 7.2, h: 15.0, depth: 0.82, r: 1.22, border: 0.24, color: 0xc9cbcf, texture: shown.second.texture,
  buttons: [[-1, 4.2, 0.7], [-1, 2.6, 1.3], [-1, 0.9, 1.3], [1, 2.4, 2.1]],
}) : handheld({ w: 24.8, h: 17.9, depth: 0.6, r: 1.2, border: 0.82, color: 0xc9cbcf, texture: shown.tablet.texture });
scene.add(mac, phone, tablet);
// envMapIntensity only counts for a material's own map, not the scene's.
scene.traverse((o) => { if (o.userData.glass) o.material.envMap = scene.environment; });

const shadows = {
  macWide: shadow(33, 24, 0.3), macTight: shadow(30.6, 21.6, 0.07),
  phone: shadow(8, 2.4, 0.33), tablet: PORTRAIT ? shadow(8, 2.4, 0.33) : shadow(25, 4, 0.33),
};
scene.add(...Object.values(shadows));
const setShadow = (m, x, z, opacity, turn = 0, y = 0.02) => {
  m.position.set(x, y, z);
  m.rotation.z = turn;
  m.material.opacity = opacity;
};

// ── Camera ───────────────────────────────────────────────────────────────────
const camera = new THREE.PerspectiveCamera(PORTRAIT ? 30 : 24, W / H, 1, 400);
//          time  camera x, y, z        looking at x, y, z
const SHOTS = PORTRAIT ? [
  [0.0,   16,  52, 108,     0, 12.0, 0],
  [2.0,   -9,  22, 118,     0, 16.0, 0],
  [3.4,  -12,  17, 112,     0, 16.0, 0],
  [4.9,    7,  12,  66,     3, 13.2, 8],
  [5.9,    9,  12,  64,     3, 13.2, 8],
  [7.4,    3,  16, 104,     0, 15.4, 0],
  [8.4,   -3,  16, 102,     0, 15.4, 0],
] : [
  [0.0,   26,  38,  78,    -5,  8.0, 0],
  [2.0,  -16,  17,  84,    -5, 13.6, 0],
  [3.4,  -20,  13,  74,    -5, 13.4, 0],
  [4.9,   16,  12,  70,     1, 11.6, 6],
  [5.9,   20,  12,  68,     1, 11.6, 6],
  [7.4,    2,  16, 103,  -2.6, 13.4, 0],
  [8.4,   -4,  16, 101,  -2.6, 13.4, 0],
];
/** A closed, monotone curve through the shots: holds drift, nothing overshoots. */
function shot(t) {
  const n = SHOTS.length;
  let i = n - 1;
  while (SHOTS[i][0] > t) i--;
  const key = (k) => { const s = SHOTS[((k % n) + n) % n]; return [s[0] + Math.floor(k / n) * LOOP, ...s.slice(1)]; };
  const [a, b, c, d] = [key(i - 1), key(i), key(i + 1), key(i + 2)];
  const h = c[0] - b[0], u = (t - b[0]) / h;
  const slope = (l, m, r, dl, dr) => { const p = (m - l) / dl, q = (r - m) / dr; return p * q <= 0 ? 0 : (2 * p * q) / (p + q); };
  return b.slice(1).map((_, j) => {
    const [p0, p1, p2, p3] = [a, b, c, d].map((s) => s[j + 1]);
    const m1 = slope(p0, p1, p2, b[0] - a[0], h), m2 = slope(p1, p2, p3, h, d[0] - c[0]);
    return (2 * u ** 3 - 3 * u ** 2 + 1) * p1 + (u ** 3 - 2 * u ** 2 + u) * h * m1 + (3 * u ** 2 - 2 * u ** 3) * p2 + (u ** 3 - u ** 2) * h * m2;
  });
}

// ── One frame ────────────────────────────────────────────────────────────────
window.draw = (time) => {
  const t = ((time % LOOP) + LOOP) % LOOP;
  shown.draw(t);

  const [cx, cy, cz, lx, ly, lz] = shot(t);
  camera.position.set(cx, cy, cz);
  camera.lookAt(lx, ly, lz);

  const open = ease(t, 0.25, 1.9) * (1 - ease(t, 8.55, 9.85));
  mac.userData.open(open * 108);
  mac.position.set(0, mac.userData.floor, 0);
  setShadow(shadows.macWide, 0, 1.5, 0.34);
  setShadow(shadows.macTight, 0, 0.1, 0.5, 0, 0.03);

  // The phone turns in from its edge, so the metal is seen before the picture.
  const arrive = settle(t, 3.2, 5.0);
  const settleBack = ease(t, 6.0, 7.4);
  const leave = ease(t, 8.3, 9.4);
  const float = Math.sin(t * 1.4) * 0.12;
  const px = mix(mix(34, PORTRAIT ? 3.2 : 10.5, arrive), PORTRAIT ? 7.6 : 17.5, settleBack) + leave * 30;
  const pz = mix(16, 13, settleBack);
  phone.position.set(px, 9.0 + float, pz);
  phone.rotation.set(rad(-3), rad(mix(-96, 9, arrive) + mix(0, -17, settleBack) - leave * 70), rad(mix(-5, 0, arrive)));
  phone.visible = t > 3.15 && t < 9.45;
  setShadow(shadows.phone, px, pz + 0.3, phone.visible ? 0.4 * arrive * (1 - leave) : 0, -phone.rotation.y);

  const join = settle(t, 5.7, 7.5);
  const tx = mix(-62, PORTRAIT ? -7.6 : -18.5, join) - leave * 45;
  const tz = PORTRAIT ? 13 : 7;
  tablet.position.set(tx, PORTRAIT ? 9.0 - float : 9.7 - float * 0.6, tz);
  tablet.rotation.set(rad(PORTRAIT ? -3 : -6), rad(mix(70, PORTRAIT ? 14 : 19, join) + leave * 40), 0);
  tablet.visible = t > 5.65 && t < 9.45;
  setShadow(shadows.tablet, tx, tz + 0.6, tablet.visible ? 0.42 * join * (1 - leave) : 0, -tablet.rotation.y);

  renderer.render(scene, camera);
};
draw(0);
window.ready = true;
if (!navigator.webdriver) {
  const loop = (now) => { draw(now / 1000); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
