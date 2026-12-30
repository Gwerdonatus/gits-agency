// Platforms slide: websites, platforms and apps.
// Each change of page is a different physical move: a dot bursts, a box turns,
// a ball rolls away, sheets sweep up.
import { CX, CY, H, INK, L, PAPER, PEOPLE, PORTRAIT, SHAPES, W, add, film, glide, launch, mix, pages, phone, set, settle, show, site, span, tablet } from "./engine.js";

const BURST = [1.4, 2.05];
const TURN = [3.35, 4.25];
const ROLL = [6.65, 7.75];
const SWEEP = [9.95, 10.75];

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

const elowen = site("screens/elowen.webp", "Elowen Living");
elowen.act = (el, t) => { el.querySelector("img").style.transform = `translateY(${t > 90 ? 0 : -glide(span(t, 0.6, 2.1)) * 230}px)`; };
// The Elowen listings as a phone app, from the project's own photos.
const HOMES = "/public/images/elowen/";
const homesApp = { kind: "phone homes", html: `<div class="hero" style="background-image:url(${HOMES}hero-featured.webp)"><b>Elowen</b><div>Chatham, MA<small>$5,995,000</small></div></div><h4>New this week</h4><div class="pair"><img src="${HOMES}property-3.webp"><img src="${HOMES}luxury-interior.webp"></div><nav><i></i><i></i><i></i><i></i></nav><div class="island"></div>` };
const cast = {
  ...PEOPLE, ...SHAPES, elowen,
  sanmark: site("sanmark.webp", "Sanmark Luxury"),
  selo: site("selo.webp", "Selo"),
  exchange: site("blakdhut.webp", "Blakdhut Exchange"),
  dashboard: tablet("ai-spa-1.webp"),
  schedule: phone("pet-system-2.webp", 34),
  pets: phone("pet-system-3.webp", 34),
  chat: phone("ai-spa-2.webp"),
  homes: homesApp,
};

const titles = [
  { page: first, from: 0.0, to: 2.05, small: "Better", big: "Webs<span>\u0131</span>tes", inks: INK, stay: true },
  { page: blue, from: 3.85, to: 5.15, small: "Smarter", big: "Platforms", inks: PAPER },
  { page: coral, from: 7.15, to: 8.5, small: "Everyday", big: "Apps", inks: PAPER },
  { page: last, from: 10.65, to: 13.7, small: "That\u2019s", big: "GITS.", inks: INK },
];

const scenes = [
  { page: yellow, from: 1.72, to: 4.3, items: L ? [
    ["tile", 380, 380, -560, 60, 0, -12, 0.04],
    ["white", 400, 400, 555, 120, 0, 0, 0],
    ["coral", 120, 120, 250, -345, 0, 0, 0.2],
    ["sanmark", 640, 404, -420, 98, 16, 0, 0.1],
    ["selo", 520, 302, 505, -150, -16, 0, 0.16],
    ["elowen", 800, 540, 60, 20, 0, 0, 0],
    ["smile", 270, 350, 555, 185, -9, 0, 0.24, 30],
  ] : [
    ["tile", 290, 290, -240, -110, 0, -12, 0.04],
    ["white", 330, 330, 190, 250, 0, 0, 0],
    ["coral", 90, 90, 250, -270, 0, 0, 0.2],
    ["sanmark", 520, 330, -120, -215, 12, 0, 0.1],
    ["selo", 400, 232, -150, 330, 10, 0, 0.16],
    ["elowen", 610, 430, 26, 40, 0, 0, 0],
    ["smile", 250, 310, 205, 285, -9, 0, 0.22, 28],
  ] },
  { page: blue, from: 5.0, to: 7.8, items: L ? [
    ["yellow", 460, 460, -520, 110, 0, 0, 0],
    ["sky", 340, 340, 600, 180, 0, 0, 0.05],
    ["white", 110, 110, -60, -350, 0, 0, 0.2],
    ["exchange", 760, 451, 330, -40, -12, 0, 0.1],
    ["dashboard", 800, 0, -270, 50, 10, 0, 0],
    ["suit", 250, 310, 590, 215, -9, 0, 0.26, 30],
  ] : [
    ["yellow", 400, 400, 150, -170, 0, 0, 0],
    ["sky", 260, 260, -230, 270, 0, 0, 0.05],
    ["white", 84, 84, -290, -290, 0, 0, 0.2],
    ["dashboard", 600, 0, -34, -160, 8, 0, 0],
    ["exchange", 560, 333, 50, 170, -8, 0, 0.1],
    ["suit", 210, 260, -226, 310, 9, 0, 0.26, 28],
  ] },
  { page: coral, from: 8.35, to: 10.9, items: L ? [
    ["yellow", 560, 560, 330, 60, 0, 0, 0],
    ["tile", 440, 440, -400, 80, 0, 10, 0.03],
    ["white", 130, 130, 640, -270, 0, 0, 0.2],
    ["pets", 252, 536, -520, 60, 16, 0, 0.18],
    ["schedule", 272, 580, -190, 30, 8, 0, 0.09],
    ["homes", 290, 620, 150, 20, 0, 0, 0],
    ["chat", 262, 558, 500, 50, -14, 0, 0.14],
  ] : [
    ["yellow", 430, 430, 150, 130, 0, 0, 0],
    ["tile", 330, 330, -210, -130, 0, 10, 0.03],
    ["white", 96, 96, 290, -300, 0, 0, 0.2],
    ["schedule", 236, 502, -222, -50, 12, 0, 0.14],
    ["chat", 236, 502, 222, -20, -12, 0, 0.18],
    ["homes", 276, 590, 0, 80, 0, 0, 0],
  ] },
  { page: last, from: 10.4, to: 13.75, ring: true, items: L ? [
    ["yellow", 250, 250, 640, -190, 0, 0, 0],
    ["blue", 280, 280, -590, 270, 0, 0, 0.04],
    ["coral", 120, 120, 12, 372, 0, 0, 0.12],
    ["sky", 170, 170, 640, 300, 0, 0, 0.16],
    ["elowen", 400, 270, 610, -300, -14, 0, 0.0],
    ["dashboard", 390, 0, -640, 60, 16, 0, 0.05],
    ["smile", 200, 250, 300, -345, -6, 0, 0.1, 26],
    ["homes", 158, 338, 640, 60, -14, 0, 0.14],
    ["exchange", 380, 226, -400, 320, 10, 0, 0.18],
    ["sanmark", 400, 254, 455, 325, -10, 0, 0.22],
    ["suit", 190, 230, 150, 345, -4, 0, 0.26, 26],
    ["selo", 300, 180, -85, 372, 4, 0, 0.3],
  ] : [
    ["yellow", 170, 170, 40, -300, 0, 0, 0],
    ["blue", 220, 220, -260, 340, 0, 0, 0.04],
    ["sky", 130, 130, 190, 350, 0, 0, 0.1],
    ["coral", 70, 70, -330, -230, 0, 0, 0.14],
    ["elowen", 340, 224, 214, -290, -10, 0, 0.0],
    ["selo", 290, 172, -186, -280, 8, 0, 0.08],
    ["dashboard", 340, 0, -232, 250, 10, 0, 0.12],
    ["smile", 200, 250, 60, 292, 0, 0, 0.18, 24],
    ["homes", 150, 322, 262, 268, -10, 0, 0.24],
  ] },
];

await film({ length: 14, cast, titles, scenes, move });
