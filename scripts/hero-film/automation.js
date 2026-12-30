// Automation slide: one enquiry handled end to end.
// Each change of page is something automation does: a reply being typed, a
// calendar flipping over, a switch turning on, a document being sent.
import { CX, CY, H, INK, L, PAPER, PEOPLE, SHAPES, W, add, bubble, clamp, film, glide, launch, mix, pages, set, settle, show, span } from "./engine.js";
import { iconHtml } from "./apps.js";

const TYPING = [1.0, 2.1];
const TILES = [3.85, 4.9];
const SWITCH = [11.35, 12.7];
const SEND = [15.6, 16.6];
const LENGTH = 19.45;

const [last, first, blue, yellow, green] = pages(["white", "white", "blue", "yellow", "green"]);
const YELLOW = "radial-gradient(90% 110% at 20% 0, #ffe04d, #ffd400 60%)";
const px = (...n) => n.map((v) => `${v.toFixed(2)}px`).join(" ");
// A page cut down to a rounded box: centre, size, corner.
const cut = (x, y, w, h, r) => `inset(${px(y - h / 2, W - x - w / 2, H - y - h / 2, x - w / 2)} round ${r}px)`;

// ---------- 1. a reply being typed ----------

const typing = add("typing", "<i></i><i></i><i></i>", set);
const TYPE = L ? { x: CX + 330, y: CY - 215, w: 210, h: 118 } : { x: CX + 190, y: CY - 175, w: 150, h: 86 };
typing.style.cssText = `width:${TYPE.w}px;height:${TYPE.h}px`;

function type(t) {
  const pop = settle(span(t, TYPING[0], TYPING[0] + 0.35));
  const grow = span(t, 1.55, TYPING[1]);
  const g = launch(grow) * 0.5 + glide(grow) * 0.5;
  show(first, t < TYPING[1]);
  if (show(typing, t >= TYPING[0] && t < TYPING[1])) {
    typing.style.transform = `translate(${TYPE.x}px, ${TYPE.y}px) translate(-50%, -50%) scale(${pop * (1 + g * 1.5)})`;
    typing.style.opacity = 1 - span(g, 0.05, 0.3);
    [...typing.children].forEach((dot, i) => {
      dot.style.transform = `translateY(${-Math.max(0, Math.sin((t - TYPING[0]) * 11 - i * 0.9)) * TYPE.h * 0.13}px)`;
    });
  }
  if (!show(blue, t >= TYPING[0] && t < TILES[1] + 0.1)) return;
  const w = mix(TYPE.w * pop, W * 1.3, g);
  const h = mix(TYPE.h * pop, H * 1.3, g);
  blue.style.clipPath = t < TYPING[1] ? cut(mix(TYPE.x, CX, g), mix(TYPE.y, H / 2, g), w, h, Math.min(w, h) * mix(0.5, 0.12, g)) : "none";
}

// ---------- 2. a calendar flipping over ----------

const COLS = L ? 8 : 4;
const ROWS = L ? 5 : 8;
const tiles = Array.from({ length: COLS * ROWS }, (_, i) => {
  const [c, r] = [i % COLS, Math.floor(i / COLS)];
  const [w, h] = [W / COLS, H / ROWS];
  const el = add("flap", "", set);
  el.style.cssText = `left:${c * w}px;top:${r * h}px;width:${w + 1}px;height:${h + 1}px;background:${YELLOW} ${-c * w}px ${-r * h}px / ${W}px ${H}px`;
  return { el, late: (c + r) / (COLS + ROWS - 2) };
});

function flip(t) {
  const during = t >= TILES[0] && t < TILES[1];
  for (const { el, late } of tiles) {
    const start = TILES[0] + late * 0.5;
    if (!show(el, during && t >= start)) continue;
    const turn = 1 - (1 - span(t, start, start + 0.55)) ** 2.4;
    el.style.transform = `perspective(900px) rotateX(${90 * (1 - turn)}deg)`;
    el.style.filter = `hue-rotate(${-18 * (1 - turn)}deg) brightness(${0.84 + 0.16 * turn})`;
  }
  show(yellow, t >= TILES[1] && t < SWITCH[1]);
}

// ---------- 3. a switch turning on ----------

const veil = add("veil", "", yellow);
const knob = add("knob", "", set);
const PILL = L ? { w: 640, h: 300 } : { w: 500, h: 236 };
const GAP = PILL.h * 0.09;

