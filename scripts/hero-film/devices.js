// Three generic devices, modelled in centimetres and built from code.
import * as THREE from "three";

function rounded(w, h, r) {
  const s = new THREE.Shape();
  const x = w / 2, y = h / 2;
  // Slightly squarer than a circle: continuous curvature reads as machined.
  const k = r * 0.42;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y).bezierCurveTo(x - k, -y, x, -y + k, x, -y + r);
  s.lineTo(x, y - r).bezierCurveTo(x, y - k, x - k, y, x - r, y);
  s.lineTo(-x + r, y).bezierCurveTo(-x + k, y, -x, y - k, -x, y - r);
  s.lineTo(-x, -y + r).bezierCurveTo(-x, -y + k, -x + k, -y, -x + r, -y);
  return s;
}

/** A slab centred on the origin, face towards +z. */
function slab(w, h, depth, r, bevel, material) {
  const g = new THREE.ExtrudeGeometry(rounded(w - bevel * 2, h - bevel * 2, r - bevel), {
    depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 20,
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return new THREE.Mesh(g, material);
}

/** A flat rounded face whose UVs run 0–1 across its own bounds. */
function face(w, h, r, material) {
  const g = new THREE.ShapeGeometry(rounded(w, h, r), 20);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return new THREE.Mesh(g, material);
}

const metal = (color, roughness) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });
const black = new THREE.MeshStandardMaterial({ color: 0x050506, metalness: 0, roughness: 0.28 });

/** The picture, plus a sheet of glass that only adds reflections. */
function display(w, h, r, texture, shine) {
  const g = new THREE.Group();
  g.add(face(w, h, r, new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })));
  const glass = face(w, h, r, new THREE.MeshStandardMaterial({
    color: 0x000000, metalness: 0, roughness: 0.06, envMapIntensity: shine,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  glass.userData.glass = true; // film.js gives it its own copy of the studio
  glass.position.z = 0.012;
  g.add(glass);
  return g;
}

/** Bead-blasted finish: barely visible, but it stops metal looking like plastic. */
function grain() {
  const c = Object.assign(document.createElement("canvas"), { width: 256, height: 256 });
  const ctx = c.getContext("2d");
  const px = ctx.createImageData(256, 256);
  let seed = 11;
  for (let i = 0; i < px.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    px.data[i] = px.data[i + 1] = px.data[i + 2] = 118 + (seed % 20);
    px.data[i + 3] = 255;
  }
  ctx.putImageData(px, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(0.35, 0.35); // extrude UVs are in centimetres
  return t;
}

/** Black paint whose opacity comes from `paint(ctx, w, h)`; used for baked shading. */
function shade(w, d, paint) {
  const c = Object.assign(document.createElement("canvas"), { width: 1024, height: Math.round((1024 * d) / w) });
  paint(c.getContext("2d"), c.width, c.height);
  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 16;
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
}

export function laptop(texture, mark) {
  const W = 31.2, D = 22.1, T = 1.12, R = 1.25;
  const aluminium = metal(0xe3e4e7, 0.36);
  aluminium.bumpMap = grain();
  aluminium.bumpScale = 0.18;
  const group = new THREE.Group();

  const base = new THREE.Group();
  const body = slab(W, D, T, R, 0.16, aluminium);
  body.rotation.x = -Math.PI / 2;
  base.add(body);

  const top = T / 2 + 0.004;
  const flat = (mesh, x, y, z) => { mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, y, z); base.add(mesh); return mesh; };
  flat(face(27.4, 10.9, 0.5, new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.75, metalness: 0.2 })), 0, top, -3.6);
  const pad = metal(0xcdcfd2, 0.42);
  flat(face(13.3, 8.1, 0.55, new THREE.MeshStandardMaterial({ color: 0x9c9ea2, metalness: 1, roughness: 0.5 })), 0, top, 6.15);
  flat(face(13.24, 8.04, 0.52, pad), 0, top + 0.003, 6.15);

  // Keys: real rows and widths, so the light catches them like a keyboard.
  const keyMaterial = new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: 0.5 });
  const rows = [
    [14, 0.95, []], [14, 1.62, [[13, 1.55]]], [14, 1.62, [[0, 1.55]]], [13, 1.62, [[0, 1.85], [12, 1.85]]],
    [12, 1.62, [[0, 2.35], [11, 2.35]]], [8, 1.62, [[3, 5.6], [2, 1.25], [4, 1.25]]],
  ];
  const LEGENDS = [
    ["esc", "", "", "", "", "", "", "", "", "", "", "", "", ""],
    ["`", ..."1234567890-=", "delete"],
    ["tab", ..."QWERTYUIOP[]\\"],
    ["caps", ..."ASDFGHJKL;'", "return"],
    ["shift", ..."ZXCVBNM,./".split(""), "shift"],
    ["fn", "control", "option", "", "option", "\u2190", "\u2195", "\u2192"],
  ];
  const legends = [];
  let z = -8.55;
  let row = 0;
  for (const [count, depth, wide] of rows) {
    const weights = Array.from({ length: count }, (_, i) => wide.find(([k]) => k === i)?.[1] ?? 1);
    const gap = 0.24;
    const unit = (26.7 - gap * (count - 1)) / weights.reduce((a, b) => a + b);
    let x = -13.35;
    let col = 0;
    for (const w of weights) {
      const key = slab(unit * w, depth, 0.14, 0.2, 0.04, keyMaterial);
      key.rotation.x = -Math.PI / 2;
      key.position.set(x + (unit * w) / 2, top + 0.05, z + depth / 2);
      base.add(key);
      legends.push([LEGENDS[row][col] ?? "", x + (unit * w) / 2, z + depth / 2]);
      col += 1;
      x += unit * w + gap;
    }
    z += depth + gap;
    row += 1;
  }
  const print = shade(28, 12, (ctx, w, h) => {
    ctx.fillStyle = "rgba(255,255,255,.82)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const [text, kx, kz] of legends) {
      ctx.font = `400 ${text.length > 1 ? 11 : 19}px Inter`;
      ctx.fillText(text, (kx / 28 + 0.5) * w, ((kz + 3.6) / 12 + 0.5) * h);
    }
  });
  flat(print, 0, top + 0.13, -3.6);

  // What an open lid does to the deck: darker towards the hinge, and the
  // keyboard well sinks a little at its edges.
  const occlusion = shade(W - 1.4, D - 1.4, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(10,12,16,.55)");
    g.addColorStop(0.1, "rgba(10,12,16,.26)");
    g.addColorStop(0.45, "rgba(10,12,16,.08)");
    g.addColorStop(1, "rgba(10,12,16,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 20);
    ctx.fill();
  });
  flat(occlusion, 0, top + 0.002, 0);
  // Finger notch at the front edge.
  const notch = slab(5.2, 0.5, 0.26, 0.2, 0.04, metal(0x8d8f93, 0.5));
  notch.position.set(0, T / 2 - 0.1, D / 2 - 0.09);
  base.add(notch);
  group.add(base);

  // Lid, hung from the back edge. 0° is closed, 110° is open.
  const hinge = new THREE.Group();
  hinge.position.set(0, T / 2 + 0.05, -D / 2 + 0.35);
  const lid = new THREE.Group();
  const LID = 0.46;
  const LH = 21.7;
  lid.position.set(0, LH / 2, 0);
  lid.add(slab(W, LH, LID, R, 0.14, aluminium));
  const bezel = face(W - 0.3, LH - 0.3, R - 0.12, black);
  bezel.position.z = LID / 2 + 0.004;
  lid.add(bezel);
  const screen = display(W - 1.15, LH - 1.7, 0.55, texture, 0.12);
  screen.position.set(0, 0.22, LID / 2 + 0.012);
  lid.add(screen);
  const logo = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 4.06),
    new THREE.MeshStandardMaterial({ color: 0x55575b, metalness: 1, roughness: 0.12, alphaMap: mark, transparent: true }),
  );
  logo.rotation.y = Math.PI;
  logo.rotation.z = Math.PI; // reads upright from the front while the lid is shut
  logo.position.z = -LID / 2 - 0.01;
  lid.add(logo);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, W - 5, 24), metal(0x3a3b3e, 0.5));
  barrel.rotation.z = Math.PI / 2;
  hinge.add(barrel, lid);
  group.add(hinge);

  group.userData.open = (degrees) => {
    hinge.rotation.x = Math.PI / 2 - THREE.MathUtils.degToRad(degrees);
  };
  group.userData.floor = T / 2 + 0.1;
  return group;
}

