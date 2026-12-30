import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// A sphere built from wavy layers of small bricks. Bricks near a touch slide
// out, and the sphere parts at its middle layer to show the core that drives it. Lengths and
// camera match scripts/art/layered-sphere.py, so the still picture behind it
// lines up. Z is up.

const RADIUS = 1.5;
const LAYERS = 60;
const BRICKS_ROUND = 52;
const CAVITY = 1.02;
const ARC_STEPS = 4;
const THICKNESS = ((RADIUS * 2) / LAYERS) * 0.58;
const BEVEL = 0.0125;
const COLOURS: [number, string][] = [
  [0, "#0b1a44"],
  [0.24, "#1238a0"],
  [0.46, "#2f6df0"],
  [0.62, "#9dc0fa"],
  [0.76, "#f4f7fc"],
  [1, "#ffffff"],
];

function layerColour(t: number) {
  const next = Math.max(1, COLOURS.findIndex(([stop]) => stop >= t));
  const [a, from] = COLOURS[next - 1];
  const [b, to] = COLOURS[next];
  return new THREE.Color(from).lerp(new THREE.Color(to), (t - a) / (b - a));
}

type Brick = { centre: THREE.Vector3; lid: boolean; reach: number; stiff: number };

/** Every brick in one mesh. Positions are (angle, radius, height) and are bent
 *  into place in the vertex shader. */
