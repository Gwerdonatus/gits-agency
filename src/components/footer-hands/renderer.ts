import { DEPTH, HANDS, WEIGHTS, poseAt, posedTip, skin, tipAt, type Pose } from "./rig";

/** Artwork px of height the stage always shows, and the most width it may show. */
const VIEW_HEIGHT = 300;
const MAX_VIEW_WIDTH = 940;
/** Where the fingertips meet, as a fraction of the stage height. */
const CONTACT_Y = 0.47;
const ROW = 3.35;
const RECORD = 8;

// Light to heavy. Tone picks the character, as it did in the original artwork.
const RAMP = [".", ":", "-", "~", "+", "=", "<", "/", "x", "{", "0", "S", "8", "%", "#", "@"];
const ATLAS_COLS = 8;
const ATLAS_ROWS = 2;
const ATLAS_CELL = 64;

const VERTEX = `
precision highp float;
attribute vec2 a_rest;
attribute vec4 a_surface;  // tone, depth, normal.xy
attribute float a_side;
attribute float a_seed;
attribute vec4 a_fingers;  // knuckle, joint, middle, outer
attribute float a_wrist;

uniform vec2 u_pivots[10]; // per hand: wrist, knuckle, joint, middle, outer
uniform vec2 u_turns[10];  // cos, sin, same order
uniform vec2 u_arm[2];     // cos, sin
uniform vec2 u_tip[2];     // posed fingertip, hand space
uniform vec2 u_target[2];  // where it goes, relative to contact
uniform float u_roll[2];
uniform vec2 u_view;       // artwork px across and down
uniform float u_size;
uniform float u_time;
uniform float u_scatter;
uniform float u_glow;
uniform vec2 u_pulse;      // radius, strength
uniform float u_reveal;

varying vec2 v_cell;
varying float v_light;

vec2 turn(vec2 p, vec2 pivot, vec2 r) {
  p -= pivot;
  return pivot + vec2(p.x * r.x - p.y * r.y, p.x * r.y + p.y * r.x);
}

void main() {
  int h = int(a_side + 0.5);
  int o = h * 5;
  vec2 p = a_rest;
  p = mix(p, turn(p, u_pivots[o + 2], u_turns[o + 2]), a_fingers.y);
  p = mix(p, turn(p, u_pivots[o + 1], u_turns[o + 1]), a_fingers.x);
  p = mix(p, turn(p, u_pivots[o + 3], u_turns[o + 3]), a_fingers.z);
  p = mix(p, turn(p, u_pivots[o + 4], u_turns[o + 4]), a_fingers.w);
  p = mix(p, turn(p, u_pivots[o], u_turns[o]), a_wrist);
  p.y += a_surface.y * ${DEPTH.toFixed(1)} * u_roll[h];
  p = u_target[h] + turn(p, u_tip[h], u_arm[h]) - u_tip[h];

  // Far apart, the hands are still arriving: glyphs trail back along the arm
  // and close up into a surface as the gap does.
  float away = a_side > 0.5 ? 1.0 : -1.0;
  float loose = u_scatter * a_seed * a_seed;
  p.x += away * loose * 150.0;
  p.y += sin(a_seed * 40.0 + u_time * 0.7) * loose * 34.0;

  float d = length(p);
  vec2 toContact = -p / max(d, 1.0);
  vec3 n = vec3(a_surface.zw, 0.0);
  n.z = sqrt(max(0.0, 1.0 - dot(n.xy, n.xy)));

  float tone = a_surface.x;
  float rim = max(0.0, -n.y);
  float light = 0.2 + tone * 0.8 + rim * 0.2;
  // The gap itself is the lamp: surfaces facing it brighten as it closes.
  float facing = max(0.0, dot(n.xy, toContact)) + n.z * 0.38;
  light += u_glow * facing * (exp(-d / 28.0) * 1.1 + exp(-d / 130.0) * 0.5);
  float ring = (d - u_pulse.x) / (16.0 + u_pulse.x * 0.1);
  float wave = exp(-ring * ring) * u_pulse.y;
  light += wave * (0.35 + tone * 0.5);
  light *= 1.0 - loose * 0.75;

  // A few characters are always being rewritten; the wave rewrites them all.
  float beat = floor(u_time * 7.0 + a_seed * 31.0);
  float noise = fract(sin(beat * 12.9898 + a_seed * 78.233) * 43758.5453);
  float churn = step(0.93, noise) * 3.0 + wave * (noise - 0.3) * 9.0;
  float glyph = clamp(floor(light * 11.0 + churn), 0.0, 15.0);
  v_cell = vec2(mod(glyph, 8.0), floor(glyph / 8.0));

  vec2 uv = p / u_view + vec2(0.5, ${CONTACT_Y});
  float sides = smoothstep(0.0, 0.16, min(uv.x, 1.0 - uv.x));
  float ends = smoothstep(0.0, 0.14, uv.y) * smoothstep(0.0, 0.05, 1.0 - uv.y);
  v_light = light * sides * ends * u_reveal;

  gl_Position = vec4(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 0.0, 1.0);
  gl_PointSize = u_size * (1.0 + wave * 0.18);
}`;

