"use client";

import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState } from "react";
import styles from "./BlueprintsMiniCaseStudies.module.css";

const BLUEPRINTS = [
  {
    title: "People sign up, then leave",
    who: "SaaS and online products",
    problem:
      "New users do not see the value quickly enough, so trials end before they really start.",
    approach: [
      "Find the first moment your product proves useful, and build one clear path to it.",
      "Shorten the setup with sensible defaults and guidance.",
      "Measure where people drop off, and keep improving it.",
    ],
    outcomes: [
      { up: true, text: "More people get started" },
      { up: false, text: "Fewer steps to a first result" },
      { up: false, text: "Fewer support questions" },
    ],
  },
  {
    title: "Visitors come, but few get in touch",
    who: "Service businesses",
    problem:
      "People cannot tell what you do in five seconds, and nothing on the page earns their trust.",
    approach: [
      "Say who it is for, what they get and why they can trust you.",
      "Give every page one clear next step.",
      "Make it fast and easy to use on a phone.",
    ],
    outcomes: [
      { up: true, text: "More visitors contact you" },
      { up: false, text: "Fewer people leave straight away" },
      { up: true, text: "Pages load faster" },
    ],
  },
  {
    title: "Your team runs on spreadsheets",
    who: "Internal operations",
    problem:
      "Information lives in too many places, and work stalls while people wait for approval.",
    approach: [
      "Map who does what, who approves it and what can go wrong.",
      "Give each person a view with only what they need.",
      "Record every change, with a clear status for each task.",
    ],
    outcomes: [
      { up: true, text: "Work gets done faster" },
      { up: false, text: "Fewer mistakes and less rework" },
      { up: true, text: "Everyone sees the same information" },
    ],
  },
];

export default function BlueprintsMiniCaseStudies() {
  const [active, setActive] = useState(0);
  const id = useId();
  const tapped = useRef<{ button: HTMLElement; top: number } | null>(null);

  // On a phone the open answer sits under its question. Closing one further
  // up would pull the page along, so keep the tapped question where it was.
  useLayoutEffect(() => {
    if (!tapped.current) return;
    const { button, top } = tapped.current;
    tapped.current = null;
    const moved = button.getBoundingClientRect().top - top;
    if (Math.abs(moved) > 1) window.scrollBy({ top: moved, behavior: "instant" });
  }, [active]);

  return (
    <section className={styles.section} aria-labelledby="blueprints-heading">
      <h2 id="blueprints-heading">
        <span>Pick your problem.</span> <span>See how we would solve it.</span>
      </h2>
      <div className={styles.layout}>
        {BLUEPRINTS.map(({ title, who, problem, approach, outcomes }, i) => (
          <div key={title} className={styles.item} data-open={i === active}>
            <h3>
              <button
                type="button"
                aria-expanded={i === active}
                aria-controls={`${id}-${i}`}
                onClick={(event) => {
                  const button = event.currentTarget;
                  tapped.current = { button, top: button.getBoundingClientRect().top };
                  setActive(i);
                }}
              >
                <span>
                  <b>{title}</b>
                  {who}
                </span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </h3>
            <div id={`${id}-${i}`} className={styles.panel}>
              <h4>The problem</h4>
              <p className={styles.problem}>{problem}</p>
              <h4>How we solve it</h4>
              <ol>
                {approach.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <h4>What changes</h4>
              <ul>
                {outcomes.map(({ up, text }) => (
                  <li key={text}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={up ? "M12 19V5M6 11l6-6 6 6" : "M12 5v14M6 13l6 6 6-6"} />
                    </svg>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
        <div className={styles.next}>
          <p>Is yours different? Tell us about it.</p>
          <Link href="/contact" className={styles.primary}>
            Talk to us
          </Link>
          <Link href="/audit">Get a free audit</Link>
        </div>
      </div>
    </section>
  );
}
