// The made-up websites in the Platforms film, each drawn here in its own style.
// They have a wide layout and a tall one (.tall) for the phone cut.
import { glide, mix, settle, span } from "./engine.js";

const svg = (body, box, more = "") => `<svg viewBox="${box}" ${more}>${body}</svg>`;
const nav = (name, links, button) => `<nav><b>${name}</b><span>${links.map((link) => `<a>${link}</a>`).join("")}</span><em>${button}</em></nav>`;
const site = (name, address, html, act) => ({
  kind: `window site ${name}`,
  html: `<div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><span>${address}</span></div><div class="web">${html}</div>`,
  act: (el, t) => act((selector) => el.querySelectorAll(selector), Math.min(t, 9)),
});
const move = (el, x, y, more = "") => { el.style.transform = `translate(${x}px, ${y}px) ${more}`; };

const LEAF = svg('<path d="M4 60C8 20 40 2 96 4c-2 46-24 78-66 74-8-1-16-6-20-10l40-34C30 38 14 50 4 60z" fill="#5c8a4a"/><path d="M10 68 74 20" stroke="#86b56f" stroke-width="3" fill="none"/>', "0 0 100 84", 'class="leaf"');
const SLICE = svg(`<circle cx="50" cy="50" r="48" fill="#ff9330"/><circle cx="50" cy="50" r="42" fill="#fff1d6"/>${[...Array(8)].map((_, i) => `<path d="M50 46 38 17a34 34 0 0 1 24 0z" fill="#ffa63d" transform="rotate(${i * 45} 50 50)"/>`).join("")}`, "0 0 100 100", 'class="slice"');
const BEAN = svg('<ellipse cx="30" cy="20" rx="28" ry="18" fill="#7a4526"/><path d="M4 22c16-14 34 12 52-4" stroke="#4b2612" stroke-width="4" fill="none" stroke-linecap="round"/>', "0 0 60 40", 'class="bean"');
const CUP = svg(`<circle cx="200" cy="200" r="196" fill="#f4e7cf"/><circle cx="200" cy="200" r="168" fill="#e9d6b4"/><path d="M318 176h66a24 24 0 0 1 0 48h-66z" fill="#fffaf0"/><circle cx="200" cy="200" r="132" fill="#fffaf0"/><circle cx="200" cy="200" r="116" fill="#8a4b22"/><circle cx="200" cy="200" r="106" fill="#a9632f"/>
  <g fill="#fbe9cc"><path d="M200 292c-14-22-70-38-78-84 26 18 56 30 78 58 22-28 52-40 78-58-8 46-64 62-78 84z"/><path d="M200 254c-12-20-60-32-66-74 24 16 46 26 66 50 20-24 42-34 66-50-6 42-54 54-66 74z"/><path d="M200 214c-10-16-44-28-46-62 18 12 32 20 46 38 14-18 28-26 46-38-2 34-36 46-46 62z"/><path d="M200 172c-22-14-28-30-20-42 8-10 18-6 20 4 2-10 12-14 20-4 8 12 2 28-20 42z"/></g>`, "0 0 400 400", 'class="cup"');