const FRAGMENT = `
precision mediump float;
uniform sampler2D u_atlas;
varying vec2 v_cell;
varying float v_light;
void main() {
  float ink = texture2D(u_atlas, (v_cell + gl_PointCoord) / vec2(8.0, 2.0)).r;
  gl_FragColor = vec4(vec3(ink * v_light * 1.25), 1.0);
}`;

export type HandsFrame = {
  /** 0 = hands out in the wings, 1 = fingertips touching. */
  progress: number;
  /** Seconds, for breathing and character churn. */
  time: number;
  /** Seconds since the last pulse left the fingertips, or null. */
  pulse: number | null;
  pulseStrength: number;
  /** 0–1 fade-in, for when the artwork arrives after the footer does. */
  reveal: number;
};

export type HandsRenderer = {
  resize: () => void;
  draw: (frame: HandsFrame) => void;
  dispose: () => void;
};

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("footer-hands: no shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
    throw new Error(`footer-hands: ${gl.getShaderInfoLog(shader)}`);
  }
  return shader;
}

function drawAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = ATLAS_COLS * ATLAS_CELL;
  canvas.height = ATLAS_ROWS * ATLAS_CELL;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("footer-hands: no 2d context");
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = `700 ${ATLAS_CELL * 0.84}px ui-monospace, Menlo, Consolas, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  RAMP.forEach((char, i) => {
    // Centre on the ink, not the em box, so light characters do not sink.
    const m = ctx.measureText(char);
    const x = ((i % ATLAS_COLS) + 0.5) * ATLAS_CELL;
    const y = (Math.floor(i / ATLAS_COLS) + 0.5) * ATLAS_CELL;
    ctx.fillText(char, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  });
  return canvas;
}

/** Interleaved vertices: rest xy, tone, depth, normal xy, side, seed, fingers ×4, wrist. */
const STRIDE = 13;

export function buildVertices(cloud: ArrayBuffer) {
  const view = new DataView(cloud);
  const count = Math.floor(cloud.byteLength / RECORD);
  const xs = new Float32Array(count);
  const ys = new Float32Array(count);
  const sides = new Uint8Array(count);
  const middle = (HANDS[0].tip[0] + HANDS[1].tip[0]) / 2;
  for (let i = 0; i < count; i++) {
    xs[i] = view.getUint16(i * RECORD, true) / 16 - 256;
    ys[i] = view.getUint16(i * RECORD + 2, true) / 16 - 256;
    sides[i] = xs[i] > middle ? 1 : 0;
  }
  const weights = skin(xs, ys, sides);
  const out = new Float32Array(count * STRIDE);
  for (let i = 0; i < count; i++) {
    const r = i * RECORD;
    const w = i * WEIGHTS;
    const seed = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    out.set(
      [
        xs[i], ys[i],
        view.getUint8(r + 4) / 255, view.getUint8(r + 5) / 255,
        view.getInt8(r + 6) / 127, view.getInt8(r + 7) / 127,
        sides[i], seed - Math.floor(seed),
        weights[w + 1], weights[w + 2], weights[w + 3], weights[w + 4],
        weights[w],
      ],
      i * STRIDE,
    );
  }
  return out;
}

/** Returns null when WebGL is unavailable; the caller shows the still instead. */
export function createHandsRenderer(canvas: HTMLCanvasElement, vertices: Float32Array): HandsRenderer | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;

  const program = gl.createProgram();
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw new Error(`footer-hands: ${gl.getProgramInfoLog(program)}`);
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  let offset = 0;
  for (const [name, size] of [["a_rest", 2], ["a_surface", 4], ["a_side", 1], ["a_seed", 1], ["a_fingers", 4], ["a_wrist", 1]] as const) {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, STRIDE * 4, offset * 4);
    offset += size;
  }

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawAtlas());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE); // light on black: overlaps add, order is irrelevant
  gl.clearColor(0, 0, 0, 1);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    turns: uniform("u_turns"), arm: uniform("u_arm"), tip: uniform("u_tip"), target: uniform("u_target"),
    roll: uniform("u_roll"), view: uniform("u_view"), size: uniform("u_size"), time: uniform("u_time"),
    scatter: uniform("u_scatter"), glow: uniform("u_glow"), pulse: uniform("u_pulse"), reveal: uniform("u_reveal"),
  };
  gl.uniform2fv(
    uniform("u_pivots"),
    HANDS.flatMap((h) => [h.wrist, h.knuckle, h.joint, h.middle[0], h.outer[0]].flat()),
  );

  const turns = new Float32Array(20);
  const arm = new Float32Array(4);
  const tip = new Float32Array(4);
  const target = new Float32Array(4);
  const roll = new Float32Array(2);
  const count = vertices.length / STRIDE;
  let viewWidth = 1;

  const setTurn = (into: Float32Array, i: number, degrees: number) => {
    const a = (degrees * Math.PI) / 180;
    into[i * 2] = Math.cos(a);
    into[i * 2 + 1] = Math.sin(a);
  };
  const JOINTS: readonly (keyof Pose)[] = ["wrist", "knuckle", "joint", "middle", "outer"];

  return {
    resize() {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(clientWidth * ratio);
      canvas.height = Math.round(clientHeight * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const scale = Math.max(clientHeight / VIEW_HEIGHT, clientWidth / MAX_VIEW_WIDTH);
      viewWidth = clientWidth / scale;
      gl.uniform2f(at.view, viewWidth, clientHeight / scale);
      gl.uniform1f(at.size, ROW * 1.12 * scale * ratio);
    },

    draw({ progress, time, pulse, pulseStrength, reveal }) {
      const kick = pulse === null ? 0 : Math.sin(pulse * 7) * Math.exp(-pulse * 2.6) * 1.1 * pulseStrength;
      for (const side of [0, 1] as const) {
        const pose = poseAt(side, progress, time, kick);
        JOINTS.forEach((joint, j) => setTurn(turns, side * 5 + j, pose[joint]));
        setTurn(arm, side, pose.arm);
        roll[side] = Math.sin((pose.roll * Math.PI) / 180);
        tip.set(posedTip(side, pose), side * 2);
        target.set(tipAt(side, progress, time, viewWidth), side * 2);
      }
      gl.uniform2fv(at.turns, turns);
      gl.uniform2fv(at.arm, arm);
      gl.uniform2fv(at.tip, tip);
      gl.uniform2fv(at.target, target);
      gl.uniform1fv(at.roll, roll);
      gl.uniform1f(at.time, time % 1000);
      gl.uniform1f(at.scatter, Math.max(0, 1 - progress / 0.72) ** 1.5);
      gl.uniform1f(at.glow, Math.max(0, (progress - 0.45) / 0.55) ** 3);
      const strength = pulse === null ? 0 : Math.exp(-pulse * 1.1) * Math.min(1, pulse * 12) * pulseStrength;
      gl.uniform2f(at.pulse, (pulse ?? 0) * 190, strength);
      gl.uniform1f(at.reveal, reveal);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    },

    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    },
  };
}
