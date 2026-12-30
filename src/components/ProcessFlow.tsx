"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "framer-motion";
import styles from "./ProcessFlow.module.css";

const STEPS = [
  {
    title: "Discovery",
    subtitle: "Align & de-risk",
    body: "We clarify goals, users, constraints, and success metrics. Then we define scope and a realistic plan.",
    badge: "01",
  },
  {
    title: "Strategy & Architecture",
    subtitle: "Design the system",
    body: "We map flows, data, and integrations, choosing the right stack and structure for scalability.",
    badge: "02",
  },
  {
    title: "Design & Build",
    subtitle: "Iterate fast, build clean",
    body: "We design interfaces and ship in iterations with constant feedback, quality checks, and clear progress.",
    badge: "03",
  },
  {
    title: "Launch",
    subtitle: "Go live with confidence",
    body: "We deploy, monitor, and validate in production, ensuring performance, stability, and smooth rollout.",
    badge: "04",
  },
  {
    title: "Scale & Support",
    subtitle: "Improve continuously",
    body: "We optimize, expand features, and support long-term growth, acting like your technical partner.",
    badge: "05",
  },
] as const;

const LAST = STEPS.length - 1;
/** Page scroll, in px, that moves the cards on by one. */
const SCROLL_PER_STEP = 260;
const WAVE_W = 1200;
const WAVE_H = 80;
const WAVE_PATH =
  "M0 40 C120 10 240 70 360 40 C480 10 600 70 720 40 C840 10 960 70 1080 40 C1140 25 1170 20 1200 30";
// Settles without overshooting, and keeps its speed when interrupted.
const GLIDE = { type: "spring", stiffness: 120, damping: 24, mass: 1 } as const;

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

function StepCard({
  step,
  index,
  active,
  position,
}: {
  step: (typeof STEPS)[number];
  index: number;
  active: boolean;
  position: MotionValue<number>;
}) {
  const reduced = useReducedMotion();
  const distance = (p: number) => Math.abs(p - index);
  const opacity = useTransform(position, (p) =>
    distance(p) < 1
      ? 1 - 0.45 * distance(p)
      : Math.max(0.2, 0.9 - 0.35 * distance(p)),
  );
  const y = useTransform(position, (p) => 10 * Math.min(1, distance(p)));
  const lit = useTransform(position, (p) => Math.max(0, 1 - distance(p)));

  return (
    <motion.div
      className="relative shrink-0"
      style={{ width: "var(--card)", opacity, y }}
    >
      <div
        className="absolute inset-0 rounded-[40px]"
        style={{
          boxShadow:
            "0 16px 36px rgba(0,0,0,0.08), 0 2px 10px rgba(0,0,0,0.04)",
        }}
      />
      <motion.div
        className="absolute inset-0 rounded-[40px]"
        style={{
          opacity: lit,
          boxShadow:
            "0 32px 90px rgba(0,0,0,0.18), 0 10px 22px rgba(0,0,0,0.06)",
        }}
      />
      <div className="relative h-full overflow-hidden rounded-[40px] border border-black/10 bg-white p-9 md:p-10">
        {/* Glow, brightest on the card in the middle */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ opacity: lit }}
        >
          <motion.div
            className="absolute -inset-24"
            style={{
              background:
                "radial-gradient(circle at 30% 25%, rgba(37,99,235,0.28), rgba(37,99,235,0.0) 55%)",
            }}
            animate={
              reduced || !active
                ? undefined
                : {
                    x: [null, 14, -10, 0],
                    y: [null, -10, 12, 0],
                    opacity: [null, 1, 0.9, 0.85],
                  }
            }
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </motion.div>

        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div className="text-sm tracking-[0.25em] text-gray-500 uppercase">
              Step {step.badge}
            </div>

            <div
              className="h-10 w-10 rounded-2xl transition duration-300 flex items-center justify-center font-medium"
              style={{
                background: active ? "#2563eb" : "rgb(17,24,39)",
                color: "white",
                boxShadow: active ? "0 0 22px rgba(37,99,235,0.55)" : "none",
              }}
            >
              {index + 1}
            </div>
          </div>

          <h3
            className="mt-6 text-2xl font-medium text-gray-900 transition duration-300"
            style={{
              textShadow: active ? "0 0 18px rgba(37,99,235,0.35)" : "none",
            }}
          >
            {step.title}
          </h3>

          <p className="mt-2 text-gray-500">{step.subtitle}</p>

          <p className="mt-6 text-gray-700 leading-relaxed">{step.body}</p>

          <div
            className="mt-10 h-[2px] w-16 transition duration-300"
            style={{
              background: active
                ? "rgba(37,99,235,0.8)"
                : "rgba(17,24,39,0.15)",
              boxShadow: active ? "0 0 18px rgba(37,99,235,0.25)" : "none",
            }}
          />
        </div>
      </div>
    </motion.div>
  );
}