function flick(t) {
  const shrink = glide(span(t, SWITCH[0], SWITCH[0] + 0.45));
  const slide = glide(span(t, SWITCH[0] + 0.48, SWITCH[0] + 0.82));
  const fill = span(t, SWITCH[0] + 0.86, SWITCH[1]);
  const grow = launch(fill) * 0.45 + glide(fill) * 0.55;
  const press = 1 + 0.04 * Math.sin(slide * Math.PI);
  const w = PILL.w * press;
  veil.style.opacity = span(shrink, 0.1, 0.55);
  yellow.style.clipPath = shrink > 0 ? cut(CX, mix(H / 2, CY, shrink), mix(W, w, shrink), mix(H, PILL.h, shrink), (PILL.h / 2) * shrink) : "none";

  const size = PILL.h - GAP * 2;
  const reach = (PILL.w - PILL.h) / 2;
  const kx = CX + mix(-reach, reach, slide);
  if (show(knob, t >= SWITCH[0] + 0.2 && t < SWITCH[1])) {
    const pop = settle(span(t, SWITCH[0] + 0.24, SWITCH[0] + 0.5)) * (1 - glide(span(fill, 0.1, 0.75)));
    // Squashes a little while it travels, like the real thing.
    knob.style.width = `${size * (1 + 0.2 * Math.sin(slide * Math.PI))}px`;
    knob.style.height = `${size}px`;
    knob.style.transform = `translate(${kx}px, ${CY}px) translate(-50%, -50%) scale(${pop})`;
  }

  if (!show(green, slide > 0 && t < SEND[1])) return;
  if (t >= SWITCH[1]) { green.style.clipPath = "none"; return; }
  if (grow > 0) {
    green.style.clipPath = cut(CX, mix(CY, H / 2, grow), mix(w, W * 1.25, grow), mix(PILL.h, H * 1.25, grow), mix(PILL.h / 2, H * 0.3, grow));
    return;
  }
  // Colour follows the knob across.
  const left = CX - w / 2;
  const right = mix(left + PILL.h, CX + w / 2, slide);
  green.style.clipPath = cut((left + right) / 2, CY, right - left, PILL.h, PILL.h / 2);
}

// ---------- 4. a document being sent ----------

const sheet = add("veil", "", green);
const crease = add("crease", "", green);
// The page's four corners, and where they go on the plane.
const CORNERS = [[0, 0], [W, 0], [W, H], [0, H]];
const size = L ? 21 : 17;
const PLANE = [[-10, -3], [11, -10], [4, 11], [0, 1]].map(([x, y]) => [CX + x * size, CY + y * size]);

function send(t) {
  const fold = glide(span(t, SEND[0], SEND[0] + 0.5));
  const fly = span(t, SEND[0] + 0.5, SEND[1]) ** 2.2;
  sheet.style.opacity = span(fold, 0.05, 0.5);
  crease.style.opacity = span(fold, 0.55, 1);
  if (fold === 0) { green.style.transform = "none"; return; }
  const at = PLANE.map(([x, y], i) => [mix(CORNERS[i][0], x, fold), mix(CORNERS[i][1], y, fold)]);
  const poly = (points) => `polygon(${points.map((p) => px(...p)).join()})`;
  green.style.clipPath = poly(at);
  crease.style.clipPath = poly([at[1], at[2], at[3]]);
  const wind = Math.sin(span(t, SEND[0] + 0.4, SEND[0] + 0.72) * Math.PI) * -40; // leans back, then goes
  green.style.transformOrigin = `${CX}px ${CY}px`;
  green.style.transform = `translate(${wind + fly * W * 0.95}px, ${-wind * 0.5 - fly * H * 0.95}px) rotate(${fly * -10}deg) scale(${1 - fly * 0.25})`;
}

// ---------- the cast ----------

