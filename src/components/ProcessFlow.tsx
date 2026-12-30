"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import styles from "./ProcessFlow.module.css";

const STEPS = [
  {
    title: "Discovery",
    line: "We agree on your goals, the scope and a realistic plan.",
  },
  {
    title: "Strategy",
    line: "We choose a structure that can grow with your business.",
  },
  {
    title: "Design and build",
    line: "You see progress often and give feedback as we go.",
  },
  {
    title: "Launch",
    line: "We test it, go live and watch it closely.",
  },
  {
    title: "Support",
    line: "We keep improving it as your needs change.",
  },
];

// One half wave per step, so every number sits level on the line.
const WAVE =
  "M0 30C67 2 133 2 200 30S333 58 400 30S533 2 600 30S733 58 800 30S933 2 1000 30";

export default function ProcessFlow() {
  const list = useRef<HTMLOListElement>(null);

  // The line is drawn by default. It is only cleared while still below the
  // screen, then draws itself once when it comes into view.
  useEffect(() => {
    const el = list.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (el.dataset.line === "waiting") el.dataset.line = "drawing";
          observer.disconnect();
        } else if (entry.boundingClientRect.top > 0) {
          el.dataset.line = "waiting";
        }
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="process"
      className={styles.section}
      aria-labelledby="process-heading"
    >
      <h2 id="process-heading">From idea to launch in clear, proven steps</h2>
      <p className={styles.intro}>
        Our process has five stages, so you always know what comes next.
      </p>
      <ol ref={list} className={styles.steps}>
        {STEPS.map(({ title, line }, i) => (
          <li key={title} style={{ "--step": i } as CSSProperties}>
            <span className={styles.number} aria-hidden="true">
              {i + 1}
            </span>
            <h3>{title}</h3>
            <p>{line}</p>
          </li>
        ))}
        <li className={styles.wave} aria-hidden="true">
          <svg viewBox="0 0 1000 60" preserveAspectRatio="none">
            <path d={WAVE} />
          </svg>
          <svg viewBox="0 0 1000 60" preserveAspectRatio="none">
            <path d={WAVE} />
          </svg>
        </li>
      </ol>
    </section>
  );
}
