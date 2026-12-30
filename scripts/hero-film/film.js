const PORTRAIT = location.hash.includes("portrait");
const W = PORTRAIT ? 720 : 1600;
const H = PORTRAIT ? 1320 : 1000;
const LENGTH = 14;
// The slide's own title sits top left, so the film is centred below it.
const CX = W / 2;
const CY = H * (PORTRAIT ? 0.63 : 0.56);

const stage = document.getElementById("stage");
stage.style.width = `${W}px`;
stage.style.height = `${H}px`;

const clamp = (v) => Math.min(1, Math.max(0, v));
const span = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, x) => a + (b - a) * x;
const settle = (x) => 1 - (1 - x) ** 4;
const launch = (x) => x ** 3;
const glide = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

function add(className, html = "", parent = stage) {
  const el = document.createElement("div");
  el.className = className;
  el.innerHTML = html;
  parent.append(el);
  return el;
}

// ---------- the pages ----------

// Five full-frame pages. Each change of colour is a different physical move:
// a dot bursts, a box turns, a ball rolls away, sheets sweep up.
const BURST = [1.4, 2.05];
const TURN = [3.35, 4.25];
const ROLL = [6.65, 7.75];
const SWEEP = [9.95, 10.75];

const set = add("set");
const PAGES = ["white", "white", "coral", "blue", "yellow"].map((color) => add(`page ${color}`, "", set));
const [last, first, coral, blue, yellow] = PAGES;
const SHEETS = ["#ffd400", "#1557ff"].map((color) => {
  const el = add("sheet", "", set);
  el.style.background = color;
  return el;
});
for (const page of PAGES) page.shade = add("shade", "", page);
set.append(last); // the closing page is the top sheet
const dot = add("dot", "", first);

{
  // Fine grain: stops soft gradients from banding once they are compressed.
  const c = Object.assign(document.createElement("canvas"), { id: "grain", width: W, height: H });
  const ctx = c.getContext("2d");
  const px = ctx.createImageData(W, H);
  let seed = 7;
  for (let i = 0; i < px.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    px.data[i] = px.data[i + 1] = px.data[i + 2] = seed % 256;
    px.data[i + 3] = 255;
  }
  ctx.putImageData(px, 0, 0);
  stage.append(c);
}

// ---------- the cast ----------

const WORK = "/public/projects/blueprints/";
const photo = (src, focus = "50% 50%") => ["photo", `<img src="/public/${src}" style="object-position:${focus}">`];
const site = (src, name) => ["window", `<div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><span>${name}</span></div><img src="${src}">`];
const tablet = (src) => ["tablet", `<img src="${WORK}${src}">`];
const phone = (src, top = 0) => ["phone", `<img src="${WORK}${src}" style="top:${top}px"><div class="island"></div>`];
const shape = (color, corner) => ["shape", "", `background:${color};border-radius:${corner}`];
const TICK = '<svg width="58" height="58" viewBox="0 0 58 58"><circle cx="29" cy="29" r="29" fill="#0b0b12"/><path d="M18 30l8 8 15-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const CAST = {
  elowen: site("screens/elowen.webp", "Elowen Living"),
  sanmark: site(`${WORK}sanmark.webp`, "Sanmark Luxury"),
  selo: site(`${WORK}selo.webp`, "Selo"),
  dashboard: tablet("ai-spa-1.webp"),
  schedule: phone("pet-system-2.webp", 34),
  pets: phone("pet-system-3.webp", 34),
  curls: photo("hero/software-lead.webp", "86% 50%"),
  reader: photo("hero/software-lead2.webp", "62% 50%"),
  smile: photo("people/sarah.webp", "50% 30%"),
  scarf: photo("people/aisha.webp", "50% 25%"),
  suit: photo("people/chinedu.webp", "50% 20%"),
  ask: ["bubble", "<small>Serenity Spa</small>Hi Amara, your massage is<br>tomorrow at 2:00 PM.<br>Reply YES to confirm."],
  yes: ["bubble sent", "YES"],
  yellow: shape("#ffd400", "50%"),
  blue: shape("#1557ff", "50%"),
  tile: shape("#1557ff", "25%"),
  white: shape("#ffffff", "50%"),
  sky: shape("#8cc8ff", "50%"),
  coral: shape("#ff6b4a", "50%"),
  mint: shape("#2fd08c", "50%"),
  done: ["done", `${TICK}<div>Booking confirmed<small>Tomorrow, 2:00 PM</small></div>`],
};