const icon = (path, color) => `<span class="icon" style="background:${color}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg></span>`;
const SEND_ICON = '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>';
const DOC_ICON = '<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"/>';
const CHART_ICON = '<path d="M5 20v-7M12 20V5M19 20v-10"/>';
const BELL_ICON = '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>';
const MOON_ICON = '<path fill="#ffd400" stroke="#ffd400" d="M20 14.5A8.5 8.5 0 119.5 4a7 7 0 0010.5 10.5z"/>';
const MOON = '<svg width="30" height="30" viewBox="0 0 24 24" fill="#ffd400"><path d="M20 14.5A8.5 8.5 0 119.5 4a7 7 0 0010.5 10.5z"/></svg>';
const note = (path, color, text, detail) => ({ kind: "note", html: `${icon(path, color)}<div>${text}<small>${detail}</small></div>` });

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
// How the booking goes, in seconds after the phone appears.
const CHAT = { ask: 0.35, typing: 0.8, offer: 1.25, tap: 2.2, booked: 2.65, fly: 2.8, land: 3.4 };
// day, row, rows tall, colour, when it lands, what it says
const NEW = "#1557ff";
const SLOTS = [[0, 0, 1, "#d9e6ff", 0.25], [2, 1, 1, "#d9e6ff", 0.33], [4, 0, 2, "#ffe9d9", 0.41], [1, 2, 1, "#d8f5e7", 0.49], [0, 3, 1, "#ffe9d9", 0.57], [2, 3, 1, "#d8f5e7", 0.65], [3, 1, 1, NEW, CHAT.land, "10:00<br>Haircut"], [1, 0, 1, NEW, 4.25, "9:30<br>Colour"], [3, 3, 1, NEW, 4.45, "4:00<br>Trim"], [4, 2, 1, NEW, 4.65, "2:30<br>Braids"]];
const calendar = {
  kind: "card calendar",
  html: `<header><b>This week</b><span>Auto-booking on</span></header><div class="days">${DAYS.map((d) => `<i>${d}</i>`).join("")}</div><div class="grid">${SLOTS.map(([d, r, n, c, , text = ""]) => `<div class="slot" style="left:${d * 20}%;top:${r * 25}%;height:${n * 25}%"><u style="background:${c}">${text}</u></div>`).join("")}</div>`,
  act: (el, t) => el.querySelectorAll("u").forEach((slot, i) => {
    const at = SLOTS[i][4];
    const land = settle(span(t, at, at + 0.35));
    slot.style.opacity = clamp(land * (at === CHAT.land ? 9 : 3));
    slot.style.transform = `scale(${at === CHAT.land ? 1 + 0.14 * Math.sin(span(t, at, at + 0.35) * Math.PI) : 0.6 + 0.4 * land})`;
  }),
};

