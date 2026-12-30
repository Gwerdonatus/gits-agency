// What every hero film shares: the frame, the type, and how things arrive.
export const PORTRAIT = location.hash.includes("portrait");
export const L = !PORTRAIT;
export const W = PORTRAIT ? 720 : 1600;
export const H = PORTRAIT ? 1320 : 1000;
// The slide's own title sits top left, so the film is centred below it.
export const CX = W / 2;
export const CY = H * (PORTRAIT ? 0.63 : 0.56);

const stage = document.getElementById("stage");
stage.style.width = `${W}px`;
stage.style.height = `${H}px`;

export const clamp = (v) => Math.min(1, Math.max(0, v));
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const mix = (a, b, x) => a + (b - a) * x;
export const settle = (x) => 1 - (1 - x) ** 4;
export const launch = (x) => x ** 3;
export const glide = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

export function add(className, html = "", parent = stage) {
  const el = document.createElement("div");
  el.className = className;
  el.innerHTML = html;
  parent.append(el);
  return el;
}

// ---------- the pages ----------

export const set = add("set");
// Pages stack in the order they are named, each with a shade for turning away from the light.
export const pages = (colors) => colors.map((color) => {
  const page = add(`page ${color}`, "", set);
  page.shade = add("shade", "", page);
  return page;
});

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
export const photo = (src, focus = "50% 50%") => ({ kind: "photo", html: `<img src="${src}" style="object-position:${focus}">` });
export const site = (src, name) => ({ kind: "window", html: `<div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><span>${name}</span></div><img src="${src.includes("/") ? src : WORK + src}">` });
export const tablet = (src) => ({ kind: "tablet", html: `<img src="${WORK}${src}">` });
export const phone = (src, top = 0) => ({ kind: "phone", html: `<img src="${src.includes("/") ? src : WORK + src}" style="top:${top}px"><div class="island"></div>` });
const shape = (color, corner) => ({ kind: "shape", css: `background:${color};border-radius:${corner}` });
export const bubble = (html, sent = false) => ({ kind: sent ? "bubble sent" : "bubble", html });
const TICK = '<svg width="58" height="58" viewBox="0 0 58 58"><circle cx="29" cy="29" r="29" fill="#0b0b12"/><path d="M18 30l8 8 15-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const done = (text, detail, color = "#ffd400") => ({ kind: "done", css: `background:${color}`, html: `${TICK}<div>${text}<small>${detail}</small></div>` });

// People: the testimonial portraits. The Platforms film has its own, in ./people.
export const PEOPLE = {
  smile: photo("/public/people/sarah.webp", "50% 30%"),
  scarf: photo("/public/people/aisha.webp", "50% 25%"),
  suit: photo("/public/people/chinedu.webp", "50% 20%"),
};
export const SHAPES = {
  yellow: shape("#ffd400", "50%"),
  blue: shape("#1557ff", "50%"),
  tile: shape("#1557ff", "25%"),
  white: shape("#ffffff", "50%"),
  sky: shape("#8cc8ff", "50%"),
  coral: shape("#ff6b4a", "50%"),
  mint: shape("#2fd08c", "50%"),
};

// ---------- type ----------

export const INK = ["#0b0b12", "#0c2f9c", "#1557ff", "#3fa2ff", "#33d3a2", "#ffd400"];
export const PAPER = ["#ffffff", "#ffffff", "#fff6c4", "#ffe766", "#ffd400", "#ffd400"];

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

export function show(el, on) {
  el.style.display = on ? "" : "none";
  return on;
}

// ---------- the film ----------

/**
 * titles: { page, from, to, small, big, inks, stay }
 * scenes: { page, from, to, ring, items: [cast, width, height or 0 for its own,
 *           x, y from the centre, turn y, turn z, delay, corner] }
 * move:   (t) => {} places the pages, and is what makes each film its own.
 */
export async function film({ length, cast, titles, scenes, move }) {
  const inScenes = scenes.map((scene) => ({ ...scene, items: scene.items.map(([name, w, h, x, y, ry, rz, delay, corner]) => {
    const { kind, html = "", css = "", act } = cast[name];
    const el = add(`item ${kind}`, html, scene.page);
    el.style.cssText = css;
    // Frames are drawn at one natural size, then the whole object is scaled.
    const natural = { window: 800, tablet: 800, phone: 280 }[kind.split(" ")[0]] ?? (h || kind === "photo" || kind === "shape" ? w : 0);
    if (natural) {
      el.style.width = `${natural}px`;
      if (h) el.style.height = `${(h * natural) / w}px`;
    }
    if (corner) el.style.borderRadius = `${corner}px`;
    return { el, x, y, ry, rz, delay, act, base: natural ? w / natural : w || (L ? 1 : 0.86) };
  }) }));
  for (const title of titles) {
    title.el = add("line", `<div class="small">${title.small}</div><div class="big">${title.big}</div>`, title.page);
    const letters = title.el.textContent.length - title.small.length;
    title.size = L ? 232 : letters > 8 ? 126 : letters > 5 ? 150 : 210;
    const [small, big] = title.el.children;
    small.style.fontSize = `${L ? 58 : 44}px`;
    small.style.color = title.inks[0];
    big.style.fontSize = `${title.size}px`;
    big.style.marginTop = `${-title.size * 0.1}px`;
  }
  for (const page of set.querySelectorAll(".page")) page.append(page.shade);

  window.draw = (time) => {
    const t = ((time % length) + length) % length;

    for (const { el, from, to, inks, stay } of titles) {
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
    move(t);

    for (const { from, to, items, ring } of inScenes) {
      for (const { el, x, y, ry, rz, delay, base, act } of items) {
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
        // In the closing line-up everything is already finished.
        act?.(el, ring ? 99 : t - start);
      }
    }
  };

  await Promise.all([400, 500, 600].flatMap((w) => [document.fonts.load(`${w} 20px Inter`), document.fonts.load(`${w} 20px Inter`, "\u0131")]).concat([...document.fonts].filter((font) => font.family !== "Inter" || font.weight === "700").map((font) => font.load()), [...document.images].map((img) => img.decode())));
  window.draw(0);
  window.seconds = length;
  window.ready = true;
  if (location.hash.includes("play")) {
    const tick = (now) => { window.draw(now / 1000); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
}