/** A phone or tablet: metal band, glass front, picture inset by `border`. */
export function handheld({ w, h, depth, r, border, color, texture, shine = 0.12, buttons = [] }) {
  const group = new THREE.Group();
  group.add(slab(w, h, depth, r, 0.1, metal(color, 0.3)));
  for (const back of [1, -1]) {
    const glass = face(w - 0.16, h - 0.16, r - 0.08, back === 1 ? black : new THREE.MeshStandardMaterial({ color: 0x2b2c2f, roughness: 0.35, metalness: 0.1 }));
    glass.position.z = back * (depth / 2 + 0.006);
    if (back < 0) glass.rotation.y = Math.PI;
    group.add(glass);
  }
  const screen = display(w - border * 2, h - border * 2, r - border * 0.9, texture, shine);
  screen.position.z = depth / 2 + 0.014;
  group.add(screen);
  for (const [side, y, length] of buttons) {
    const button = slab(0.26, length, 0.3, 0.12, 0.05, metal(color, 0.24));
    button.position.set((side * w) / 2, y, 0);
    group.add(button);
  }
  return group;
}

/** A soft contact shadow: a blurred dark patch lying on the floor. */
export function shadow(w, d, softness) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  const pad = 512 * softness;
  ctx.filter = `blur(${pad * 0.42}px)`;
  ctx.fillStyle = "#000";
  ctx.fillRect(pad, pad, 512 - pad * 2, 512 - pad * 2);
  const texture = new THREE.CanvasTexture(c);
  const spread = 1 / (1 - softness * 2);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w * spread, d * spread),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