export default function ProcessFlow() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const dragging = useRef(false);
  /** Set while the page is on its way to a card that was asked for. */
  const seeking = useRef(0);

  // The cards' offset is the one moving value. The dot, the blue line and the
  // cards' looks are all worked out from it, so nothing can fall out of step.
  const x = useMotionValue(0);
  const step = useMotionValue(588);
  const dots = useMotionValue({ first: 0, last: 0, width: 1, heights: [40] });
  const position = useTransform(() => clamp(-x.get() / step.get(), 0, LAST));
  const orbX = useTransform(() => {
    const { first, last } = dots.get();
    return first + ((last - first) * position.get()) / LAST;
  });
  const orbY = useTransform(() => {
    const { width, heights } = dots.get();
    const at = clamp(orbX.get() / width, 0, 1) * (heights.length - 1);
    const low = Math.floor(at);
    const high = Math.min(low + 1, heights.length - 1);
    const height = heights[low] + (heights[high] - heights[low]) * (at - low);
    return ((height - WAVE_H / 2) / WAVE_H) * 56;
  });
  const unfilled = useTransform(() => dots.get().width - orbX.get());
  const fill = useMotionTemplate`inset(-30px ${unfilled}px -30px -30px)`;
  const [dragLeft, setDragLeft] = useState(0);

  const reactId = useId();
  const gradId = `gits-${reactId.replace(/:/g, "")}-waveGrad`;

  const glideTo = useCallback(
    (index: number) => {
      activeRef.current = index;
      setActive(index);
      const target = -index * step.get();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) x.set(target);
      else animate(x, target, GLIDE);
    },
    [step, x],
  );

  /** Where the page is within the held stretch, or null when not holding. */
  const holdStart = useCallback(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return null;
    if (getComputedStyle(section).getPropertyValue("--hold").trim() !== "1")
      return null;
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    return section.getBoundingClientRect().top + window.scrollY - top;
  }, []);

  const goTo = (index: number) => {
    const next = clamp(index, 0, LAST);
    glideTo(next);
    // Keep the page's place in step with the card that was asked for. While
    // the section is held this moves nothing on screen; otherwise the page
    // glides the short way to where the whole card can be seen.
    const start = holdStart();
    if (start === null) return;
    const now = window.scrollY - start;
    const held = now >= 0 && now <= LAST * SCROLL_PER_STEP;
    clearTimeout(seeking.current);
    seeking.current = window.setTimeout(
      () => {
        seeking.current = 0;
      },
      held ? 60 : 1000,
    );
    window.scrollTo({
      top: start + next * SCROLL_PER_STEP,
      behavior: held ? "instant" : "smooth",
    });
  };
  const next = () => goTo(active === LAST ? 0 : active + 1);
  const prev = () => goTo(active === 0 ? LAST : active - 1);

  // Measure what the browser laid out, now and whenever it changes.
  useLayoutEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      const wave = waveRef.current;
      const path = pathRef.current;
      const stage = stageRef.current;
      const first = dotRefs.current[0];
      const last = dotRefs.current[LAST];
      if (!track || !wave || !path || !stage || !first || !last) return;

      const [a, b] = Array.from(track.children) as HTMLElement[];
      const width = b.offsetLeft - a.offsetLeft;
      if (width !== step.get()) {
        step.set(width);
        x.set(-activeRef.current * width);
      }
      setDragLeft(-LAST * width);

      const box = wave.getBoundingClientRect();
      const middle = (el: HTMLElement) => {
        const dot = el.getBoundingClientRect();
        return dot.left + dot.width / 2 - box.left;
      };
      // Read the line's height along its length, so the dot can ride on it.
      const length = path.getTotalLength();
      const points = Array.from({ length: 241 }, (_, i) =>
        path.getPointAtLength((length * i) / 240),
      );
      let k = 0;
      const heights = Array.from({ length: 121 }, (_, i) => {
        while (k < 240 && points[k].x < (WAVE_W * i) / 120) k++;
        return points[k].y;
      });
      dots.set({
        first: middle(first),
        last: middle(last),
        width: box.width,
        heights,
      });

      // A section taller than the screen is held by its lower edge, so the
      // cards are always fully in view.
      stage.style.setProperty(
        "--stage-top",
        `${Math.min(0, window.innerHeight - stage.offsetHeight)}px`,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (stageRef.current) observer.observe(stageRef.current);
    if (waveRef.current) observer.observe(waveRef.current);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [dots, step, x]);

  // With a mouse: scrolling through the held stretch moves the cards.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const onScroll = () => {
      if (dragging.current || seeking.current) return;
      const start = holdStart();
      if (start === null) return;
      const index = clamp(
        Math.round((window.scrollY - start) / SCROLL_PER_STEP),
        0,
        LAST,
      );
      if (index !== activeRef.current) glideTo(index);
    };
    // A sideways trackpad swipe travels the same stretch.
    const onWheel = (event: WheelEvent) => {
      clearTimeout(seeking.current);
      seeking.current = 0;
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY))
        return;
      const start = holdStart();
      if (start === null) return;
      const now = window.scrollY - start;
      const to = clamp(now + event.deltaX, 0, LAST * SCROLL_PER_STEP);
      if (now < 0 || now > LAST * SCROLL_PER_STEP || to === now) return;
      event.preventDefault();
      window.scrollTo({ top: start + to, behavior: "instant" });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    section.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("scroll", onScroll);
      section.removeEventListener("wheel", onWheel);
    };
  }, [glideTo, holdStart]);

  // Pressing or dragging along the wave picks the nearest step.
  const pickFromWave = (clientX: number) => {
    const box = waveRef.current?.getBoundingClientRect();
    if (!box?.width) return;
    const index = Math.round(
      clamp((clientX - box.left) / box.width, 0, 1) * LAST,
    );
    if (index !== activeRef.current) goTo(index);
  };

  const onDragEnd = (_event: unknown, info: PanInfo) => {
    dragging.current = false;
    // Follow the hand: a quick flick counts as much as a long pull.
    const pull = info.offset.x + info.velocity.x * 0.15;
    const moved = Math.abs(pull) > step.get() * 0.18 ? -Math.sign(pull) : 0;
    goTo(activeRef.current + moved);
  };

  return (
    <section
      ref={sectionRef}
      id="process"
      className={`relative w-full overflow-x-clip ${styles.section}`}
      style={
        {
          background: "#f4f5f7",
          scrollMarginTop: "100px",
          "--travel": `${LAST * SCROLL_PER_STEP}px`,
        } as CSSProperties
      }
    >
      <div ref={stageRef} className={styles.stage}>
        {/* Curvy demarcation */}
        <div className="absolute top-0 left-0 w-full pointer-events-none">
          <svg
            viewBox="0 0 1440 140"
            className="w-full h-[120px] md:h-[140px]"
            preserveAspectRatio="none"
          >
            <path
              d="M0,80 C240,140 420,20 720,80 C1020,140 1200,30 1440,70 L1440,0 L0,0 Z"
              fill="#ffffff"
            />
          </svg>
        </div>

        <div className="relative pt-28 md:pt-32 pb-24">
          {/* Header */}
          <div className="max-w-7xl mx-auto px-6">
            <p className="text-sm uppercase tracking-widest text-gray-500">
              Our Process
            </p>
            <h2 className="mt-3 text-3xl md:text-5xl font-medium leading-tight text-gray-900">
              From idea to launch in clear, proven steps.
            </h2>
            <p className="mt-4 max-w-2xl text-gray-600">
              We align on the goal, design the right solution, build with
              precision, and support you as you grow, so your product ships
              confidently and scales smoothly.
            </p>
          </div>

          {/* Wave */}
          <div className="max-w-7xl mx-auto px-6 mt-10 md:mt-14">
            <div
              ref={waveRef}
              className="relative h-14 select-none"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                pickFromWave(e.clientX);
              }}
              onPointerMove={(e) => {
                if (e.buttons === 1) pickFromWave(e.clientX);
              }}
              style={{ touchAction: "pan-y" }}
            >
              {/* Base wave */}
              <svg
                viewBox={`0 0 ${WAVE_W} ${WAVE_H}`}
                className="w-full h-full"
                preserveAspectRatio="none"
              >
                <path
                  ref={pathRef}
                  d={WAVE_PATH}
                  fill="none"
                  stroke="rgba(17, 24, 39, 0.22)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>

              {/* Filled wave */}
              <motion.svg
                viewBox={`0 0 ${WAVE_W} ${WAVE_H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="none"
                style={{ clipPath: fill, overflow: "visible" }}
              >
                <defs>
                  <linearGradient
                    id={gradId}
                    x1="0"
                    y1="0"
                    x2={WAVE_W}
                    y2="0"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#1d4ed8" />
                    <stop offset="45%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                  </linearGradient>
                </defs>

                <path
                  d={WAVE_PATH}
                  fill="none"
                  stroke={`url(#${gradId})`}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  style={{
                    filter: "drop-shadow(0 0 18px rgba(37,99,235,0.55))",
                  }}
                />
              </motion.svg>

              {/* The dot rides on the line */}
              <motion.div
                className="absolute left-0 top-1/2"
                style={{ x: orbX, y: orbY }}
              >
                <div
                  className="-ml-2 -mt-2 h-4 w-4 rounded-full"
                  style={{
                    background: "#2563eb",
                    boxShadow:
                      "0 0 0 8px rgba(37,99,235,0.18), 0 0 40px rgba(37,99,235,0.7)",
                  }}
                />
              </motion.div>
            </div>

            {/* Step dots */}
            <div className="mt-5 flex items-center justify-between">
              {STEPS.map((s, i) => {
                const isActive = i === active;

                return (
                  <button
                    key={s.badge}
                    onClick={() => goTo(i)}
                    className="flex flex-col items-center gap-2"
                    aria-current={isActive ? "step" : undefined}
                    aria-label={`Go to step ${s.badge}: ${s.title}`}
                    type="button"
                  >
                    <span
                      ref={(el) => {
                        dotRefs.current[i] = el;
                      }}
                      className="h-3 w-3 rounded-full transition duration-300"
                      style={{
                        background: isActive
                          ? "#2563eb"
                          : "rgba(17,24,39,0.25)",
                        boxShadow: isActive
                          ? "0 0 18px rgba(37,99,235,0.45)"
                          : "none",
                      }}
                    />
                    <span
                      className={`text-[11px] tracking-[0.25em] transition-colors duration-300 ${
                        isActive ? "text-gray-900" : "text-gray-500"
                      }`}
                    >
                      {s.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Carousel */}
          <div className="mt-12 relative w-full">
            {/* Edge fades */}
            <div
              className="pointer-events-none absolute left-0 top-0 h-full w-5 md:w-28"
              style={{
                background:
                  "linear-gradient(to right, rgba(244,245,247,1), rgba(244,245,247,0))",
                zIndex: 4,
              }}
            />
            <div
              className="pointer-events-none absolute right-0 top-0 h-full w-5 md:w-28"
              style={{
                background:
                  "linear-gradient(to left, rgba(244,245,247,1), rgba(244,245,247,0))",
                zIndex: 4,
              }}
            />

            {/* Buttons (desktop only) */}
            <button
              onClick={prev}
              className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-2xl bg-white border border-black/10 items-center justify-center shadow-sm hover:shadow-md transition"
              aria-label="Previous"
              style={{ zIndex: 5 }}
              type="button"
            >
              ←
            </button>

            <button
              onClick={next}
              className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-2xl bg-white border border-black/10 items-center justify-center shadow-sm hover:shadow-md transition"
              aria-label="Next"
              style={{ zIndex: 5 }}
              type="button"
            >
              →
            </button>

            {/* Full-width viewport; center via padding */}
            <div
              className="overflow-x-clip w-full"
              style={{ paddingInline: "calc(50% - var(--card) / 2)" }}
            >
              <motion.div
                ref={trackRef}
                className="flex cursor-grab active:cursor-grabbing"
                style={{ x, gap: "var(--gap)" }}
                drag="x"
                dragDirectionLock
                dragMomentum={false}
                dragElastic={0.12}
                dragConstraints={{ left: dragLeft, right: 0 }}
                onDragStart={() => {
                  dragging.current = true;
                }}
                onDragEnd={onDragEnd}
              >
                {STEPS.map((s, i) => (
                  <StepCard
                    key={s.badge}
                    step={s}
                    index={i}
                    active={i === active}
                    position={position}
                  />
                ))}
              </motion.div>
            </div>

            {/* Mobile nav */}
            <div className="mt-10 flex md:hidden items-center justify-between px-6">
              <button
                className="h-12 px-5 rounded-2xl bg-white border border-black/10 shadow-sm active:scale-[0.99]"
                onClick={prev}
                aria-label="Previous step"
                type="button"
              >
                ← Prev
              </button>
              <div className="text-sm text-gray-700 font-medium">
                Step {String(active + 1).padStart(2, "0")} /{" "}
                {String(STEPS.length).padStart(2, "0")}
              </div>
              <button
                className="h-12 px-5 rounded-2xl bg-white border border-black/10 shadow-sm active:scale-[0.99]"
                onClick={next}
                aria-label="Next step"
                type="button"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
