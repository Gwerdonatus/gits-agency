// The skeleton for the footer hands, in the pixel space of the 736×414 artwork
// (y points down). Everything that decides how the hands move lives here;
// renderer.ts only draws the result.

export type Vec = readonly [number, number];

/** Rotations in degrees. Positive is clockwise on screen. */
export type Pose = {
  wrist: number;
  /** Index finger, at the knuckle and at the middle joint. */
  knuckle: number;
  joint: number;
  /** Middle fingers together, then whatever is left (thumb / little finger). */
  middle: number;
  outer: number;
  /** Whole arm, about the fingertip. */
  arm: number;
  /** Turn about the forearm's own axis, which slides near over far. */
  roll: number;
};

type Hand = {
  wrist: Vec;
  /** Unit vector from the forearm towards the fingers. */
  reach: 1 | -1;
  knuckle: Vec;
  joint: Vec;
  tip: Vec;
  middle: readonly Vec[];
  outer: readonly Vec[];
  /** Bones that never bend, so glyphs near them are not claimed by a finger. */
  palm: readonly Vec[];
  /** Arriving relaxed, and stretched out at the moment of contact. */
  relaxed: Pose;
  reaching: Pose;
};

export const HANDS: readonly [Hand, Hand] = [
  {
    wrist: [78, 118],
    reach: 1,
    knuckle: [235, 126],
    joint: [288, 152],
    tip: [330, 216],
    middle: [[246, 178], [272, 205], [283, 257]],
    outer: [[186, 186], [212, 215], [212, 252]],
    palm: [[78, 118], [150, 130], [215, 140]],
    relaxed: { wrist: 9, knuckle: 12, joint: 16, middle: 12, outer: 10, arm: -2, roll: 26 },
    reaching: { wrist: -1, knuckle: -4, joint: -11, middle: -1, outer: 0, arm: 0, roll: 0 },
  },
  {
    wrist: [652, 212],
    reach: -1,
    knuckle: [556, 196],
    joint: [488, 199],
    tip: [427, 203],
    middle: [[562, 262], [545, 290], [540, 340]],
    outer: [[604, 270], [602, 300], [598, 335]],
    palm: [[652, 212], [600, 225], [512, 262]],
    relaxed: { wrist: -11, knuckle: -10, joint: -20, middle: 12, outer: 15, arm: -5, roll: -24 },
    reaching: { wrist: 1, knuckle: 2, joint: 0, middle: 0, outer: 0, arm: 0, roll: 0 },
  },
];

/** How far depth slides sideways at full roll, in artwork px. */
export const DEPTH = 26;
/** Rough depth of the surface at a fingertip, 0–1. */
const TIP_DEPTH = 0.3;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ── Skinning ─────────────────────────────────────────────────────────────────

/** Distance to a polyline, and how far along it (in px) the nearest point is. */
function along(path: readonly Vec[], x: number, y: number) {
  let best = Infinity;
  let at = 0;
  let walked = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, ay] = path[i];
    const dx = path[i + 1][0] - ax;
    const dy = path[i + 1][1] - ay;
    const length = Math.hypot(dx, dy);
    const t = clamp01(((x - ax) * dx + (y - ay) * dy) / (length * length));
    const d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
    if (d < best) {
      best = d;
      at = walked + t * length;
    }
    walked += length;
  }
  return { distance: best, at };
}

/** wrist, knuckle, joint, middle, outer */
export const WEIGHTS = 5;

/**
 * How strongly each joint moves each glyph. Every glyph is claimed by its
 * nearest bone, then the weights are blurred across touching glyphs so skin
 * stretches over a knuckle instead of tearing along the boundary.
 */
