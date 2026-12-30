"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SphereScene } from "./scene";
import styles from "./SphereArt.module.css";

/**
 * A sphere of small bricks to play with: they slide out where it is touched,
 * and it opens to show what is inside. A still picture stands in until the 3D
 * is ready, and stays if the browser cannot run it.
 */
export default function SphereArt() {
  const host = useRef<HTMLDivElement>(null);
  const sphere = useRef<SphereScene | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let gone = false;
    let loading = false;
    let near = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        sphere.current?.setVisible(near);
        if (!near || loading) return;
        loading = true;
        import("./scene")
          .then(({ createSphere }) => {
            if (gone) return;
            sphere.current = createSphere(element, {
              still: matchMedia("(prefers-reduced-motion: reduce)").matches,
              onReady: () => setReady(true),
              onTap: () => setOpen((now) => !now),
            });
            sphere.current.setVisible(near);
          })
          .catch(() => {}); // the still picture stays
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => {
      gone = true;
      observer.disconnect();
      sphere.current?.destroy();
      sphere.current = null;
    };
  }, []);

  useEffect(() => sphere.current?.setOpen(open), [open]);

  return (
    <div className={styles.art} data-ready={ready} data-open={open}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/services/layered-sphere.webp"
        alt="Sculpture of a sphere built from thin layers, flowing in waves from deep blue to white"
        width={1152}
        height={1000}
        loading="lazy"
        decoding="async"
      />
      <div ref={host} className={styles.stage} aria-hidden="true" />
      {ready && (
        <div className={styles.controls}>
          {open && (
            <Link href="/audit">Get a free website audit</Link>
          )}
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : "Look inside"}
          </button>
        </div>
      )}
    </div>
  );
}