// ---------- the edit ----------

const L = !PORTRAIT;
const INK = ["#0b0b12", "#0c2f9c", "#1557ff", "#3fa2ff", "#33d3a2", "#ffd400"];
const PAPER = ["#ffffff", "#ffffff", "#fff6c4", "#ffe766", "#ffd400", "#ffd400"];
const TITLES = [
  { page: first, from: 0.0, to: 1.75, small: "Better", big: "Webs<span>\u0131</span>tes", inks: INK, stay: true },
  { page: blue, from: 3.85, to: 5.15, small: "Smarter", big: "Apps", inks: PAPER },
  { page: coral, from: 7.15, to: 8.5, small: "Effortless", big: "Automation", inks: PAPER },
  { page: last, from: 10.65, to: 13.7, small: "That\u2019s", big: "GITS.", inks: INK },
];
// [cast, width, height or 0 for its own, x, y from the centre, turn y, turn z, delay, corner]
const SCENES = [
  { page: yellow, from: 1.72, to: 4.3, scroll: "elowen", items: L ? [
    ["tile", 380, 380, -560, 60, 0, -12, 0.04],
    ["white", 400, 400, 555, 120, 0, 0, 0],
    ["coral", 120, 120, 250, -345, 0, 0, 0.2],
    ["sanmark", 640, 404, -420, 78, 16, 0, 0.1],
    ["selo", 520, 302, 505, -150, -16, 0, 0.16],
    ["elowen", 800, 540, 60, 20, 0, 0, 0],
    ["smile", 270, 350, 555, 185, -9, 0, 0.24, 30],
    ["curls", 250, 300, -590, 215, 12, 0, 0.3, 30],
  ] : [
    ["tile", 290, 290, -240, -110, 0, -12, 0.04],
    ["white", 330, 330, 190, 250, 0, 0, 0],
    ["coral", 90, 90, 250, -270, 0, 0, 0.2],
    ["sanmark", 520, 330, -120, -215, 12, 0, 0.1],
    ["elowen", 610, 450, 26, 60, 0, 0, 0],
    ["smile", 260, 330, 196, 285, -9, 0, 0.22, 28],
    ["curls", 215, 250, -218, 315, 10, 0, 0.28, 28],
  ] },
  { page: blue, from: 5.0, to: 7.8, items: L ? [
    ["yellow", 560, 560, 440, -30, 0, 0, 0],
    ["sky", 300, 300, -610, 250, 0, 0, 0.05],
    ["white", 110, 110, 40, -350, 0, 0, 0.2],
    ["dashboard", 800, 0, -190, 30, 10, 0, 0],
    ["pets", 252, 536, 600, 10, -14, 0, 0.18],
    ["schedule", 272, 580, 330, 40, -6, 0, 0.1],
    ["reader", 300, 330, -600, 210, 12, 0, 0.26, 30],
  ] : [
    ["yellow", 440, 440, 130, 110, 0, 0, 0],
    ["sky", 230, 230, -250, 270, 0, 0, 0.05],
    ["white", 84, 84, 282, -290, 0, 0, 0.2],
    ["dashboard", 600, 0, -40, -190, 8, 0, 0],
    ["pets", 236, 502, 212, 90, -10, 0, 0.18],
    ["schedule", 256, 546, -30, 130, 0, 0, 0.1],
    ["reader", 230, 280, -236, 275, 10, 0, 0.26, 28],
  ] },
  { page: coral, from: 8.35, to: 10.9, items: L ? [
    ["yellow", 460, 460, 520, 70, 0, 0, 0],
    ["tile", 440, 440, -520, 90, 0, 10, 0.03],
    ["white", 130, 130, 200, -340, 0, 0, 0.2],
    ["suit", 380, 500, 490, 5, -9, 0, 0.12, 38],
    ["scarf", 430, 560, -430, 30, 9, 0, 0, 38],
    ["ask", 0, 0, -30, -130, 0, 0, 0.18],
    ["yes", 0, 0, -165, 40, 0, 0, 0.5],
    ["done", 0, 0, 300, 175, 0, 0, 0.76],
  ] : [
    ["yellow", 340, 340, 200, 230, 0, 0, 0],
    ["tile", 330, 330, -210, -130, 0, 10, 0.03],
    ["white", 96, 96, 250, -300, 0, 0, 0.2],
    ["suit", 310, 380, 170, 175, -8, 0, 0.12, 34],
    ["scarf", 370, 460, -140, -105, 8, 0, 0, 34],
    ["ask", 0, 0, 110, -80, 0, 0, 0.18],
    ["yes", 0, 0, -120, 96, 0, 0, 0.5],
    ["done", 0, 0, 24, 268, 0, 0, 0.76],
  ] },
  { page: last, from: 10.4, to: 13.75, ring: true, items: L ? [
    ["yellow", 250, 250, 640, -190, 0, 0, 0],
    ["blue", 280, 280, -590, 270, 0, 0, 0.04],
    ["coral", 120, 120, 12, 372, 0, 0, 0.12],
    ["sky", 170, 170, 640, 300, 0, 0, 0.16],
    ["elowen", 400, 270, 610, -300, -14, 0, 0.0],
    ["dashboard", 390, 0, -640, 60, 16, 0, 0.05],
    ["smile", 200, 250, 300, -345, -6, 0, 0.1, 26],
    ["schedule", 158, 338, 640, 60, -14, 0, 0.14],
    ["scarf", 210, 262, -430, 300, 10, 0, 0.18, 26],
    ["sanmark", 400, 254, 455, 325, -10, 0, 0.22],
    ["suit", 190, 230, 150, 345, -4, 0, 0.26, 26],
    ["selo", 320, 192, -120, 350, 4, 0, 0.3],
  ] : [
    ["yellow", 170, 170, 40, -300, 0, 0, 0],
    ["blue", 220, 220, -260, 340, 0, 0, 0.04],
    ["sky", 130, 130, 190, 350, 0, 0, 0.1],
    ["coral", 70, 70, -290, -262, 0, 0, 0.14],
    ["elowen", 340, 224, 214, -290, -10, 0, 0.0],
    ["scarf", 176, 206, -112, -284, 8, 0, 0.08, 24],
    ["dashboard", 340, 0, -232, 250, 10, 0, 0.12],
    ["smile", 200, 250, 60, 292, 0, 0, 0.18, 24],
    ["schedule", 150, 322, 262, 268, -10, 0, 0.24],
  ] },
];

