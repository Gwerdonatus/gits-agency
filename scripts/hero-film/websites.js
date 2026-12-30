// Platforms slide: websites, platforms and apps.
// Each change of page is a different physical move: a dot bursts, a box turns,
// a ball rolls away, icons open into apps, sheets sweep up.
import { CX, CY, H, INK, L, PAPER, PORTRAIT, SHAPES, W, add, film, glide, launch, mix, pages, photo, set, settle, show, span } from "./engine.js";
import { SITES } from "./sites.js";
import { APPS, PLATFORMS, iconHtml, iconNames } from "./apps.js";

const BURST = [1.4, 2.05];
const TOUR = [2.55, 5.4]; // from the first website to the last
const TURN = [5.7, 6.6];
const ROLL = [9.4, 10.5];
const OPEN = [11.35, 12.3];
const SWEEP = [13.9, 14.7];

const [last, first, coral, blue, yellow] = pages(["white", "white", "coral", "blue", "yellow"]);
const SHEETS = ["#ffd400", "#1557ff"].map((color) => {
  const el = add("sheet", "", set);
  el.style.background = color;
  return el;
});
set.append(last); // the closing page is the top sheet
const dot = add("dot", "", first);

// One side of a box as wide as the frame, turned by `deg`, stepping back as it goes.
const side = (deg, back) => `translateZ(${-W / 2 - back}px) rotateY(${deg}deg) translateZ(${W / 2}px)`;

