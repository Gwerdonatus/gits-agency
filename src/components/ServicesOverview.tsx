"use client";

import Link from "next/link";
import localFont from "next/font/local";
import { useEffect, useRef, useState } from "react";
import styles from "./ServicesOverview.module.css";

// Only used for the headline inside the drawn property website.
const instrumentSerif = localFont({
  src: "./fonts/instrument-serif-latin-400-normal.woff2",
  preload: false,
  display: "swap",
});

/** A spreadsheet that has stopped coping, and the tool that replaces it. */
function SoftwareArt() {
  const cells = ["Lekki", "#REF!", "214", "#REF!", "88", "", "Ikeja", "61", "#REF!", "Lekki", "214", "", "Wuse", "", "19"];
  return (
    <>
      <div className={styles.sheet}>
        <b>Stock count, March</b>
        <div>
          {cells.map((cell, i) => (
            <i
              key={i}
              className={cell.startsWith("#") ? styles.broken : undefined}
            >
              {cell}
            </i>
          ))}
        </div>
      </div>
      <div className={styles.app}>
        <header>
          <b>All branches</b>
          <span>Live</span>
        </header>
        {[
          ["Lekki", 86, "214"],
          ["Wuse", 58, "143"],
          ["Ikeja", 34, "88"],
        ].map(([name, width, count]) => (
          <p key={name}>
            <span>{name}</span>
            <i>
              <u style={{ width: `${width}%` }} />
            </i>
            <b>{count}</b>
          </p>
        ))}
        <footer>
          <Tick />
          Low stock in Ikeja, reordered
        </footer>
      </div>
    </>
  );
}

/** A property website, drawn at dusk with the lights coming on. */
function WebsiteArt() {
  return (
    <div className={styles.site}>
      <div className={styles.bar}>
        <i />
        <i />
        <i />
      </div>
      <svg viewBox="0 0 400 270" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="svc-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0e1a33" />
            <stop offset=".5" stopColor="#33496f" />
            <stop offset=".82" stopColor="#a9b8cc" />
          </linearGradient>
          <linearGradient id="svc-pool" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b9c5d6" />
            <stop offset=".5" stopColor="#4a6187" />
            <stop offset="1" stopColor="#16233f" />
          </linearGradient>
        </defs>
        <path fill="url(#svc-sky)" d="M0 0h400v270H0z" />
        <circle
          className={styles.moon}
          cx="316"
          cy="50"
          r="15"
          fill="#eef2f8"
        />
        <path
          fill="#2a3c5e"
          d="M0 178c60-34 110-30 170-8s150-44 230-12v112H0z"
        />
        <path fill="#101a30" d="M0 214c90-22 180-14 400-20v76H0z" />
        {/* The house: two stacked volumes on a terrace */}
        <g transform="translate(-22 0)">
          <path fill="#e4e9f0" d="M206 124h142v42H206z" />
          <path fill="#fff" d="M200 118h154v8H200z" />
          <path fill="#ccd4df" d="M166 166h156v42H166z" />
          <path fill="#fff" d="M158 160h202v8H158z" />
          <path fill="#fff" d="M344 168h7v40h-7z" />
          <g className={styles.lights} fill="#f3d9a0">
            <path d="M216 134h38v32h-38z" />
            <path d="M260 134h38v32h-38z" />
            <path d="M176 176h54v32h-54z" />
            <path d="M236 176h40v32h-40z" />
          </g>
          <path fill="#44587c" d="M304 134h32v32h-32zM286 176h24v32h-24z" />
          <path fill="#fff" d="M140 208h240v5H140z" />
          <path fill="url(#svc-pool)" d="M150 213h180l26 30H118z" />
          <g className={styles.lights} fill="#f3d9a0" opacity=".55">
            <path d="M178 217h50l-3 12h-50zM238 217h36l3 12h-38z" />
          </g>
          <path
            fill="#0a1222"
            d="M152 210c-6-18-5-31 2-44 7 13 8 27 2 44zM374 210c-8-28-6-48 3-66 9 20 10 42 3 66z"
          />
        </g>
      </svg>
      <div className={styles.copy}>
        <span>Hillside Homes</span>
        <b className={instrumentSerif.className}>
          Come home
          <br />
          to the hill.
        </b>
        <em>Book a viewing</em>
      </div>
    </div>
  );
}

/** A message on a Sunday night, answered and booked. */
function AutomationArt() {
  return (
    <div className={styles.chat}>
      <time>Sunday, 9:14 PM</time>
      <p>Can I see a lawyer about my lease this week?</p>
      <p className={styles.reply}>
        Yes. Thursday at 10:00 is free. Shall I book it?
      </p>
      <p>Yes please</p>
      <div className={styles.booked}>
        <Tick />
        <span>
          <b>Consultation booked</b>
          Thursday, 10:00 AM
        </span>
      </div>
    </div>
  );
}

function Tick() {
  return (
    <svg className={styles.tick} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" />
      <path d="m7 12.4 3.3 3.3L17 9" />
    </svg>
  );
}

const SERVICES = [
  {
    name: "Custom software",
    href: "/services/custom-software-development",
    says: "We’ve outgrown our spreadsheets.",
    who: "For clinics, builders and manufacturers",
    tone: styles.light,
    Art: SoftwareArt,
  },
  {
    name: "Websites",
    href: "/services/websites-digital-experiences",
    says: "Our website undersells our business.",
    who: "For hotels, estate agents and growing brands",
    tone: styles.dark,
    Art: WebsiteArt,
  },
  {
    name: "AI automation",
    href: "/services/ai-business-automation",
    says: "Enquiries arrive faster than we can reply.",
    who: "For law firms, lenders and front desks",
    tone: styles.light,
    Art: AutomationArt,
  },
];

type Service = (typeof SERVICES)[number];

function ServiceCard({ name, href, says, who, tone, Art }: Service) {
  const ref = useRef<HTMLAnchorElement>(null);
  // "still" is the finished picture, so the card is complete without scripts
  // or motion. Otherwise it waits off screen and plays once when it arrives.
  const [stage, setStage] = useState<"still" | "wait" | "play">("still");

  useEffect(() => {
    const card = ref.current;
    if (!card || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let waiting = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.45) {
          setStage((now) => (waiting || now === "wait" ? "play" : now));
          observer.disconnect();
        } else if (!waiting) {
          waiting = true;
          setStage("wait");
        }
      },
      { threshold: [0, 0.45] },
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <Link
      ref={ref}
      href={href}
      data-stage={stage}
      className={`${styles.card} ${tone}`}
    >
      <span className={styles.words}>
        <span className={styles.says}>{says}</span>
        <span className={styles.who}>{who}</span>
      </span>
      <span className={styles.art} aria-hidden="true">
        <Art />
      </span>
      <span className={styles.open}>
        {name}
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4 10h12M11 5l5 5-5 5" />
        </svg>
      </span>
    </Link>
  );
}

export default function ServicesOverview() {
  return (
    <section className={styles.section} aria-labelledby="services-heading">
      <div className={styles.head}>
        <h2 id="services-heading">Technology solutions built for growth</h2>
        <p>
          We partner with startups, businesses and teams worldwide to solve
          problems like these.
        </p>
      </div>
      <div className={styles.cards}>
        {SERVICES.map((service) => (
          <ServiceCard key={service.name} {...service} />
        ))}
      </div>
      <p className={styles.more}>
        We also build{" "}
        <Link href="/services/internal-tools-crm">internal tools and CRMs</Link>{" "}
        and <Link href="/services/integrations-apis">integrations</Link>.
      </p>
    </section>
  );
}
