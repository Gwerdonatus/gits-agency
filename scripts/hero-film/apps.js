// The made-up products in the Platforms film: app icons, phone apps and
// platforms, all drawn here. Names and figures are invented.
import { glide, mix, span } from "./engine.js";

const svg = (body, box = "0 0 100 100") => `<svg viewBox="${box}">${body}</svg>`;
const line = (d, color, width, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const $ = (el, name) => el.querySelector(name);

// ---------- app icons: [top colour, bottom colour, drawing] ----------

const ICONS = {
  food: ["#3fdc97", "#069a5a", `${line("M37 34c-5-6 5-9 0-15M50 31c-5-6 5-9 0-15M63 34c-5-6 5-9 0-15", "#fff", 4.5, 'opacity=".75"')}<path d="M16 48h68a4 4 0 0 1 4 4c0 1-.2 2-.4 3H12.4c-.2-1-.4-2-.4-3a4 4 0 0 1 4-4z" fill="#ffd400"/><path d="M14 55h72a36 30 0 0 1-22 26H36a36 30 0 0 1-22-26z" fill="#fff"/>`],
  wallet: ["#2f3b78", "#0a0f2c", `<rect x="22" y="22" width="52" height="34" rx="8" fill="#ffd400" transform="rotate(-9 48 39)"/><rect x="24" y="29" width="54" height="34" rx="8" fill="#5b9bff"/><rect x="17" y="39" width="66" height="42" rx="12" fill="#fff"/><path d="M83 52v16H67a8 8 0 0 1 0-16z" fill="#dfe6fb"/><circle cx="68" cy="60" r="3.8" fill="#1557ff"/>`],
  run: ["#e6ff63", "#a6e000", `${line("M61 21.500a31 31 0 1 1-22 0", "#101418", 9.5)}<path d="M54 15 35 53a2 2 0 0 0 2 3h11l-4 25a1.5 1.5 0 0 0 2.7 1L67 45a2 2 0 0 0-2-3H54l2.7-26a1.5 1.5 0 0 0-2.7-1z" fill="#101418"/>`],
  music: ["#c07bff", "#5a24e0", line("M22 44v12M36 32v36M50 20v60M64 34v32M78 43v14", "#fff", 8.5)],
  travel: ["#8bd8ff", "#1b7bff", `<circle cx="65" cy="36" r="15" fill="#ffd400"/><path d="M10 80 37 42a5 5 0 0 1 8 0l27 38z" fill="#fff"/><path d="M46 80 63 57a4 4 0 0 1 7 0l19 23z" fill="#cfe6ff"/><path d="m41 39 13 18-7-1-5 5-6-5-7 1z" fill="#1b7bff" opacity=".25"/>`],
  hello: ["#5ff0df", "#079a96", `<path d="M50 20c20 0 34 12 34 28S70 76 50 76c-4 0-8-.5-11-1.4L24 82c-1.6.8-3-.7-2.5-2.3l3-11.7C19 63 16 56 16 48c0-16 14-28 34-28z" fill="#fff"/><circle cx="39" cy="44" r="4.5" fill="#077f7c"/><circle cx="61" cy="44" r="4.5" fill="#077f7c"/>${line("M37 55c7 8 19 8 26 0", "#077f7c", 5.5)}`],
  calendar: ["#ffe45c", "#ffc400", `<rect x="20" y="24" width="60" height="56" rx="13" fill="#fff"/><path d="M20 42v-5a13 13 0 0 1 13-13h34a13 13 0 0 1 13 13v5z" fill="#ff5a3c"/>${line("M35 18v11M65 18v11", "#101418", 6)}<circle cx="36" cy="54" r="4" fill="#cdd3e2"/><circle cx="50" cy="54" r="4" fill="#cdd3e2"/><circle cx="64" cy="54" r="4" fill="#cdd3e2"/><circle cx="36" cy="67" r="4" fill="#cdd3e2"/><circle cx="50" cy="67" r="6.5" fill="#1557ff"/>`],
  health: ["#ffffff", "#e9edf7", `<path d="M50 80C28 66 17 54 17 40c0-11 8-18 17-18 7 0 12 3 16 9 4-6 9-9 16-9 9 0 17 7 17 18 0 14-11 26-33 40z" fill="#ff3d63"/>${line("M25 48h14l6-11 9 21 6-10h15", "#fff", 5)}`],
  home: ["#4d8bff", "#0d46ee", `<path d="M46 19a6 6 0 0 1 8 0l29 26a5 5 0 0 1-3.3 8.7H78V72a9 9 0 0 1-9 9H31a9 9 0 0 1-9-9V53.7h-1.7A5 5 0 0 1 17 45z" fill="#fff"/><path d="M41 81V63a9 9 0 0 1 18 0v18z" fill="#ffd400"/>`],
  learn: ["#1fa58a", "#064c45", `<path d="M50 32c-9-7-21-8-32-6v45c11-2 23-1 32 6z" fill="#fff"/><path d="M50 32c9-7 21-8 32-6v45c-11-2-23-1-32 6z" fill="#d3f3ea"/><path d="M62 24.5c4-.6 8-.6 12-.1V50l-6-5-6 5z" fill="#ffd400"/>`],
  camera: ["#fdfdff", "#dbe1ee", '<circle cx="50" cy="50" r="33" fill="#12162b"/><circle cx="50" cy="50" r="24" fill="#1557ff"/><circle cx="50" cy="50" r="15" fill="#0a1f66"/><circle cx="42" cy="41" r="6.5" fill="#fff" opacity=".9"/><circle cx="59" cy="60" r="3.5" fill="#8cc8ff"/><circle cx="82" cy="20" r="5" fill="#ff5a3c"/>'],
  shop: ["#ffa6dc", "#f0409f", `<path d="M25 38h50l5 38a7 7 0 0 1-7 8H27a7 7 0 0 1-7-8z" fill="#fff"/>${line("M37 46V32a13 13 0 0 1 26 0v14", "#8c1259", 5.5)}${line("M38 61c6 8 18 8 24 0", "#f0409f", 5.5)}`],
};
export const iconNames = Object.keys(ICONS);
export function iconHtml(name) {
  const [top, bottom, drawing] = ICONS[name];
  return `<div class="app-icon" style="background:radial-gradient(120% 90% at 30% 0,#ffffff59,#fff0 60%),linear-gradient(160deg,${top},${bottom})">${svg(drawing)}</div>`;
}

// ---------- phone apps ----------

const ISLAND = '<div class="island"></div>';
const app = (name, html, act) => ({ kind: `phone app-${name}`, html: html + ISLAND, act });
const face = (name, at = "50% 20%") => `<img class="face" src="people/${name}.webp" style="object-position:${at}">`;

// A bowl seen from above.
const BOWL = svg(`<circle cx="100" cy="100" r="96" fill="#133a2c"/><circle cx="100" cy="100" r="84" fill="#f8f1df"/>
<path d="M22 92a80 80 0 0 1 84-74c4 26-10 34-22 46s-30 26-62 28z" fill="#5fc558"/><path d="M34 82c20-4 40-20 56-52M48 58c12 2 22 0 34-6" fill="none" stroke="#3e9c40" stroke-width="5" stroke-linecap="round"/>
<path d="M112 18a82 82 0 0 1 68 66c-22 12-40 6-52-8s-22-34-16-58z" fill="#ff7a45"/><path d="M122 30c4 18 14 32 48 44M138 30c4 14 12 24 34 32" fill="none" stroke="#ffb088" stroke-width="6" stroke-linecap="round"/>
<path d="M182 98a82 82 0 0 1-50 76c-16-14-16-34-6-48s30-28 56-28z" fill="#a565d8"/><path d="M168 112c-18 6-30 22-32 48M150 114c-10 6-16 16-18 28" fill="none" stroke="#cfa0f0" stroke-width="5" stroke-linecap="round"/>
<path d="M118 180a82 82 0 0 1-92-46c10-16 30-20 48-14s36 28 44 60z" fill="#ffcb2e"/><g fill="#e8a500"><circle cx="50" cy="138" r="5"/><circle cx="68" cy="150" r="5"/><circle cx="84" cy="164" r="5"/><circle cx="66" cy="132" r="5"/><circle cx="88" cy="146" r="5"/></g>
<path d="M100 66c22-4 40 12 38 34s-20 36-40 32-36-14-32-34 16-28 34-32z" fill="#fff"/><circle cx="102" cy="99" r="17" fill="#ffb800"/><circle cx="96" cy="92" r="5" fill="#ffe08a"/>`, "0 0 200 200");
const PAD = svg('<circle cx="50" cy="50" r="46" fill="#f8e0c4"/><circle cx="50" cy="50" r="34" fill="#e2562f"/><circle cx="38" cy="42" r="8" fill="#fff3d6"/><circle cx="60" cy="38" r="6" fill="#fff3d6"/><circle cx="58" cy="60" r="9" fill="#fff3d6"/><path d="M36 60c4-6 10-6 12 0-4 4-9 4-12 0z" fill="#3e9c40"/>');
const PUFF = svg('<circle cx="50" cy="50" r="46" fill="#dff1ff"/><circle cx="38" cy="42" r="15" fill="#c97a2b"/><circle cx="62" cy="44" r="15" fill="#dd8f3c"/><circle cx="50" cy="63" r="15" fill="#b96a20"/><circle cx="34" cy="37" r="4" fill="#f0b878"/><circle cx="58" cy="39" r="4" fill="#f7cb95"/><circle cx="46" cy="58" r="4" fill="#e5a562"/>');

const BARS = [34, 58, 42, 76, 52, 90, 66, 100, 72, 48, 84, 60, 38, 70, 44, 26];

export const APPS = {
  wallet: app("wallet", `<header>${face("grey")}<span>Wallet</span><i></i></header><small>Total balance</small><h2>$<b>8,240</b><u>.50</u></h2>
    <div class="cards"><div></div><div></div><div><em>Purse</em><span>\u2022\u2022\u2022\u2022 4821</span></div></div>
    <h4>Send again</h4><div class="faces">${face("hoodie")}${face("terrace", "45% 25%")}${face("denim")}${face("glasses-close", "50% 40%")}</div>
    <p><i style="background:#2fd08c">${svg(line("M50 78V24M28 46l22-22 22 22", "#fff", 11))}</i>Salary<b>+$3,200</b></p><p><i style="background:#ff6b4a">${svg('<path d="M24 38h52l-6 34a8 8 0 0 1-8 7H38a8 8 0 0 1-8-7z" fill="#fff"/><path d="M36 42V32a14 14 0 0 1 28 0v10" fill="none" stroke="#fff" stroke-width="7"/>')}</i>Groceries<b>\u2212$46</b></p>`,
  (el, t) => {
    $(el, "h2 b").textContent = Math.round(mix(7000, 8240, glide(span(t, 0.1, 1)))).toLocaleString("en-US");
    const fan = glide(span(t, 0.15, 0.95));
    el.querySelectorAll(".cards div").forEach((card, i) => { card.style.transform = `translateY(${[-2, -1, 0][i] * 15 * fan}px) scale(${1 - (2 - i) * 0.06})`; });
  }),

  food: app("food", `<header><div><small>Deliver to</small>Home</div>${face("denim")}</header><div class="chips"><span class="on">Bowls</span><span>Grill</span><span>Sweet</span></div>
    <div class="dish"><div class="bowl">${BOWL}</div><strong>Garden bowl</strong><small>Egg, greens, sweetcorn</small><footer>$12.50<i>+</i></footer></div>
    <div class="pair"><div>${PAD}<b>Jollof</b><small>$9.00</small></div><div>${PUFF}<b>Puff puff</b><small>$4.00</small></div></div><div class="basket">View basket<b>$25.50</b></div>`,
  (el, t) => {
    $(el, ".bowl").style.transform = `rotate(${mix(-70, 0, glide(span(t, 0, 1.5)))}deg)`;
    $(el, ".basket").style.transform = `translateY(${(1 - glide(span(t, 0.7, 1.25))) * 90}px)`;
  }),

  hello: app("hello", `<img src="people/terrace-tall.webp"><div class="who"><b>On the rooftop</b><small></small></div><div class="dock">
    <i>${svg('<rect x="16" y="30" width="46" height="40" rx="11" fill="#fff"/><path d="m66 46 18-11v30L66 54z" fill="#fff"/>')}</i><i>${svg(`<rect x="38" y="16" width="24" height="42" rx="12" fill="#fff"/>${line("M26 48a24 24 0 0 0 48 0M50 73v12", "#fff", 7)}`)}</i><i>${svg('<path d="M50 78C30 65 21 55 21 43c0-9 7-15 14-15 6 0 11 3 15 9 4-6 9-9 15-9 7 0 14 6 14 15 0 12-9 22-29 35z" fill="#fff"/>')}</i>
    <i class="end">${svg('<path d="M14 58c0-6 2-9 6-12 18-12 42-12 60 0 4 3 6 6 6 12 0 4-2 6-6 6l-12-2c-4-.7-5-3-5-6v-5c-8-3-18-3-26 0v5c0 3-1 5.3-5 6l-12 2c-4 0-6-2-6-6z" fill="#fff"/>')}</i></div><div class="hearts"></div>`,
  (el, t) => {
    $(el, "small").textContent = `04:${12 + Math.floor(Math.min(t, 20))}`;
    const hearts = $(el, ".hearts");
    if (!hearts.children.length) hearts.innerHTML = [0, 1, 2, 3].map(() => svg('<path d="M50 84C24 68 12 55 12 38c0-12 9-20 19-20 8 0 14 4 19 11 5-7 11-11 19-11 10 0 19 8 19 20 0 17-12 30-38 46z" fill="#ff4d6d"/>')).join("");
    [...hearts.children].forEach((heart, i) => {
      const p = t > 90 ? [0.2, 0.45, 0.65, 0.8][i] : span(t, 0.7 + i * 0.28, 2.1 + i * 0.28);
      heart.style.opacity = p > 0 ? 1 - span(p, 0.6, 1) : 0;
      heart.style.transform = `translate(${Math.sin(p * 7 + i * 2) * 13}px, ${-p * 210}px) scale(${0.5 + 0.5 * span(p, 0, 0.2) + (i % 2) * 0.25})`;
    });
  }),

  music: app("music", `<header>Now playing</header><div class="cover"><i></i><i></i><i></i></div><h3>Golden Hour</h3><small>Late Bloom</small><div class="wave">${BARS.map(() => "<i></i>").join("")}</div><div class="time"><span></span><span>3:24</span></div>
    <div class="keys">${svg('<path d="M78 24v52L42 50z" fill="#fff"/><rect x="24" y="24" width="10" height="52" rx="5" fill="#fff"/>')}<b>${svg('<rect x="30" y="24" width="14" height="52" rx="6" fill="#5a24e0"/><rect x="56" y="24" width="14" height="52" rx="6" fill="#5a24e0"/>')}</b>${svg('<path d="M22 24v52l36-26z" fill="#fff"/><rect x="66" y="24" width="10" height="52" rx="5" fill="#fff"/>')}</div>`,
  (el, t) => {
    const at = t > 90 ? 0.6 : span(t, -1.6, 4);
    el.querySelectorAll(".wave i").forEach((bar, i) => {
      bar.style.height = `${BARS[i] * (0.62 + 0.38 * Math.sin((t > 90 ? 1 : t) * 7 + i * 1.7))}%`;
      bar.style.opacity = i / BARS.length < at ? 1 : 0.35;
    });
    $(el, ".time span").textContent = `1:${String(20 + Math.floor(at * 30)).padStart(2, "0")}`;
    $(el, ".cover").style.transform = `rotate(${(t > 90 ? 1 : t) * 14}deg)`;
  }),

  travel: app("travel", `<div class="view">${svg(`<circle cx="186" cy="118" r="34" fill="#fff3b0"/><path d="M0 190c40-50 70-60 104-34s60-40 96-34 46 30 62 40v120H0z" fill="#ff9a76"/><path d="M0 230c50-44 90-30 130-14s80-36 132-22v90H0z" fill="#d85a7f"/><path d="M0 262c60-22 110-16 160-4s70-8 102-12v60H0z" fill="#5b2f86"/><path d="M0 290c60-14 200-14 262 0v40H0z" fill="#2a1a5e"/>`, "0 0 262 320")}<h3>Your next<br>trip</h3></div>
    <div class="ticket"><header><b>LOS<small>Lagos</small></b><div>${svg(line("M6 34C60 4 140 4 194 34", "#c3c9da", 3, 'stroke-dasharray="1 9"'), "0 0 200 44")}<i>${svg('<path d="M86 50c0-4-4-6-9-6H60L42 18h-8l8 26H25l-7-9h-6l4 15-4 15h6l7-9h17l-8 26h8l18-26h17c5 0 9-2 9-6z" fill="#1557ff"/>')}</i></div><b>ACC<small>Accra</small></b></header><footer><span>Gate<b>B4</b></span><span>Seat<b>12A</b></span><span>Boards<b>16:20</b></span></footer></div><div class="go">Check in</div>`,
  (el, t) => {
    const p = glide(span(t, 0.1, 1.5));
    $(el, ".ticket i").style.transform = `translate(${mix(0, 72, p)}px, ${-Math.sin(p * Math.PI) * 13}px) rotate(${mix(-24, 24, p)}deg)`;
    $(el, "circle").setAttribute("cy", mix(170, 112, p));
  }),
};

// ---------- platforms ----------

const bar = (name, dark) => `<div class="bar${dark ? " dark" : ""}"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><span>${name}</span></div>`;
const small = (name) => iconHtml(name);
const CURVE = "M0 150C40 140 60 96 100 104S160 142 200 112S270 40 310 58S380 84 430 20";

export const PLATFORMS = {
  // A shop owner's morning: sales, orders and best sellers.
  shopfront: { kind: "tablet shopfront", html: `<aside>${small("shop")}<i class="on"></i><i></i><i></i><i></i><i></i></aside><main><header><h3>Good morning</h3><span>This week</span></header>
    <div class="tiles"><div style="background:#e4edff">Sales<b class="sales"></b></div><div style="background:#fff3bd">Orders<b class="orders"></b></div><div style="background:#dcf7ea">Returning<b>64%</b></div></div>
    <div class="row"><section><h4>Revenue</h4>${svg(`<path class="fill" d="${CURVE}V180H0z" fill="#1557ff" opacity=".12"/>${line(CURVE, "#1557ff", 7, 'pathLength="1" class="curve"')}<circle r="10" fill="#fff" stroke="#1557ff" stroke-width="6"/>`, "0 -4 440 184")}<div class="week"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div></section>
    <section class="best"><h4>Best sellers</h4><div>${small("shop")}Tote bag<b>214</b></div><div>${small("camera")}Mini cam<b>168</b></div><div>${small("music")}Speaker<b>121</b></div></section></div></main>`,
  act(el, t) {
    const p = glide(span(t, 0.25, 1.35));
    $(el, ".sales").textContent = `$${Math.round(18460 * mix(0.6, 1, p)).toLocaleString("en-US")}`;
    $(el, ".orders").textContent = Math.round(503 * mix(0.6, 1, p));
    const curve = $(el, ".curve");
    curve.style.strokeDasharray = `${p} 1`;
    $(el, ".fill").style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`;
    const { x, y } = curve.getPointAtLength(p * curve.getTotalLength());
    $(el, "main circle:not(.app-icon circle)").setAttribute("cx", x);
    $(el, "main circle:not(.app-icon circle)").setAttribute("cy", y);
  } },

  // Deliveries moving across a city at night.
  fleet: { kind: "window fleet", html: `${bar("Fleet", true)}<div class="map">${svg(`<path d="M-10 300C120 250 180 330 330 300S560 380 820 320V470H-10z" fill="#16357e"/>
    <g fill="none" stroke="#2b3f7c" stroke-width="13" stroke-linecap="round"><path d="M-10 90H810M-10 210C200 190 500 240 810 180M130-10V470M300-10C290 160 330 300 300 470M480-10V470M650-10C640 180 690 300 660 470"/></g>
    <g fill="none" stroke="#22336a" stroke-width="5"><path d="M-10 40H810M-10 150H810M-10 260H810M60-10V470M215-10V470M390-10V470M565-10V470M735-10V470"/></g>
    ${line("M130 390V240C130 205 150 202 190 203L440 214C470 215 480 205 480 180V62", "#ffd400", 11, 'class="route" pathLength="1"')}${line("M300 420C318 330 306 250 301 90H130V30", "#2fd08c", 9, 'class="route" pathLength="1"')}
    <circle class="van" r="17" fill="#ffd400" stroke="#fff" stroke-width="7"/><circle class="van" r="14" fill="#2fd08c" stroke="#fff" stroke-width="6"/>`, "0 0 800 450")}
    <div class="eta"><b>Van 12</b><small></small><u><i></i></u></div><div class="count"><b>38</b><small>on the road</small></div></div>`,
  act(el, t) {
    const p = t > 90 ? 0.8 : glide(span(t, 0.1, 2.6));
    const vans = el.querySelectorAll(".van");
    el.querySelectorAll(".route").forEach((route, i) => {
      const at = i ? p * 0.8 : p;
      route.style.strokeDasharray = `${at} 1`;
      const { x, y } = route.getPointAtLength(at * route.getTotalLength());
      vans[i].setAttribute("cx", x);
      vans[i].setAttribute("cy", y);
    });
    $(el, ".eta small").textContent = `${Math.max(1, Math.round(9 * (1 - p)))} min away`;
    $(el, ".eta u i").style.width = `${p * 100}%`;
  } },

  // An online class.
  school: { kind: "window school", html: `${bar("Studio Class")}<div class="lesson"><img src="people/glasses.webp"><span>New</span><div class="track"><i></i></div></div><h3>Design for beginners</h3><p>Lesson 4 of 12<b></b></p>`,
  act(el, t) {
    const p = t > 90 ? 0.7 : mix(0.32, 0.62, span(t, 0, 2.6));
    $(el, ".track i").style.width = `${p * 100}%`;
    $(el, "p b").textContent = `${Math.round(p * 100)}% done`;
  } },
};