// The customer's side: a question, three times to choose from, one tap.
const TIMES = ["Wed 2:00", "Thu 10:00", "Fri 4:30"];
const booking = {
  kind: "phone app-booking",
  html: `<header>${iconHtml("calendar")}<div>Glow Studio<small>Replies in seconds</small></div></header><div class="talk">
    <p class="me">Hi! Can I get a haircut this week?</p><p class="wait"><i></i><i></i><i></i></p>
    <div class="offer"><p>Of course! Pick a time that suits you:</p><div>${TIMES.map((time) => `<b>${time}</b>`).join("")}</div></div>
    <div class="yes"><svg viewBox="0 0 58 58"><circle cx="29" cy="29" r="29" fill="#10ab6c"/><path d="M18 30l8 8 15-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><div>You\u2019re booked!<small>Thursday, 10:00 AM</small></div></div></div><footer>Message</footer><div class="touch"></div><div class="island"></div>`,
  act: (el, t) => {
    const come = (selector, at) => {
      const node = el.querySelector(selector);
      const p = settle(span(t, at, at + 0.4));
      node.style.opacity = span(t, at, at + 0.12);
      node.style.transform = `translateY(${(1 - p) * 26}px) scale(${0.86 + 0.14 * p})`;
      return node;
    };
    come(".me", CHAT.ask);
    const wait = come(".wait", CHAT.typing);
    if (t > CHAT.offer) wait.style.opacity = 0;
    [...wait.children].forEach((dot, i) => { dot.style.transform = `translateY(${-Math.max(0, Math.sin(t * 13 - i * 0.9)) * 5}px)`; });
    come(".offer", CHAT.offer);
    come(".yes", CHAT.booked);
    const tap = span(t, CHAT.tap - 0.3, CHAT.tap + 0.35);
    el.querySelectorAll(".offer b").forEach((time, i) => {
      const p = settle(span(t, CHAT.offer + 0.15 + i * 0.09, CHAT.offer + 0.5 + i * 0.09));
      const chosen = i === 1 && t >= CHAT.tap;
      time.style.opacity = p * (t >= CHAT.tap && i !== 1 ? 0.4 : 1);
      time.style.scale = 0.7 + 0.3 * p - (i === 1 ? 0.07 * Math.sin(span(t, CHAT.tap - 0.08, CHAT.tap + 0.2) * Math.PI) : 0);
      time.style.background = chosen ? "#1557ff" : "";
      time.style.color = chosen ? "#fff" : "";
    });
    const touch = el.querySelector(".touch");
    touch.style.opacity = Math.sin(tap * Math.PI) * 0.5;
    touch.style.scale = 1.7 - 0.9 * settle(span(tap, 0, 0.5)) + 0.6 * span(tap, 0.55, 1);
  },
};
// The chosen time, on its way from the chat to the calendar.
const flyer = {
  kind: "flyer", html: "10:00",
  act: (el, t) => {
    const p = glide(span(t, CHAT.fly, CHAT.land));
    const from = el.parentNode.querySelectorAll(".offer b")[1].getBoundingClientRect();
    const to = el.parentNode.querySelectorAll(".slot u")[6].getBoundingClientRect();
    const on = t >= CHAT.fly && t < CHAT.land + 0.02;
    el.style.opacity = on ? 1 : 0;
    el.style.width = `${mix(from.width, to.width, p)}px`;
    el.style.height = `${mix(from.height, to.height, p)}px`;
    const [x, y] = [mix(from.left + from.width / 2, to.left + to.width / 2, p), mix(from.top + from.height / 2, to.top + to.height / 2, p) - Math.sin(p * Math.PI) * 150];
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${Math.sin(p * Math.PI) * 9}deg) scale(${1 + 0.35 * Math.sin(p * Math.PI)})`;
  },
};

const FIELDS = [["Supplier", "Northside Supplies"], ["Invoice no.", "2048"], ["Total", "$480.00"], ["Due", "Friday"]];
const invoice = {
  kind: "card invoice",
  html: `<b>Invoice</b>${FIELDS.map(([k, v]) => `<p><span>${k}</span><em>${v}</em></p>`).join("")}<div class="rules"><i></i><i></i><i></i></div><div class="scan"></div>`,
  act: (el, t) => {
    const pass = glide(span(t, 0.35, 1.45));
    const scan = el.querySelector(".scan");
    scan.style.top = `${pass * 100}%`;
    scan.style.opacity = span(t, 0.3, 0.4) * (1 - span(t, 1.4, 1.6));
    el.querySelectorAll("em").forEach((field, i) => {
      field.style.backgroundSize = `${settle(span(pass, 0.2 + i * 0.12, 0.34 + i * 0.12)) * 100}% 100%`;
    });
  },
};

const cast = {
  ...PEOPLE, ...SHAPES, calendar, booking, flyer, invoice,
  moon: { kind: "pill", html: `${MOON}11:48 PM` },
  ask: bubble("Hi, do you deliver<br>on Sundays?"),
  reply: { ...bubble("Yes, 9 AM to 6 PM.<br>Shall I arrange one?"), css: "background:#ffd400" },
  yes: bubble("Yes please"),
  remind: note(BELL_ICON, "#ff6b4a", "Reminder set", "Wednesday, 5:00 PM"),
  slept: note(MOON_ICON, "#0b1440", "Done while you slept", "4 bookings, 0 missed"),
  sent: note(SEND_ICON, "#1557ff", "Invoice sent", "Straight after the visit"),
  record: note(DOC_ICON, "#ff6b4a", "Bill logged", "No copying and pasting"),
  report: note(CHART_ICON, "#0b0b12", "Weekly report ready", "Every Monday, 8:00 AM"),
};

const titles = [
  { page: first, from: 0.0, to: TYPING[1], small: "Instant", big: "Replies", inks: INK, stay: true },
  { page: yellow, from: TILES[1] - 0.02, to: 6.0, small: "Automatic", big: "Bookings", inks: INK },
  { page: green, from: 12.6, to: 13.85, small: "Less", big: "Paperwork", inks: PAPER },
  { page: last, from: 16.25, to: LENGTH - 0.3, small: "That\u2019s", big: "GITS.", inks: INK },
];

const scenes = [
  { page: blue, from: 1.85, to: 5.0, items: L ? [
    ["yellow", 470, 470, -420, 70, 0, 0, 0],
    ["sky", 150, 150, 600, -270, 0, 0, 0.12],
    ["smile", 440, 570, -400, 20, 9, 0, 0, 38],
    ["moon", 0, 0, 60, -235, 0, 0, 0.12],
    ["ask", 1.15, 0, 130, -115, 0, 0, 0.25],
    ["reply", 1.15, 0, 350, 60, 0, 0, 0.8],
    ["yes", 1.15, 0, 60, 215, 0, 0, 1.3],
  ] : [
    ["yellow", 380, 380, -150, -50, 0, 0, 0],
    ["sky", 110, 110, 280, -260, 0, 0, 0.12],
    ["smile", 390, 480, -130, -70, 7, 0, 0, 34],
    ["moon", 0.9, 0, 200, -130, 0, 0, 0.12],
    ["ask", 0.92, 0, 130, 20, 0, 0, 0.25],
    ["reply", 0.92, 0, 140, 180, 0, 0, 0.8],
    ["yes", 0.92, 0, 40, 312, 0, 0, 1.3],
  ] },
  { page: yellow, from: 5.85, to: 12.8, items: L ? [
    ["white", 420, 420, 540, 60, 0, 0, 0],
    ["blue", 420, 420, -450, 110, 0, 0, 0.05],
    ["coral", 110, 110, 40, -350, 0, 0, 0.2],
    ["calendar", 1.02, 0, 270, -30, -7, 0, 0],
    ["booking", 326, 699, -400, 22, 7, 0, 0],
    ["flyer", 1, 0, 0, 0, 0, 0, 0],
    ["remind", 0.98, 0, 16, 285, 0, 0, 3.75],
    ["slept", 1.04, 0, 470, 300, 0, 0, 4.3],
  ] : [
    ["white", 380, 380, 190, -60, 0, 0, 0],
    ["blue", 300, 300, -210, 60, 0, 0, 0.05],
    ["coral", 84, 84, 290, -330, 0, 0, 0.2],
    ["calendar", 0.6, 0, 124, -150, -5, 0, 0],
    ["booking", 292, 626, -192, 34, 5, 0, 0],
    ["flyer", 1, 0, 0, 0, 0, 0, 0],
    ["remind", 0.74, 0, 168, 96, 0, 0, 3.75],
    ["slept", 0.8, 0, 150, 205, 0, 0, 4.3],
  ] },
  { page: green, from: 13.7, to: SEND[1], items: L ? [
    ["yellow", 480, 480, -480, 70, 0, 0, 0],
    ["white", 120, 120, 640, -250, 0, 0, 0.18],
    ["scarf", 370, 480, -540, 40, 10, 0, 0.1, 36],
    ["invoice", 1.12, 0, -90, 20, 4, -3, 0],
    ["record", 1.12, 0, 410, -130, -6, 0, 0.55],
    ["sent", 1.12, 0, 410, 20, -6, 0, 0.8],
    ["report", 1.12, 0, 410, 170, -6, 0, 1.05],
  ] : [
    ["yellow", 380, 380, 160, -120, 0, 0, 0],
    ["white", 84, 84, -300, -310, 0, 0, 0.18],
    ["scarf", 300, 380, 170, -130, -8, 0, 0.1, 32],
    ["invoice", 0.86, 0, -150, -80, 5, -3, 0],
    ["record", 0.92, 0, 30, 110, 0, 0, 0.55],
    ["sent", 0.92, 0, 30, 212, 0, 0, 0.8],
    ["report", 0.92, 0, 30, 314, 0, 0, 1.05],
  ] },
  { page: last, from: 16.1, to: LENGTH - 0.25, ring: true, items: L ? [
    ["yellow", 260, 260, 640, -180, 0, 0, 0],
    ["blue", 300, 300, -590, 240, 0, 0, 0.04],
    ["mint", 130, 130, 60, 372, 0, 0, 0.12],
    ["coral", 170, 170, 640, 300, 0, 0, 0.16],
    ["calendar", 0.56, 0, 590, -290, -12, 0, 0],
    ["scarf", 220, 280, -640, 60, 14, 0, 0.05, 28],
    ["smile", 200, 240, 290, -350, -6, 0, 0.1, 26],
    ["invoice", 0.62, 0, 650, 70, -12, 4, 0.14],
    ["reply", 0.72, 0, -430, 330, 8, 0, 0.18],
    ["booking", 170, 364, 452, 262, -8, 0, 0.22],
    ["sent", 0.8, 0, -130, 322, 0, 0, 0.26],
    ["slept", 0.8, 0, 150, 385, 0, 0, 0.3],
  ] : [
    ["yellow", 170, 170, 40, -300, 0, 0, 0],
    ["blue", 220, 220, -260, 320, 0, 0, 0.04],
    ["coral", 120, 120, 300, 180, 0, 0, 0.1],
    ["calendar", 0.46, 0, 200, -285, -10, 0, 0],
    ["scarf", 176, 206, -160, -284, 8, 0, 0.08, 24],
    ["booking", 150, 322, -226, 292, 8, 0, 0.12],
    ["sent", 0.66, 0, 130, 210, 0, 0, 0.18],
    ["reply", 0.66, 0, 160, 325, 0, 0, 0.24],
  ] },
];

await film({ length: LENGTH, cast, titles, scenes, move(t) { type(t); flip(t); flick(t); send(t); } });