function move(t) {
  goBy(t);
  openApps(t);
  hop(Math.min(t, BURST[1]));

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
  const { el, size } = titles[0];
  show(first, true); // the letters have to be on screen to be measured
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

const cast = {
  ...SHAPES, ...APPS, ...PLATFORMS, ...SITES,
  hoodie: photo("people/hoodie.webp", "50% 40%"),
  glasses: photo("people/glasses-close.webp", "45% 40%"),
  terrace: photo("people/terrace.webp", "42% 50%"),
  denim: photo("people/denim.webp", "50% 40%"),
  grey: photo("people/grey.webp", "50% 40%"),
};

const titles = [
  { page: first, from: 0.0, to: 2.05, small: "Better", big: "Webs<span>\u0131</span>tes", inks: INK, stay: true },
  { page: blue, from: 6.2, to: 7.5, small: "Smarter", big: "Platforms", inks: PAPER },
  { page: coral, from: 9.9, to: 11.5, small: "Everyday", big: "Apps", inks: PAPER },
  { page: last, from: 14.6, to: 17.65, small: "That\u2019s", big: "GITS.", inks: INK },
];

const scenes = [
  { page: yellow, from: 1.72, to: TURN[1], items: L ? [
    ["tile", 420, 420, -470, 90, 0, -12, 0.04],
    ["white", 440, 440, 470, 110, 0, 0, 0],
    ["coral", 120, 120, 330, -345, 0, 0, 0.2],
  ] : [
    ["tile", 330, 330, -200, -190, 0, -12, 0.04],
    ["white", 360, 360, 190, 220, 0, 0, 0],
    ["coral", 96, 96, 280, -340, 0, 0, 0.2],
  ] },
  { page: blue, from: 7.35, to: 10.55, items: L ? [
    ["yellow", 460, 460, -520, 110, 0, 0, 0],
    ["sky", 340, 340, 600, 180, 0, 0, 0.05],
    ["white", 110, 110, -60, -350, 0, 0, 0.2],
    ["fleet", 700, 427, 360, -100, -12, 0, 0.1],
    ["shopfront", 800, 0, -290, 40, 10, 0, 0],
    ["school", 390, 0, 505, 200, -9, 0, 0.2],
    ["denim", 226, 290, 150, 225, 0, 0, 0.3, 28],
  ] : [
    ["yellow", 400, 400, 150, -170, 0, 0, 0],
    ["sky", 260, 260, -230, 270, 0, 0, 0.05],
    ["white", 84, 84, -290, -320, 0, 0, 0.2],
    ["shopfront", 620, 0, -20, -170, 8, 0, 0],
    ["fleet", 560, 342, 60, 110, -8, 0, 0.1],
    ["school", 300, 0, 180, 320, -7, 0, 0.2],
    ["denim", 220, 270, -200, 260, 9, 0, 0.28, 28],
  ] },
  { page: coral, from: OPEN[0] + 0.1, to: SWEEP[1] + 0.2, items: L ? [
    ["yellow", 560, 560, 330, 60, 0, 0, 0],
    ["tile", 440, 440, -400, 80, 0, 10, 0.03],
  ] : [
    ["yellow", 430, 430, 150, 130, 0, 0, 0],
    ["tile", 330, 330, -210, -130, 0, 10, 0.03],
  ] },
  { page: last, from: 14.35, to: 17.7, ring: true, items: L ? [
    ["yellow", 250, 250, 640, -190, 0, 0, 0],
    ["blue", 280, 280, -590, 270, 0, 0, 0.04],
    ["coral", 120, 120, -100, 290, 0, 0, 0.12],
    ["sky", 170, 170, 640, 300, 0, 0, 0.16],
    ["dune", 390, 254, 610, -310, -14, 0, 0],
    ["aura", 290, 189, 30, 385, 0, 0, 0.3],
    ["shopfront", 380, 0, -640, 20, 16, 0, 0.05],
    ["denim", 190, 240, 300, -345, -6, 0, 0.1, 26],
    ["terrace", 190, 236, 655, 40, -12, 0, 0.14, 26],
    ["wallet", 150, 322, 470, 235, -10, 0, 0.18],
    ["indigo", 340, 221, -640, 330, 12, 0, 0.18],
    ["hoodie", 170, 210, -218, 345, 6, 0, 0.22, 26],
    ["grey", 186, 232, 270, 340, -5, 0, 0.26, 26],
    ["glasses", 150, 186, -392, 312, 0, 0, 0.3, 26],
  ] : [
    ["yellow", 170, 170, 40, -300, 0, 0, 0],
    ["blue", 220, 220, -260, 340, 0, 0, 0.04],
    ["sky", 130, 130, 190, 350, 0, 0, 0.1],
    ["denim", 176, 216, -220, -290, 8, 0, 0, 24],
    ["terrace", 176, 206, 0, -335, 0, 0, 0.05, 24],
    ["dune", 300, 195, 240, -270, -10, 0, 0.08],
    ["shopfront", 300, 0, -240, 230, 10, 0, 0.12],
    ["hoodie", 170, 210, -20, 300, 0, 0, 0.18, 24],
    ["wallet", 140, 300, 130, 330, -6, 0, 0.22],
    ["grey", 160, 200, 275, 270, -10, 0, 0.26, 24],
  ] },
];

// The websites go by one at a time, each turning to face the viewer.
// The page changes colour with them, and is yellow again for the last.
const TALL = !L;
const WASHES = [["#4fe3a6", "#2fd08c"], ["#b4dcff", "#8cc8ff"], ["#ffb3d9", "#ff8fc6"], ["#ffe04d", "#ffd400"]].map(([light, color]) => {
  const el = add("wash", "", yellow);
  el.style.background = `radial-gradient(90% 110% at 20% 0, ${light}, ${color} 60%)`;
  return el;
});
const FRAME = L ? { w: 800, h: 521, zoom: 1.1, step: 690 } : { w: 440, h: 740, zoom: 1, step: 420 };
const tour = ["dune", "aura", "indigo", "kora", "neroli"].map((name) => {
  const el = add(`item ${cast[name].kind}${TALL ? " tall" : ""}`, cast[name].html, yellow);
  el.style.width = `${FRAME.w}px`;
  el.style.height = `${FRAME.h}px`;
  return { el, act: cast[name].act };
});

function goBy(t) {
  if (t < BURST[0] || t > TURN[1]) return;
  const steps = tour.length - 1;
  const along = span(t, ...TOUR) * steps;
  const at = Math.min(steps, Math.floor(along) + glide(span(along % 1, 0.18, 1)));
  const enter = settle(span(t, 1.72, 2.9));
  WASHES.forEach((el, i) => {
    // Opens from behind the website that is on its way in.
    const p = span(at, i + 0.04, i + 0.96);
    if (!show(el, p > 0 && at < i + 2)) return;
    el.style.clipPath = p < 1 ? `circle(${p * Math.hypot(W, H) * 1.02}px at ${mix(W * 1.02, CX, p)}px ${CY}px)` : "none";
  });
  tour.forEach(({ el, act }, i) => {
    const off = i - at;
    const far = Math.min(1, Math.abs(off));
    if (!show(el, t >= 1.72 && Math.abs(off) < 1.9)) return;
    const x = Math.sign(off) * (far * FRAME.step + Math.max(0, Math.abs(off) - 1) * 420) * enter;
    const lift = Math.sin(t * 1.5 + i) * 4;
    el.style.zIndex = 5 - Math.round(Math.abs(off) * 2);
    el.style.opacity = span(t, 1.72, 1.9) * (1 - span(Math.abs(off), 1.4, 1.9));
    el.style.transform = `translate(${CX + x}px, ${CY + (L ? 12 : 0) + lift}px) translate(-50%, -50%) perspective(1800px) rotateY(${-Math.sign(off) * far * 34}deg) scale(${FRAME.zoom * (0.5 + 0.5 * enter) * (1 - 0.3 * far)})`;
    // Each one starts moving as it comes to the front.
    act(el, Math.max(0, t - (TOUR[0] + ((i - 0.75) / steps) * (TOUR[1] - TOUR[0]))));
  });
}

// The icons ring the title, then five of them open into the apps they stand for.
// [app, width, height, x, y] and where the rest drift to.
const PHONES = L ? [
  ["travel", 236, 506, -580, 78], ["wallet", 252, 540, -300, 48], ["hello", 280, 600, 0, 24], ["food", 252, 540, 300, 48], ["music", 236, 506, 580, 78],
] : [
  ["wallet", 230, 492, -226, -40], ["music", 230, 492, 226, -10], ["hello", 280, 600, 0, 80],
];
const REST = L
  ? [[-712, -262], [-452, -300], [-170, -372], [168, -378], [440, -308], [600, -318], [738, -236]]
  : [[-262, -368], [-96, -330], [84, -356], [262, -350], [296, 300], [210, 376], [-292, 232]];
const SIZE = L ? 122 : 96;
const icons = (L ? iconNames : iconNames.filter((name) => name !== "food" && name !== "travel")).map((name) => {
  const into = PHONES.find(([app]) => app === name);
  const el = add(into ? "opening" : "float", iconHtml(name), coral);
  if (into) {
    el.phone = add(`phone ${cast[name].kind.slice(6)}`, cast[name].html, el);
    el.phone.style.height = `${(into[2] * 280) / into[1]}px`;
  }
  return { el, name, into };
});
// Opening icons are spread round the ring, on the side their phone goes to.
const byAngle = (() => {
  const spots = icons.map((_, i) => ({ angle: (i / icons.length) * 2 * Math.PI - Math.PI / 2 }));
  const place = (icon, x) => {
    const free = spots.filter((spot) => !spot.icon);
    const best = free.sort((a, b) => Math.abs(Math.cos(a.angle) * W / 2 - x) - Math.abs(Math.cos(b.angle) * W / 2 - x) || a.angle - b.angle)[0];
    best.icon = icon;
    icon.angle = best.angle;
  };
  icons.filter((icon) => icon.into).forEach((icon) => place(icon, icon.into[3]));
  const rest = icons.filter((icon) => !icon.into);
  rest.forEach((icon, i) => { icon.rest = REST[i % REST.length]; icon.extra = i >= REST.length; });
  rest.forEach((icon) => place(icon, icon.rest[0]));
  return icons;
})();
// Phones sit above the loose icons, the middle one on top.
for (const [app] of PHONES) coral.append(byAngle.find((icon) => icon.name === app).el);
coral.append(byAngle.find((icon) => icon.name === "hello").el);

function openApps(t) {
  if (t < ROLL[0] || t > SWEEP[1] + 0.3) return;
  byAngle.forEach(({ el, name, angle, into, rest }, i) => {
    const pop = ROLL[0] + 0.67 + (((angle + Math.PI / 2) / (2 * Math.PI)) % 1) * 0.5;
    if (!show(el, t >= pop)) return;
    const enter = settle(span(t, pop, pop + 0.8));
    const spring = 1 + 0.16 * Math.sin(span(t, pop, pop + 0.6) * Math.PI);
    const turn = angle + (t - ROLL[1] - 0.25) * (L ? 0.16 : 0.05);
    // On phones the word fills the width, so the icons keep above and below it.
    const reach = mix(0.8, 1, enter);
    const ring = L
      ? [Math.cos(turn) * 600 * reach, Math.sin(turn) * 318 * reach]
      : [Math.cos(turn) * 262 * reach, Math.sign(Math.sin(angle)) * (178 + 160 * Math.abs(Math.sin(turn))) * reach];
    const order = into ? PHONES.indexOf(into) : i;
    const start = OPEN[0] + (into ? Math.abs(order - (L ? 2 : 1)) * 0.07 : 0.05 + order * 0.012);
    const go = glide(span(t, start, start + 0.85));
    const lift = Math.sin(t * 1.5 + i * 1.3) * 5;
    const [x, y] = into ? into.slice(3) : rest;
    const at = [mix(ring[0], x, go), mix(ring[1], y, go) + lift];
    if (!into) {
      const size = SIZE * (0.3 + 0.7 * enter) * spring * mix(1, 0.86, go);
      el.style.width = el.style.height = `${size}px`;
      el.style.transform = `translate(${CX + at[0]}px, ${CY + at[1]}px) translate(-50%, -50%) rotate(${Math.sin(t + i) * 5}deg)`;
      return;
    }
    const base = SIZE * (0.3 + 0.7 * enter) * spring;
    const w = mix(base, into[1], go);
    const h = mix(base, into[2], go ** 1.15);
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.borderRadius = `${mix(base * 0.24, (52 * into[1]) / 280, go)}px`;
    el.style.transform = `translate(${CX + at[0]}px, ${CY + at[1]}px) translate(-50%, -50%)`;
    el.firstChild.style.opacity = 1 - span(go, 0.12, 0.5);
    show(el.phone, go > 0);
    el.phone.style.transform = `scale(${w / 280})`;
    cast[name].act(el.phone, Math.max(0, t - start - 0.35));
  });
}

await film({ length: 17.95, cast, titles, scenes, move });
