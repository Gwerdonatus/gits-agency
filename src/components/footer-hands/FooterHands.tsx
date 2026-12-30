"use client";

import { useEffect, useRef, useState } from "react";
import type { HandsRenderer } from "./renderer";

/** Seconds the hands take to catch up with the scroll position. */
const FOLLOW = 0.32;
/** Fastest they may travel, in journeys per second, so a jump to the end still plays. */
const MAX_SPEED = 0.95;
/** Contact lands this many px before the end of the page, never just short of it. */
const EARLY = 12;
/** Seconds between the quieter pulses that follow first contact. */
const REST = 6;

/** Critically damped follow: no overshoot, and the same feel at any frame rate. */
function follow(state: { value: number; velocity: number }, target: number, dt: number) {
  const omega = 2 / FOLLOW;
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const reach = MAX_SPEED * FOLLOW;
  const change = Math.min(reach, Math.max(-reach, state.value - target));
  const goal = state.value - change;
  const temp = (state.velocity + omega * change) * dt;
  state.velocity = (state.velocity - omega * temp) * decay;
  state.value = goal + (change + temp) * decay;
}

/**
 * The two hands at the very bottom of the site. Scrolling closes the gap; the
 * fingertips meet as the page ends, and part again on the way back up.
 */
export default function FooterHands() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = { value: 0, velocity: 0 };
    let vertices: Float32Array | null = null;
    let renderer: HandsRenderer | null = null;
    let frame = 0;
    let previous = 0;
    let time = 0;
    let reveal = 0;
    let pulse: number | null = null;
    let pulseStrength = 1;
    let touching = false;
    let visible = false;
    let requested = false;
    let gone = false;

    const scrolled = () => {
      const { bottom, height } = stage.getBoundingClientRect();
      const left = bottom - window.innerHeight;
      return Math.min(1, Math.max(0, 1 - (left - EARLY) / (height - EARLY)));
    };

    const tick = (now: number) => {
      frame = 0;
      if (!renderer) return;
      const dt = Math.min(0.05, previous ? (now - previous) / 1000 : 0.016);
      previous = now;

      if (calm.matches) {
        renderer.draw({ progress: 1, time: 0, pulse: null, pulseStrength: 0, reveal: 1 });
        return;
      }

      time += dt;
      reveal = Math.min(1, reveal + dt * 1.8);
      follow(motion, scrolled(), dt);

      if (!touching && motion.value > 0.992) {
        touching = true;
        pulse = 0;
        pulseStrength = 1;
      } else if (touching && motion.value < 0.94) {
        touching = false;
      } else if (pulse !== null) {
        pulse += dt;
        if (pulse > REST) {
          pulse = touching ? 0 : null;
          pulseStrength = 0.5;
        }
      }

      renderer.draw({ progress: motion.value, time, pulse, pulseStrength, reveal });
      if (visible) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame || !renderer || !visible) return;
      previous = 0;
      frame = requestAnimationFrame(tick);
    };
    const sleep = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const start = async () => {
      requested = true;
      try {
        const [{ buildVertices, createHandsRenderer }, response] = await Promise.all([
          import("./renderer"),
          fetch("/footer-hands.bin"),
        ]);
        if (!response.ok) throw new Error(`footer-hands: ${response.status}`);
        const cloud = await response.arrayBuffer();
        if (gone) return;
        vertices ??= buildVertices(cloud);
        renderer = createHandsRenderer(canvas, vertices);
        if (!renderer) throw new Error("footer-hands: no webgl");
        renderer.resize();
        wake();
      } catch {
        if (!gone) setStill(true);
      }
    };

    const near = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !requested) void start();
    }, { rootMargin: "1200px 0px" });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        sleep();
        // Out of sight means out in the wings, ready to arrive again.
        motion.value = motion.velocity = 0;
        touching = false;
        pulse = null;
      }
    });
    const sized = new ResizeObserver(() => {
      if (!renderer) return;
      renderer.resize();
      // Resizing blanks the canvas; repaint now rather than flash black.
      if (visible) {
        sleep();
        tick(performance.now());
      }
    });
    const lost = (event: Event) => {
      event.preventDefault();
      sleep();
      renderer = null;
    };
    const restored = () => void start();

    near.observe(stage);
    seen.observe(stage);
    sized.observe(canvas);
    calm.addEventListener("change", wake);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      gone = true;
      sleep();
      near.disconnect();
      seen.disconnect();
      sized.disconnect();
      calm.removeEventListener("change", wake);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      renderer?.dispose();
    };
  }, []);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="relative w-full overflow-hidden bg-black pointer-events-none select-none"
      style={{ height: "clamp(320px, 48vw, 86svh)" }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      {still && (
        <div
          className="absolute inset-0 bg-black bg-cover bg-center"
          style={{ backgroundImage: "url(/footer-hands-still.webp)" }}
        />
      )}
    </div>
  );
}
