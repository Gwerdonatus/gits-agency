// What is on each display, painted per frame onto a 2D canvas.
import * as THREE from "three";

const PROJECTS = "/public/projects/blueprints/";
const load = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error(`missing ${src}`));
  img.src = src;
});

const clamp = (v) => Math.min(1, Math.max(0, v));
export const ease = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
export const settle = (t, a, b) => 1 - (1 - clamp((t - a) / (b - a))) ** 4;

function surface(w, h) {
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  return { ctx: canvas.getContext("2d"), texture, w, h };
}

export async function screens() {
  const [sanmark, elowen, dashboard, chat, schedule] = await Promise.all([
    load(`${PROJECTS}sanmark.webp`), load("screens/elowen.webp"),
    load(`${PROJECTS}ai-spa-1.webp`), load(`${PROJECTS}ai-spa-2.webp`),
    load(`${PROJECTS}pet-system-2.webp`),
  ]);
  const inter = async (weight) => document.fonts.add(await new FontFace("Inter", `url(/node_modules/@fontsource/inter/files/inter-latin-${weight}-normal.woff2)`, { weight: String(weight) }).load());
  await Promise.all([400, 500].map(inter));

  const mac = surface(2048, 1360);
  const phone = surface(853, 1844);
  const tablet = surface(1680, 1200);
  const second = surface(853, 1844);
  const BAR = 84;

  // One browser window; each site keeps its own address.
  function site(ctx, img, address, scroll, x) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.beginPath();
    ctx.rect(0, 0, mac.w, mac.h);
    ctx.clip();
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, mac.w, mac.h);
    const scale = mac.w / img.width;
    ctx.drawImage(img, 0, BAR - scroll, mac.w, img.height * scale);
    ctx.fillStyle = "#f4f4f6";
    ctx.fillRect(0, 0, mac.w, BAR);
    ctx.fillStyle = "#e2e2e6";
    ctx.fillRect(0, BAR - 2, mac.w, 2);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(46 + i * 38, BAR / 2, 11.5, 0, 7);
      ctx.fill();
    });
    ctx.fillStyle = "#e6e6ea";
    ctx.beginPath();
    ctx.roundRect(mac.w / 2 - 330, 18, 660, BAR - 38, 14);
    ctx.fill();
    ctx.fillStyle = "#3c3c43";
    ctx.font = "500 25px Inter";
    ctx.textAlign = "center";
    ctx.fillText(address, mac.w / 2, BAR / 2 + 8);
    ctx.restore();
  }

  function drawMac(t) {
    const { ctx, w, h } = mac;
    const swap = ease(t, 2.75, 3.55);
    if (swap < 1) site(ctx, sanmark, "Sanmark Luxury", 0, -w * 0.3 * swap);
    if (swap > 0) site(ctx, elowen, "Elowen Living", ease(t, 3.9, 6.6) * 560, w * (1 - swap));
    // Asleep while the lid is shut.
    ctx.fillStyle = `rgba(0,0,0,${1 - ease(t, 0.75, 1.35) * (1 - ease(t, 8.7, 9.3))})`;
    ctx.fillRect(0, 0, w, h);
    mac.texture.needsUpdate = true;
  }

  function bubble(ctx, k, { right, y, w, h, color, lines, time }) {
    if (k <= 0) return;
    const x = right ? phone.w - 44 - w : 44;
    ctx.save();
    ctx.globalAlpha = clamp(k * 2);
    ctx.translate(right ? x + w : x, y + h);
    ctx.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
    ctx.translate(right ? -w : 0, -h);
    ctx.shadowColor = "rgba(0,0,0,.10)";
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 24);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#0b0b0c";
    ctx.font = "400 37px Inter";
    ctx.textAlign = "left";
    lines.forEach((line, i) => ctx.fillText(line, 32, 58 + i * 52));
    ctx.fillStyle = "#7b8087";
    ctx.font = "400 25px Inter";
    ctx.textAlign = "right";
    ctx.fillText(time, w - 26, h - 20);
    ctx.restore();
  }

  function drawPhone(t) {
    const { ctx, w, h } = phone;
    ctx.drawImage(chat, 0, 0, w, h);
    bubble(ctx, settle(t, 4.75, 5.15), { right: true, y: 1064, w: 246, h: 96, color: "#d9fdd3", lines: ["YES"], time: "9:42" });
    bubble(ctx, settle(t, 5.6, 6.0), { right: false, y: 1190, w: 640, h: 178, color: "#fdfdfd", lines: ["You’re confirmed, Amara.", "See you tomorrow at 2:00 PM."], time: "9:42" });
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.roundRect(w / 2 - 132, 26, 264, 74, 37);
    ctx.fill();
    phone.texture.needsUpdate = true;
  }

  {
    const { ctx, w, h } = tablet;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(dashboard, 0, 40, w, (dashboard.height * w) / dashboard.width);
    tablet.texture.needsUpdate = true;
  }

  {
    const { ctx, w, h } = second;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(schedule, 0, 112, w, (schedule.height * w) / schedule.width);
    ctx.globalCompositeOperation = "multiply"; // status bar, lifted from the chat
    ctx.drawImage(chat, 0, 0, w, 92, 0, 0, w, 92);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.roundRect(w / 2 - 132, 26, 264, 74, 37);
    ctx.fill();
    second.texture.needsUpdate = true;
  }

  return { mac, phone, tablet, second, draw(t) { drawMac(t); drawPhone(t); } };
}