for (const scene of SCENES) {
  scene.items = scene.items.map(([name, w, h, x, y, ry, rz, delay, corner]) => {
    const [kind, html, css = ""] = CAST[name];
    const el = add(`item ${kind}`, html, scene.page);
    el.style.cssText = css;
    // Frames are drawn at one natural size, then the whole object is scaled.
    const natural = { window: 800, tablet: 800, phone: 280 }[kind] ?? w;
    if (w) el.style.width = `${natural}px`;
    if (h) el.style.height = `${(h * natural) / w}px`;
    if (corner) el.style.borderRadius = `${corner}px`;
    return { name, el, x, y, ry, rz, delay, base: w ? w / natural : L ? 1 : 0.86 };
  });
}
for (const title of TITLES) {
  title.el = add("line", `<div class="small">${title.small}</div><div class="big">${title.big}</div>`, title.page);
  const letters = title.el.textContent.length - title.small.length;
  title.size = L ? 232 : letters > 8 ? 126 : letters > 5 ? 158 : 210;
  const [small, big] = title.el.children;
  small.style.fontSize = `${L ? 58 : 44}px`;
  small.style.color = title.inks[0];
  big.style.fontSize = `${title.size}px`;
  big.style.marginTop = `${-title.size * 0.1}px`;
}
for (const page of PAGES) page.append(page.shade);
first.append(dot);

// ---------- one frame ----------