export const SITES = {
  // A desert camp: a full-bleed drawing with the sun coming up.
  dune: site("dune", "oasa.camp", `
    ${svg(`<circle class="sun" cx="560" cy="250" r="66" fill="#fff4cf"/><circle class="sun" cx="560" cy="250" r="104" fill="#fff4cf" opacity=".28"/>
      <g class="far"><path d="M-60 300c120-60 190-66 290-20s170 10 270-30 220-20 380 40v340H-60z" fill="#f0996f"/><path d="M190 262c40 20 90 44 130 100l-190 60C170 360 200 300 190 262z" fill="#d97a5e"/></g>
      <g class="mid"><path d="M-80 380c150-90 250-60 360-14s190 26 330-24 200-18 290 10v300H-80z" fill="#d8694f"/><path d="M168 330c60 30 100 70 126 150l-300 60C90 470 160 410 168 330z" fill="#b34c45"/></g>
      <g class="near"><path d="M-80 470c170-50 330-70 470-20s280 20 510-40v300H-80z" fill="#8b3344"/><g transform="translate(596 398)"><path d="M0 56C2 20 24 0 52 0s50 20 52 56z" fill="#fff1d8"/><path d="M36 56c2-22 8-34 16-34s14 12 16 34z" fill="#ffb648"/><path d="M52 0v56" stroke="#e8cfa8" stroke-width="2"/></g><g transform="translate(486 424) scale(.66)"><path d="M0 56C2 20 24 0 52 0s50 20 52 56z" fill="#fff1d8"/><path d="M36 56c2-22 8-34 16-34s14 12 16 34z" fill="#ffb648"/></g></g>`, "0 0 800 600", 'class="scene" preserveAspectRatio="xMidYMax slice"')}
    ${nav("Oasa", ["Camps", "Journeys", "Table"], "Book")}<h1>Where the<br><i>quiet</i> lives</h1>
    <div class="search"><p>Arrive<b>12 March</b></p><p>Nights<b>Three</b></p><p>Guests<b>Two</b></p><u>Find a tent</u></div>`,
  ($, t) => {
    const up = glide(span(t, 0, 1.8));
    $(".sun").forEach((sun) => sun.setAttribute("cy", mix(330, 196, up)));
    [".far", ".mid", ".near"].forEach((layer, i) => $(layer)[0].setAttribute("transform", `translate(${(1 - t * 0.5) * (6 + i * 9)} ${(1 - up) * (12 + i * 14)})`));
  }),

  // A speaker: a glowing ball in front of its own name.
  aura: site("aura", "aura.audio", `
    <div class="glow"></div><strong>aura</strong><div class="ring"></div><div class="ring"></div><div class="ball"><i></i><s></s></div>
    ${nav("\u25CF aura", ["Speakers", "Sound lab", "Stories"], "Bag 1")}<p class="say">A room full of music,<br>from one small light.</p><div class="buy"><b>$249</b><u>Add to bag</u></div><div class="dots"><i></i><i></i><i></i><i></i></div>`,
  ($, t) => {
    $(".ball i")[0].style.transform = `rotate(${t * 80}deg)`;
    $(".glow")[0].style.opacity = 0.75 + 0.25 * Math.sin(t * 5);
    $(".ball")[0].style.scale = 1 + 0.018 * Math.sin(t * 10);
    $(".ring").forEach((ring, i) => {
      const p = (t * 0.62 + i * 0.5) % 1;
      ring.style.scale = 1 + p * 1.25;
      ring.style.opacity = (1 - p) * 0.6;
    });
  }),

  // A clothing drop: photographs over type as wide as the page.
  indigo: site("indigo", "indigo.studio", `
    <strong>INDIGO</strong><img class="one" src="people/denim.webp"><img class="two" src="people/grey.webp">
    ${nav("I/S", ["New", "Denim", "Journal"], "Cart 2")}<div class="tag"><b>Washed jacket</b>$120<u>Add</u></div><p class="say">Drop 04<br>Made to be worn in.</p><div class="tape"><span>${"New season \u2731 Free returns \u2731 Small batches \u2731 ".repeat(4)}</span></div>`,
  ($, t) => {
    const enter = settle(span(t, 0, 1));
    move($(".one")[0], 0, (1 - enter) * 90);
    move($(".two")[0], (1 - enter) * -70, (1 - enter) * 40, `rotate(${mix(-14, -5, enter)}deg)`);
    move($(".tag")[0], 0, (1 - settle(span(t, 0.35, 1))) * 60);
    move($(".tape span")[0], -t * 90, 0);
  }),

  // A coffee house: a cup from above and a regular at the window.
  kora: site("kora", "koracoffee.co", `
    ${CUP}${BEAN.repeat(5)}<figure><img src="people/hoodie.webp"></figure>${nav("Kora", ["Beans", "Caf\u00E9s", "Brew guide"], "Order")}
    <h1>Slow mornings,<br>strong coffee.</h1><p class="say">Roasted on Tuesdays. At your door by Friday.</p><u>Choose your beans</u>`,
  ($, t) => {
    $(".cup")[0].style.rotate = `${mix(-50, 14, settle(span(t, 0, 1.6))) + t * 4}deg`;
    $(".bean").forEach((bean, i) => { bean.style.rotate = `${i * 67 + t * (i % 2 ? 26 : -22)}deg`; bean.style.translate = `0 ${Math.sin(t * 2 + i * 1.7) * 7}px`; });
    move($("figure")[0], 0, (1 - settle(span(t, 0.2, 1))) * 60, "rotate(5deg)");
  }),

  // A scent: one bottle, soft light and a lot of space.
  neroli: site("neroli", "neroli.house", `
    <div class="arch"></div>${LEAF}${LEAF}${LEAF}<div class="bottle"><i></i><b>neroli<small>eau de parfum</small></b><s></s></div>${SLICE}${SLICE}
    ${nav("N\u00E9roli", ["Scents", "Rituals", "Gifts"], "Shop")}<h1>Smells like<br><i>Sunday.</i></h1><p class="say">Orange blossom, warm cedar<br>and a little sea salt.</p><u>Try a sample</u><div class="stars">\u2605\u2605\u2605\u2605\u2605<small>Loved by 2,400 people</small></div>`,
  ($, t) => {
    move($(".bottle")[0], 0, Math.sin(t * 2) * 6, `rotate(${mix(-9, 4, settle(span(t, 0, 1.6)))}deg)`);
    $(".leaf").forEach((leaf, i) => { leaf.style.rotate = `${[-12, 150, 60][i] + Math.sin(t * 1.6 + i) * 9}deg`; leaf.style.translate = `0 ${Math.sin(t * 1.9 + i * 2) * 9}px`; });
    $(".slice").forEach((slice, i) => { slice.style.rotate = `${t * (i ? -34 : 30)}deg`; });
  }),
};