function buildBricks() {
  const bricks: Brick[] = [];
  const position: number[] = [];
  const normal: number[] = [];
  const colour: number[] = [];
  const brick: number[] = []; // layer radius, layer height 0..1, middle angle, id
  const inside: number[] = []; // cavity radius, half (0 base, 1 lid), on the cut
  const index: number[] = [];

  for (let layer = 0; layer < LAYERS; layer++) {
    const t = (layer + 0.5) / LAYERS;
    const z = -1 + 2 * t;
    const outer = Math.sqrt(1 - z * z) * RADIUS;
    const inner = Math.min(
      Math.sqrt(Math.max(0.0004, CAVITY * CAVITY - z * z * RADIUS * RADIUS)),
      outer - 0.05,
    );
    const lid = layer >= LAYERS / 2;
    const cut = layer === LAYERS / 2 || layer === LAYERS / 2 - 1 ? 1 : 0;
    const count = Math.max(7, Math.round((BRICKS_ROUND * outer) / RADIUS));
    const shade = layerColour(t);
    // Rows across the brick: radius, height, normal (outward, up).
    const h = THICKNESS;
    const b = BEVEL;
    const rows = [
      [inner, 0, 0, -1],
      [outer - b, 0, 0, -1],
      [outer - b * 0.3, b * 0.3, 0.7, -0.7],
      [outer, b, 1, 0],
      [outer, h - b, 1, 0],
      [outer - b * 0.3, h - b * 0.3, 0.7, 0.7],
      [outer - b, h, 0, 1],
      [inner, h, 0, 1],
      [inner, h, -1, 0],
      [inner, 0, -1, 0],
    ];

    for (let n = 0; n < count; n++) {
      const step = (Math.PI * 2) / count;
      const middle = (n + (layer % 2) / 2) * step;
      const id = bricks.length;
      const random = (Math.sin(id * 127.1) * 43758.5453) % 1;
      const chance = Math.abs(random);
      bricks.push({
        centre: new THREE.Vector3(
          Math.cos(middle) * outer,
          Math.sin(middle) * outer,
          z * RADIUS,
        ),
        lid,
        reach: 0.2 + 0.55 * chance * chance,
        stiff: 90 + 90 * chance,
      });
      const vertex = (a: number, r: number, dz: number, nr: number, nz: number, na: number) => {
        position.push(a, r, dz);
        normal.push(nr, nz, na);
        colour.push(shade.r, shade.g, shade.b);
        brick.push(outer, z, middle, id);
        inside.push(inner, lid ? 1 : 0, cut);
      };
      // A hair of overlap, so no light shows between neighbours at rest.
      const start = middle - step / 2 - 0.0006 / outer;
      const span = step + 0.0012 / outer;

      let base = position.length / 3;
      for (const [r, dz, nr, nz] of rows)
        for (let s = 0; s <= ARC_STEPS; s++)
          vertex(start + (span * s) / ARC_STEPS, r, dz, nr, nz, 0);
      for (let row = 0; row < rows.length - 1; row++) {
        if (row === 7) continue; // same edge, two normals
        for (let s = 0; s < ARC_STEPS; s++) {
          const i = base + row * (ARC_STEPS + 1) + s;
          const j = i + ARC_STEPS + 1;
          index.push(i, i + 1, j, i + 1, j + 1, j);
        }
      }
      for (const side of [-1, 1]) {
        base = position.length / 3;
        const a = side < 0 ? start : start + span;
        const outline = [0, 1, 3, 4, 6, 7];
        for (const row of outline) vertex(a, rows[row][0], rows[row][1], 0, 0, side);
        for (let i = 1; i < outline.length - 1; i++)
          if (side < 0) index.push(base, base + i, base + i + 1);
          else index.push(base, base + i + 1, base + i);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colour, 3));
  geometry.setAttribute("brick", new THREE.Float32BufferAttribute(brick, 4));
  geometry.setAttribute("inside", new THREE.Float32BufferAttribute(inside, 3));
  geometry.setIndex(index);
  return { geometry, bricks };
}

const VERTEX_HEAD = /* glsl */ `
uniform float uPhase;
uniform float uOpen;
uniform sampler2D uOut;
uniform mat4 uHalf[2];
attribute vec4 brick;
attribute vec3 inside;
varying float vShade;
varying vec3 vCoreLight;
`;
const VERTEX_NORMAL = /* glsl */ `
int half_ = int(inside.y + .5);
int id = int(brick.w + .5);
vec2 slide = texelFetch(uOut, ivec2(id % 64, id / 64), 0).xy;
float ca = cos(position.x), sa = sin(position.x);
vec2 flat_ = position.y * vec2(ca, sa);
float z0 = brick.y;
float fade = pow(1. - z0 * z0, .62);
float a1 = flat_.x * 2.2 + z0 * 1.8 + .5 - uPhase;
float a2 = flat_.y * 1.2 - .3;
float a3 = flat_.x * 3.4 - flat_.y * 1.5 + z0 * 2.6 + 1. - uPhase;
float wave = fade * (.17 * sin(a1) * cos(a2) + .085 * sin(a3));
vec2 slope = fade * vec2(.374 * cos(a1) * cos(a2) + .289 * cos(a3), -.204 * sin(a1) * sin(a2) - .1275 * cos(a3));
vec3 bent = vec3(normal.x * ca - normal.z * sa, normal.x * sa + normal.z * ca, normal.y);
bent = normalize(vec3(bent.xy - bent.z * slope, bent.z));
vec3 objectNormal = normalize(mat3(uHalf[half_]) * bent);
`;
const VERTEX_PLACE = /* glsl */ `
// Narrow each layer where the wave lifts it, so the outline stays a circle.
float lifted = clamp(z0 + wave / ${RADIUS.toFixed(1)}, -.999, .999);
float fit = sqrt(max(1. - lifted * lifted, 1e-4)) / sqrt(1. - z0 * z0);
vec3 placed = vec3(flat_ * fit, z0 * ${RADIUS.toFixed(1)} + wave + position.z);
vec2 away = vec2(cos(brick.z), sin(brick.z));
placed += vec3(away, z0 * .3) * slide.x;
// Surfaces deep between the bricks fall into shadow.
float depth = brick.x + slide.y - position.y - slide.x;
float outerShade = 1. - smoothstep(-.004, .05, depth) * .98;
float innerShade = (1. - smoothstep(0., .16, position.y - inside.x) * .8) * uOpen;
float cutFace = inside.z * abs(normal.y) * uOpen * (half_ == 1 ? step(normal.y, 0.) : step(0., normal.y));
outerShade *= mix(mix(.6, 1., abs(normal.x) + abs(normal.z)), 1., smoothstep(0., .12, slide.x));
outerShade *= mix(.3, 1., smoothstep(-1.45, .35, placed.z));
vShade = max(max(outerShade, innerShade * .5), cutFace * .6);
vec3 toCore = vec3(0., 0., half_ == 1 ? -.35 : .35) - placed;
float far = length(toCore);
float hollow = max(max(1. - smoothstep(0., .3, position.y - inside.x), cutFace), 0.);
vCoreLight = vec3(.5, .72, 1.) * uOpen * hollow * max(dot(bent, toCore / far), 0.) * 1.25 / (.3 + far * far);
vec3 transformed = (uHalf[half_] * vec4(placed, 1.)).xyz;
// A brick's ends only exist once it slides out; at rest they would only fleck.
if (abs(normal.z) > .5 && slide.x < .012) transformed = vec3(0.);
`;

export type SphereScene = {
  setOpen(open: boolean): void;
  setVisible(visible: boolean): void;
  destroy(): void;
};

export function createSphere(
  host: HTMLElement,
  options: { still: boolean; onReady(): void; onTap(): void },
): SphereScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  const canvas = renderer.domElement;
  host.append(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    THREE.MathUtils.radToDeg(2 * Math.atan(15 / 79)),
    1,
    1,
    40,
  );
  camera.up.set(0, 0, 1);
  camera.position.set(0, -11, 1.75);
  camera.lookAt(0, 0, -0.04);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.03).texture;
  scene.environment = environment;
  scene.environmentRotation.set(Math.PI / 2, 0, 0);
  scene.environmentIntensity = 0.2;
  const key = new THREE.DirectionalLight("#fffaf4", 3);
  key.position.set(-3.8, -4.2, 4.8);
  const fill = new THREE.DirectionalLight("#a9c4ff", 0.5);
  fill.position.set(5, -3, 1.5);
  scene.add(key, fill);

  // ── The bricks ───────────────────────────────────────────────────────────
  const { geometry, bricks } = buildBricks();
  const rowsNeeded = Math.ceil(bricks.length / 64);
  const slides = new Float32Array(64 * rowsNeeded * 2);
  const slideMap = new THREE.DataTexture(slides, 64, rowsNeeded, THREE.RGFormat, THREE.FloatType);
  slideMap.needsUpdate = true;
  const halves = [new THREE.Matrix4(), new THREE.Matrix4()];
  const uniforms = {
    uPhase: { value: 0 },
    uOpen: { value: 0 },
    uOut: { value: slideMap },
    uHalf: { value: halves },
  };
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.36,
    clearcoat: 0.3,
    clearcoatRoughness: 0.2,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${VERTEX_HEAD}`)
      .replace("#include <beginnormal_vertex>", VERTEX_NORMAL)
      .replace("#include <begin_vertex>", VERTEX_PLACE);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying float vShade;\nvarying vec3 vCoreLight;",
      )
      .replace(
        "#include <emissivemap_fragment>",
        "totalEmissiveRadiance += vCoreLight * (diffuseColor.rgb * .75 + .12);",
      )
      .replace(
        "#include <aomap_fragment>",
        `reflectedLight.directDiffuse *= vShade;
        reflectedLight.indirectDiffuse *= vShade;
        reflectedLight.directSpecular *= vShade;
        reflectedLight.indirectSpecular *= vShade;
        #ifdef USE_CLEARCOAT
          clearcoatSpecularDirect *= vShade;
          clearcoatSpecularIndirect *= vShade;
        #endif`,
      );
  };
  const sphere = new THREE.Mesh(geometry, material);
  sphere.frustumCulled = false;
  scene.add(sphere);

  // ── The core: a light held in steel rings, like a watch movement ─────────
  const core = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({
    color: "#eef3fb",
    metalness: 1,
    roughness: 0.36,
    envMapIntensity: 9,
    emissive: "#7fa6ee",
    emissiveIntensity: 0.16,
  });
  const lamp = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  lamp.onBeforeCompile = (shader) => {
    // Brightest in the middle, falling to blue at the rim, like lit glass.
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vFacing;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvFacing = normalize(normalMatrix * normal);");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vFacing;")
      .replace(
        "#include <opaque_fragment>",
        "outgoingLight = mix(vec3(.10, .30, .95), vec3(1.), smoothstep(.12, .82, normalize(vFacing).z));\n#include <opaque_fragment>",
      );
  };
  const lampShape = new THREE.SphereGeometry(0.27, 64, 48);
  core.add(new THREE.Mesh(lampShape, lamp));

  const shapes: THREE.BufferGeometry[] = [lampShape];
  /** A flat steel ring, square in section, with minute marks or a bead. */
  function steelRing(radius: number, width: number, marks: number) {
    const ring = new THREE.Group();
    const half = width / 2;
    const band = new THREE.LatheGeometry(
      [
        [radius - half, -0.026],
        [radius + half, -0.026],
        [radius + half, 0.026],
        [radius - half, 0.026],
        [radius - half, -0.026],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      128,
    );
    band.rotateX(Math.PI / 2);
    const flat = band.toNonIndexed();
    flat.computeVertexNormals();
    band.dispose();
    shapes.push(flat);
    ring.add(new THREE.Mesh(flat, steel));
    if (marks) {
      const mark = new THREE.BoxGeometry(0.055, 0.012, 0.016);
      shapes.push(mark);
      const dial = new THREE.InstancedMesh(mark, steel, marks);
      const spin = new THREE.Matrix4();
      for (let i = 0; i < marks; i++) {
        const long = i % 5 === 0 ? 1.7 : 1;
        spin
          .makeRotationZ((i / marks) * Math.PI * 2)
          .multiply(new THREE.Matrix4().makeTranslation(radius - half - 0.025 * long, 0, 0))
          .multiply(new THREE.Matrix4().makeScale(long, long, 1));
        dial.setMatrixAt(i, spin);
      }
      ring.add(dial);
    }
    const bead = new THREE.SphereGeometry(0.042, 24, 16);
    shapes.push(bead);
    const jewel = new THREE.Mesh(bead, lamp);
    jewel.position.set(radius, 0, 0);
    ring.add(jewel);
    core.add(ring);
    return ring;
  }
  const rings = [
    steelRing(0.44, 0.06, 0),
    steelRing(0.64, 0.085, 48),
    steelRing(0.94, 0.11, 60),
  ];

  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 128;
  const paint = glowCanvas.getContext("2d");
  if (paint) {
    const gradient = paint.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(190,214,255,.8)");
    gradient.addColorStop(0.3, "rgba(80,140,255,.26)");
    gradient.addColorStop(1, "rgba(40,100,255,0)");
    paint.fillStyle = gradient;
    paint.fillRect(0, 0, 128, 128);
  }
  const glowMap = new THREE.CanvasTexture(glowCanvas);
  glowMap.colorSpace = THREE.SRGBColorSpace;
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowMap,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  glow.scale.setScalar(3);
  core.add(glow);
  scene.add(core);

  // ── Touch ────────────────────────────────────────────────────────────────
  const ray = new THREE.Raycaster();
  const ball = new THREE.Sphere(new THREE.Vector3(), RADIUS);
  const pointer = new THREE.Vector2();
  const touch = { on: false, seen: false, until: 0, strength: 1 };
  const spot = new THREE.Vector3();
  const local = new THREE.Ray();
  const back = new THREE.Matrix4();
  const found = new THREE.Vector3();
  let spotLid = false;
  let hasSpot = false;

  /** Where a screen point lands on the sphere, in the sphere's own space. */
  function aim(x: number, y: number) {
    ray.setFromCamera(pointer.set(x, y), camera);
    let nearest = Infinity;
    hasSpot = false;
    halves.forEach((half, i) => {
      local.copy(ray.ray).applyMatrix4(back.copy(half).invert());
      if (!local.intersectSphere(ball, found)) return;
      const lid = i === 1;
      if (uniforms.uOpen.value > 0.05 && found.z > 0 !== lid) return;
      const distance = local.origin.distanceTo(found);
      if (distance >= nearest) return;
      nearest = distance;
      hasSpot = true;
      spotLid = lid;
      spot.copy(found);
    });
  }

  const toView = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return [
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    ] as const;
  };
  let view: readonly [number, number] = [0, 0];
  let pressed: { x: number; y: number; at: number } | null = null;
  const onMove = (event: PointerEvent) => {
    view = toView(event);
    touch.on = touch.seen = true;
    touch.until = event.pointerType === "mouse" ? Infinity : performance.now() + 900;
    wake();
  };
  const onDown = (event: PointerEvent) => {
    pressed = { x: event.clientX, y: event.clientY, at: performance.now() };
    onMove(event);
  };
  const onUp = (event: PointerEvent) => {
    const tap =
      pressed &&
      performance.now() - pressed.at < 400 &&
      Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < 8;
    pressed = null;
    if (!tap) return;
    aim(...toView(event));
    if (hasSpot || uniforms.uOpen.value > 0.5) options.onTap();
  };
  const onLeave = (event: PointerEvent) => {
    pressed = null;
    if (event.pointerType === "mouse") touch.on = false;
    wake();
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointercancel", onLeave);

  // ── Frame ────────────────────────────────────────────────────────────────
  const speed = new Float32Array(bricks.length);
  const lean = new THREE.Vector2();
  const matrix = new THREE.Matrix4();
  const turn = new THREE.Euler();
  let wanted = 0;
  let opening = 0;
  let openSpeed = 0;
  let time = 0;
  let last = 0;
  let frame = 0;
  let visible = false;
  let ready = false;
  let slow = 0;
  let resting = false;

  function place() {
    const o = opening;
    const size = 1 - 0.25 * o;
    [0, 1].forEach((i) => {
      const lid = i === 1;
      turn.set(
        (lid ? -0.5 : 0.2) * o + lean.y,
        0,
        (lid ? 0.9 : -0.25) * o + lean.x,
      );
      halves[i]
        .makeRotationFromEuler(turn)
        .premultiply(matrix.makeTranslation(0, (lid ? 0.35 : 0) * o, (lid ? 1.02 : -0.62) * o))
        .premultiply(matrix.makeScale(size, size, size));
    });
    uniforms.uOpen.value = THREE.MathUtils.clamp(o, 0, 1);
    const shown = THREE.MathUtils.smoothstep(o, 0.25, 1);
    core.visible = shown > 0.001;
    core.position.set(0, -0.1, 0.16 * size);
    core.scale.setScalar(Math.max(shown * size * 1.05, 0.001));
    // Each ring keeps its own steady time.
    rings[0].rotation.set(1.15 + time * 0.5, 0.35, time * 0.3);
    rings[1].rotation.set(0.95 + 0.25 * Math.sin(time * 0.3), 0.5, time * -0.22);
    rings[2].rotation.set(0.3 + 0.1 * Math.sin(time * 0.4), -0.16, time * 0.14);
    glow.material.opacity = shown;
  }

  function draw(now: number) {
    frame = 0;
    const gap = (now - last) / 1000;
    const dt = Math.min(gap || 0.016, 0.04);
    last = now;
    const instant = options.still;
    if (!instant) time += dt;
    uniforms.uPhase.value = time * 0.55;

    if (touch.on && now > touch.until) touch.on = false;
    // Until someone touches it, a soft ripple shows that it can move.
    const inviting = !touch.seen && !instant && !resting && wanted === 0;
    if (touch.on) aim(...view);
    else if (inviting) aim(0.36 * Math.sin(time * 0.5), 0.34 * Math.sin(time * 0.83 + 1));
    else hasSpot = false;
    const strength = touch.on ? 1 : 0.42 * THREE.MathUtils.smoothstep(time, 1, 3);

    lean.x += ((touch.on ? view[0] * 0.16 : 0) - lean.x) * (instant ? 1 : 0.06);
    lean.y += ((touch.on ? -view[1] * 0.09 : 0) - lean.y) * (instant ? 1 : 0.06);

    let moving = 0;
    bricks.forEach((brick, i) => {
      let target = 0;
      let around = 0;
      if (hasSpot && (opening < 0.05 || brick.lid === spotLid)) {
        const near = Math.exp(-brick.centre.distanceToSquared(spot) / 0.15);
        target = near * brick.reach * strength * 1.5;
        around = near * 0.2 * strength;
      }
      const at = i * 2;
      if (instant) slides[at] = target;
      else {
        speed[i] += ((target - slides[at]) * brick.stiff - speed[i] * 11) * dt;
        slides[at] += speed[i] * dt;
      }
      slides[at + 1] += (around - slides[at + 1]) * (instant ? 1 : 0.18);
      moving += Math.abs(slides[at] - target);
    });
    slideMap.needsUpdate = true;

    if (instant) opening = wanted;
    else {
      openSpeed += ((wanted - opening) * 34 - openSpeed * 8.2) * dt;
      opening += openSpeed * dt;
    }
    place();
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      options.onReady();
    }
    // Without a graphics chip: fewer pixels first, then move only when used.
    if (gap > 0.07 && gap < 1) slow++;
    else slow = Math.max(0, slow - 1);
    if (slow > 12) {
      slow = 0;
      if (renderer.getPixelRatio() > 1) renderer.setPixelRatio(1);
      else resting = true;
    }
    const settled = moving < 0.5 && Math.abs(wanted - opening) + Math.abs(openSpeed) < 0.004;
    if (instant ? moving > 0.01 : !resting || touch.on || !settled) wake();
  }
  function wake() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  });
  resize.observe(host);

  return {
    setOpen(open) {
      wanted = open ? 1 : 0;
      touch.seen = true;
      wake();
    },
    setVisible(now) {
      visible = now;
      if (now) {
        last = 0;
        wake();
      } else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    destroy() {
      visible = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      geometry.dispose();
      material.dispose();
      slideMap.dispose();
      shapes.forEach((shape) => shape.dispose());
      steel.dispose();
      lamp.dispose();
      glowMap.dispose();
      glow.material.dispose();
      room.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