// Colour washes in from the left and settles, then leaves the same way.
function wash(inks, p, q) {
  const band = 62; // width of the coloured edge, in percent of the word
  const at = [0, 0.18, 0.36, 0.52, 0.66, 0.82];
  const clear = `${inks[5]}00`;
  const stop = (c, x) => `${c} ${x.toFixed(2)}%`;
  if (q > 0) {
    const b = -band + q * (100 + band * 1.02);
    return `linear-gradient(90deg, ${stop(clear, b)}, ${at.map((x, i) => stop(inks[i], b + band * (1 - x))).reverse().join()})`;
  }
  const a = -band + p * (100 + band);
  return `linear-gradient(90deg, ${at.map((x, i) => stop(inks[i], a + band * x)).join()}, ${stop(clear, a + band)})`;
}

function show(el, on) {
  el.style.display = on ? "" : "none";
  return on;
}

// One side of a box as wide as the frame, turned by `deg`, stepping back as it goes.
const side = (deg, back) => `translateZ(${-W / 2 - back}px) rotateY(${deg}deg) translateZ(${W / 2}px)`;

function pages(t) {
  // 1. The dot on the i hops off, comes down and bursts into the yellow page.
  show(first, t < BURST[1]);
  if (show(yellow, t >= BURST[0] && t < TURN[1])) {
    const r = mix(dot.r * 1.1, Math.hypot(W, H), launch(span(t, ...BURST)) * 0.55 + glide(span(t, ...BURST)) * 0.45);
    yellow.style.clipPath = t < BURST[1] ? `circle(${r}px at ${dot.land[0]}px ${dot.land[1]}px)` : "none";
  }

  // 2. The box turns from yellow to blue.
  const turn = glide(span(t, ...TURN));
  const back = Math.sin(turn * Math.PI) * W * (PORTRAIT ? 0.8 : 0.45);
  yellow.style.transform = turn > 0 ? side(-90 * turn, back) : "none";
  yellow.shade.style.opacity = turn * 0.45;
  show(blue, t >= TURN[0] && t < ROLL[1]);
  blue.shade.style.opacity = (1 - turn) * 0.45;

  // 3. The blue page pulls into a ball and rolls off.
  const curl = glide(span(t, ROLL[0], ROLL[0] + 0.62));
  const run = span(t, ROLL[0] + 0.3, ROLL[1]) ** 2.1;
  const ball = Math.min(W, H) * (PORTRAIT ? 0.36 : 0.3);
  if (curl > 0) {
    const travel = run * (W / 2 + ball * 1.3);
    const zoom = mix(1, 0.72, curl);
    const r = ball / 0.72;
    const inset = [CY - r, W - CX - r, H - CY - r, CX - r].map((edge) => `${edge * curl}px`).join(" ");
    blue.style.clipPath = `inset(${inset} round ${r * curl ** 0.5}px)`;
    blue.style.transformOrigin = `${CX}px ${CY}px`;
    blue.style.transform = `translate(${travel}px, ${curl * H * 0.06}px) rotate(${(travel / ball) * (180 / Math.PI) - 14 * Math.sin(curl * Math.PI)}deg) scale(${zoom})`;
  } else {
    blue.style.clipPath = "none";
    blue.style.transformOrigin = "";
    blue.style.transform = turn < 1 ? side(90 - 90 * turn, back) : "none";
  }
  show(coral, t >= ROLL[0] && t < SWEEP[1] + 0.2);

  // 4. Curved sheets sweep up, and the last of them is the closing white page.
  coral.style.transform = `translateY(${-glide(span(t, SWEEP[0], SWEEP[1])) * H * 0.16}px)`;
  [...SHEETS, last].forEach((sheet, i) => {
    const start = SWEEP[0] + i * 0.13;
    const rise = glide(span(t, start, start + 0.8));
    const on = show(sheet, t >= start && (sheet === last || t < SWEEP[1] + 0.4));
    if (!on) return;
    const bend = Math.sin(rise * Math.PI) * 26;
    sheet.style.transform = rise < 1 ? `translateY(${(1 - rise) * 100}%)` : "none";
    sheet.style.borderRadius = rise < 1 ? `50% 50% 0 0 / ${bend}% ${bend}% 0 0` : "0";
  });
}