export function skin(xs: Float32Array, ys: Float32Array, sides: Uint8Array) {
  const count = xs.length;
  let weights = new Float32Array(count * WEIGHTS);

  for (let i = 0; i < count; i++) {
    const hand = HANDS[sides[i]];
    const x = xs[i];
    const y = ys[i];
    const index = along([hand.knuckle, hand.joint, hand.tip], x, y);
    const middle = along(hand.middle, x, y);
    const outer = along(hand.outer, x, y);
    const palm = along(hand.palm, x, y);
    const nearest = Math.min(index.distance, middle.distance, outer.distance, palm.distance);
    const phalanx = Math.hypot(hand.joint[0] - hand.knuckle[0], hand.joint[1] - hand.knuckle[1]);
    const o = i * WEIGHTS;

    weights[o] = smooth(-34, 34, (x - hand.wrist[0]) * hand.reach);
    if (nearest === index.distance) {
      weights[o + 1] = smooth(0, phalanx * 0.7, index.at);
      weights[o + 2] = smooth(phalanx * 0.75, phalanx * 1.25, index.at);
    } else if (nearest === middle.distance) {
      weights[o + 3] = smooth(0, 42, middle.at);
    } else if (nearest === outer.distance) {
      weights[o + 4] = smooth(0, 38, outer.at);
    }
  }

  // Neighbours within one glyph step. Fingers separated by a gap are not
  // neighbours, so they stay free to move apart.
  const CELL = 4;
  const key = (cx: number, cy: number) => cy * 4096 + cx;
  const buckets = new Map<number, number[]>();
  for (let i = 0; i < count; i++) {
    const k = key(Math.floor((xs[i] + 256) / CELL), Math.floor(ys[i] / CELL));
    const bucket = buckets.get(k);
    if (bucket) bucket.push(i);
    else buckets.set(k, [i]);
  }
  const neighbours: number[][] = Array.from({ length: count }, (_, i) => {
    const cx = Math.floor((xs[i] + 256) / CELL);
    const cy = Math.floor(ys[i] / CELL);
    const found: number[] = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        for (const j of buckets.get(key(cx + dx, cy + dy)) ?? []) {
          if (j !== i && Math.abs(xs[j] - xs[i]) < 2.6 && Math.abs(ys[j] - ys[i]) < 3.6) found.push(j);
        }
      }
    }
    return found;
  });
  for (let pass = 0; pass < 14; pass++) {
    const next = new Float32Array(weights);
    for (let i = 0; i < count; i++) {
      const near = neighbours[i];
      if (!near.length) continue;
      for (let w = 1; w < WEIGHTS; w++) {
        let sum = 0;
        for (const j of near) sum += weights[j * WEIGHTS + w];
        next[i * WEIGHTS + w] = lerp(weights[i * WEIGHTS + w], sum / near.length, 0.6);
      }
    }
    weights = next;
  }
  return weights;
}

// ── Choreography ─────────────────────────────────────────────────────────────

const POSE_KEYS = ["wrist", "knuckle", "joint", "middle", "outer", "arm", "roll"] as const;

/**
 * Each joint covers its own stretch of the journey: the arm settles, the wrist
 * follows, and the index finger is the last thing to straighten.
 */
const TIMING: Record<keyof Pose, readonly [number, number]> = {
  arm: [0, 0.8],
  roll: [0.05, 0.9],
  wrist: [0.15, 0.92],
  outer: [0.2, 0.9],
  middle: [0.25, 0.95],
  knuckle: [0.35, 0.97],
  joint: [0.45, 1],
};

export function poseAt(side: 0 | 1, progress: number, time: number, kick: number): Pose {
  const hand = HANDS[side];
  const pose = {} as Pose;
  for (const key of POSE_KEYS) {
    const [from, to] = TIMING[key];
    pose[key] = lerp(hand.relaxed[key], hand.reaching[key], smooth(from, to, progress));
  }
  // Breathing. The fingertip is pinned afterwards, so this never breaks contact.
  const t = time + side * 1.7;
  pose.wrist += Math.sin(t * 0.8) * 0.9 + kick * (side ? -1 : 1);
  pose.middle += Math.sin(t * 0.95 + 0.6) * 1.8 + kick * 2;
  pose.outer += Math.sin(t * 0.7 + 2.1) * 1.8 - kick * 1.5;
  pose.roll += Math.sin(t * 0.55) * 3;
  return pose;
}

function rotate([x, y]: Vec, [px, py]: Vec, degrees: number): Vec {
  const a = (degrees * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c];
}

/** Where the posed fingertip lands before the arm is placed. Mirrors the vertex shader. */
export function posedTip(side: 0 | 1, pose: Pose): Vec {
  const hand = HANDS[side];
  let p: Vec = rotate(hand.tip, hand.joint, pose.joint);
  p = rotate(p, hand.knuckle, pose.knuckle);
  p = rotate(p, hand.wrist, pose.wrist);
  return [p[0], p[1] + TIP_DEPTH * DEPTH * Math.sin((pose.roll * Math.PI) / 180)];
}

/**
 * Fingertip position relative to the point of contact. Steers each arm: the
 * hand is hung from this point, so at progress 1 both tips are exactly at 0,0
 * whatever the joints are doing.
 */
export function tipAt(side: 0 | 1, progress: number, time: number, span: number): Vec {
  const left = (1 - progress) ** 1.35; // fast in from the wings, unhurried at the end
  const sway = Math.min(1, left * 6);
  const direction = side ? 1 : -1;
  return [
    direction * left * span * 0.38 + Math.sin(time * 0.6 + side * 2) * 1.6 * sway,
    left * (side ? 44 : 4) + Math.sin(time * 0.85 + side) * 2.2 * sway,
  ];
}