function hop(t) {
  const { el, size } = TITLES[0];
  const box = el.querySelector("span").getBoundingClientRect();
  const zoom = box.height / (size * 1.2102);
  const home = [box.left + box.width / 2, box.top + (0.96875 - 0.683) * size * zoom];
  const drop = span(t, 0.42, 0.72);
  const jump = span(t, 1.02, BURST[0]);
  // In with a small bounce, then up and over to the middle of the frame.
  const fall = (1 - settle(drop)) * -size * 0.7;
  dot.r = size * 0.0715 * zoom;
  dot.land = [mix(home[0], CX, glide(jump)), home[1] + fall - Math.sin(jump * Math.PI) * size * 0.75 + jump ** 2 * (CY - home[1])];
  const squash = 1 - 0.28 * Math.sin(span(t, 0.9, 1.06) * Math.PI);
  show(dot, t > 0.42 && t < BURST[1]);
  dot.style.opacity = span(t, 0.42, 0.5);
  dot.style.width = dot.style.height = `${dot.r * 2}px`;
  dot.style.background = `color-mix(in oklab, #ffd400 ${100 * span(t, 0.99, 1.04)}%, #1557ff)`;
  dot.style.transform = `translate(${dot.land[0]}px, ${dot.land[1]}px) translate(-50%, -50%) scale(${2 - squash}, ${squash})`;
}

window.draw = (time) => {
  const t = ((time % LENGTH) + LENGTH) % LENGTH;

  for (const { el, from, to, inks, stay } of TITLES) {
    if (!show(el, t >= from && t < to)) continue;
    const enter = settle(span(t, from, from + 0.9));
    const leave = stay ? 0 : span(t, to - 0.5, to);
    const zoom = 0.9 + 0.1 * enter + (0.035 * (t - from)) / (to - from) + 0.16 * launch(leave);
    el.style.transform = `translate(${CX}px, ${CY}px) translate(-50%, -50%) scale(${zoom})`;
    const [small, big] = el.children;
    small.style.opacity = settle(span(t, from + 0.04, from + 0.5)) * (1 - span(leave, 0, 0.7));
    small.style.transform = `translateY(${(1 - enter) * 26}px)`;
    big.style.backgroundImage = wash(inks, glide(span(t, from - 0.12, from + 0.95)), leave ** 1.4);
  }
  show(first, true);
  hop(Math.min(t, BURST[1]));
  pages(t);

  for (const { from, to, items, scroll, ring } of SCENES) {
    for (const { name, el, x, y, ry, rz, delay, base } of items) {
      const start = from + delay;
      if (!show(el, t >= start && t < to)) continue;
      const enter = settle(span(t, start, start + (ring ? 1.5 : 1.15)));
      const leave = ring ? launch(span(t, to - 0.6 - delay * 0.4, to - delay * 0.4)) : 0;
      const drift = (t - from) / (to - from);
      // Things arrive from the distance, then leave with the page they are on.
      const spread = (ring ? 1.5 - 0.5 * enter : 0.35 + 0.65 * enter) * (1 + 0.035 * drift) + leave * 0.6;
      const scale = base * ((ring ? 1.35 - 0.35 * enter : 0.62 + 0.38 * enter) * (1 + 0.03 * drift) + leave * 0.15);
      const lift = Math.sin((t + delay * 9) * 1.5) * 4;
      el.style.opacity = span(t, start, start + 0.12) * (1 - span(leave, 0.15, 0.95));
      el.style.transform = `translate(${CX + x * spread}px, ${CY + y * spread + lift}px) translate(-50%, -50%) perspective(1800px) rotateY(${ry * (1.9 - 0.9 * enter)}deg) rotateZ(${rz}deg) scale(${scale})`;
      if (name === scroll) el.querySelector("img").style.transform = `translateY(${-glide(span(t, from + 0.6, to - 0.5)) * 230}px)`;
    }
  }
};

await Promise.all([document.fonts.load("400 20px Inter"), document.fonts.load("500 20px Inter"), document.fonts.load("500 20px Inter", "\u0131"), document.fonts.load("600 20px Inter"),
  ...[...document.images].map((img) => img.decode())]);
window.draw(0);
window.ready = true;
if (location.hash.includes("play")) {
  const tick = (now) => { window.draw(now / 1000); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
