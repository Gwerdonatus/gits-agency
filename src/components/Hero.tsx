"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type React from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

const ease = [0.22, 0.61, 0.36, 1] as const;

const floatIn = {
  hidden: { opacity: 0, y: 18 },
  visible: (d = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease, delay: d },
  }),
};

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className={className}>
      <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowUpRightIcon({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path d="M7 17L17 7M17 7H7M17 7V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ===================== TRUST FLAGS =====================
// Four national flags shown as overlapping "coin" badges, conveying the
// international spread of clients/teams (interlocking like Audi's rings).

function FlagNigeria() {
  return (
    <svg viewBox="0 0 60 40" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <rect width="60" height="40" fill="#ffffff" />
      <rect width="20" height="40" fill="#008751" />
      <rect x="40" width="20" height="40" fill="#008751" />
    </svg>
  );
}

function FlagCanada() {
  return (
    <svg viewBox="0 0 60 40" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <rect width="60" height="40" fill="#ffffff" />
      <rect width="15" height="40" fill="#D80621" />
      <rect x="45" width="15" height="40" fill="#D80621" />
      <polygon
        points="30,9 32.5,16 40,16 34,20.5 36,28 30,23.5 24,28 26,20.5 20,16 27.5,16"
        fill="#D80621"
      />
    </svg>
  );
}

function FlagUK() {
  return (
    <svg viewBox="0 0 60 40" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <rect width="60" height="40" fill="#00247D" />
      <polygon points="0,0 60,40 60,32 8,0" fill="#FFFFFF" />
      <polygon points="60,0 0,40 0,32 52,0" fill="#FFFFFF" />
      <polygon points="0,0 60,40 60,36 4,0" fill="#CF142B" />
      <polygon points="60,0 0,40 0,36 56,0" fill="#CF142B" />
      <rect x="25" width="10" height="40" fill="#FFFFFF" />
      <rect y="15" width="60" height="10" fill="#FFFFFF" />
      <rect x="27" width="6" height="40" fill="#CF142B" />
      <rect y="17" width="60" height="6" fill="#CF142B" />
    </svg>
  );
}

function FlagUS() {
  const stripeH = 40 / 13;
  return (
    <svg viewBox="0 0 60 40" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      {Array.from({ length: 13 }).map((_, i) => (
        <rect key={i} y={i * stripeH} width="60" height={stripeH} fill={i % 2 === 0 ? "#B22234" : "#FFFFFF"} />
      ))}
      <rect width="24" height="22" fill="#3C3B6E" />
    </svg>
  );
}

const trustFlags = [
  { id: "ng", Flag: FlagNigeria },
  { id: "ca", Flag: FlagCanada },
  { id: "uk", Flag: FlagUK },
  { id: "us", Flag: FlagUS },
];

function LogoStack({ size = 36 }: { size?: number }) {
  return (
    <div className="flex items-center">
      {trustFlags.map(({ id, Flag }, i) => (
        <motion.div
          key={id}
          initial={{ opacity: 0, scale: 0.6, x: -10 }}
          whileInView={{ opacity: 1, scale: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease, delay: i * 0.12 }}
          className="rounded-full overflow-hidden border-2 border-white"
          style={{
            height: size,
            width: size,
            marginLeft: i === 0 ? 0 : -size * 0.32,
            zIndex: trustFlags.length - i,
            boxShadow: "0 3px 10px rgba(0,0,0,0.12)",
          }}
        >
          <Flag />
        </motion.div>
      ))}
    </div>
  );
}

// ===================== WIDGETS =====================

function SoftwareWidget() {
  const stats = [
    { value: "Scope", label: "Agreed workflow" },
    { value: "Review", label: "Shared milestones" },
    { value: "Code", label: "Agreed handover" },
  ];
  const stack = ["React", "Node", "TS", "AWS"];
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease, delay: 0.2 }}
      className="rounded-2xl bg-white/95 backdrop-blur-xl p-4 w-[220px] sm:w-[240px]"
      style={{ boxShadow: "0 18px 40px rgba(0,0,0,0.16)" }}
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="h-2 w-2 rounded-full bg-[#4A7C59]" />
        <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-500">Delivery approach</span>
      </div>
      <div className="grid grid-cols-3 gap-2 mb-3">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <p className="text-lg font-bold text-gray-900 leading-none">{s.value}</p>
            <p className="text-[9px] text-gray-400 mt-0.5 leading-tight">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {stack.map((tech) => (
          <span key={tech} className="text-[10px] font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-md">
            {tech}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

// ===================== DATA =====================

interface CardData {
  id: string;
  label: string;
  title: string;
  description: string;
  bgImage?: string;
  bgImageAlt?: string; // second image to crossfade with, for the software card
  bgGradient?: string;
  bgVideo?: string;
  bgVideoPortrait?: string; // cut for phones, where the card is tall and narrow
  dwellMs?: number; // time on screen before autoplay moves on, if not the default
  stillAt?: number; // second of the video to hold for reduced motion
  closedGradient?: string; // the strip before it opens, if not bgGradient
  labelClass?: string; // and its text colour, when `light` does not suit it
  light?: boolean; // pale background, so the text on it is dark
  deepFrom?: number; // seconds of the video between which that text turns white
  deepUntil?: number;
  overlayGradient?: string;
  widget?: React.ReactNode;
  href: string;
}

// Shared: renders both images stacked (both preloaded via `priority`) and
// crossfades opacity between them — no remount, no flash, instant swap.
function PanelVideo({ card, isActive }: { card: CardData; isActive: boolean }) {
  const { bgVideo, bgVideoPortrait, dwellMs, stillAt, deepFrom, deepUntil } = card;
  const ref = useRef<HTMLVideoElement>(null);

  // Written straight to the panel, so the film does not re-render the hero.
  const syncTone = () => {
    const video = ref.current;
    const panel = video?.closest<HTMLElement>(".group\\/panel");
    if (!video || !panel || deepFrom === undefined || deepUntil === undefined) return;
    panel.dataset.tone = video.currentTime >= deepFrom && video.currentTime < deepUntil ? "deep" : "";
  };

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    // A film with its own dwell time tells a story, so it opens at the beginning.
    if (isActive && dwellMs) video.currentTime = 0;
    const sync = () => {
      if (reducedMotion.matches && stillAt !== undefined) video.currentTime = stillAt;
      if (isActive && visible && !document.hidden && !reducedMotion.matches) {
        void video.play().catch(() => { /* Autoplay may be blocked by power-saving settings. */ });
      } else {
        video.pause();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    reducedMotion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reducedMotion.removeEventListener("change", sync);
      video.pause();
    };
  }, [isActive, dwellMs, stillAt]);

  return (
    <video
      ref={ref}
      onTimeUpdate={syncTone}
      onSeeked={syncTone}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover object-center pointer-events-none"
      style={{ opacity: isActive ? 1 : 0, transition: "opacity 450ms ease" }}
    >
      {bgVideoPortrait && (
        <source src={bgVideoPortrait} type="video/mp4" media="(max-width: 767px), (orientation: portrait)" />
      )}
      <source src={bgVideo} type="video/mp4" />
    </video>
  );
}

function CrossfadeBackground({
  card,
  showAlt,
  sizes,
  isActive,
}: {
  card: CardData;
  showAlt: boolean;
  sizes: string;
  isActive: boolean;
}) {
  if (card.bgVideo) {
    return (
      <div className="absolute inset-0" style={{ background: card.bgGradient }}>
        <PanelVideo card={card} isActive={isActive} />
        {card.closedGradient && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: card.closedGradient, opacity: isActive ? 0 : 1, transition: "opacity 350ms ease" }}
          />
        )}
        {card.light && (
          <div className="pointer-events-none absolute inset-0 rounded-[24px] ring-1 ring-inset ring-blue-900/10" />
        )}
      </div>
    );
  }
  if (!card.bgImage) {
    return <div className="absolute inset-0" style={{ background: card.bgGradient }} />;
  }

  return (
    <div className="absolute inset-0">
      <Image
        src={card.bgImage}
        alt={card.title}
        fill
        sizes={sizes}
        priority
        className={`object-cover transition-opacity duration-500 ease-out ${
          showAlt ? "opacity-0" : "opacity-100"
        }`}
      />
      {card.bgImageAlt && (
        <Image
          src={card.bgImageAlt}
          alt={card.title}
          fill
          sizes={sizes}
          priority
          className={`absolute inset-0 object-cover transition-opacity duration-500 ease-out ${
            showAlt ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}

const DEFAULT_DWELL_MS = 4000;
const FILM_BACKDROP = "linear-gradient(20deg, #E3EDFF 0%, #FFFFFF 45%, #E3EDFF 100%)"; // matches the first frame

const cardsData: CardData[] = [
  {
    id: "software",
    label: "Software",
    title: "Custom Software",
    description: "From MVPs to full platforms — built to scale with your business. Agreed scope. Reviewable milestones.",
    bgImage: "/hero/software-lead.webp",
    bgImageAlt: "/hero/software-lead2.webp",
    overlayGradient: "linear-gradient(to top, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.1) 40%, rgba(0,0,0,0) 70%)",
    widget: <SoftwareWidget />,
    href: "/services/custom-software-development",
  },
  {
    id: "platforms",
    label: "Platforms",
    title: "Web & Platforms",
    description: "High-performance sites that convert. We design for speed, SEO, and revenue — not just aesthetics.",
    bgGradient: FILM_BACKDROP,
    closedGradient: "linear-gradient(160deg, #334155 0%, #1e293b 60%, #0f172a 100%)",
    labelClass: "text-white",
    // Websites, platforms and apps. Source and renderer: scripts/hero-film.
    bgVideo: "/hero/websites-film.mp4",
    bgVideoPortrait: "/hero/websites-film-portrait.mp4",
    dwellMs: 17950, // the length of the film
    stillAt: 16.4,
    light: true,
    deepFrom: 6.15, // the stretch where the page is blue
    deepUntil: 9.65,
    href: "/services/websites-digital-experiences",
  },
  {
    id: "automation",
    label: "Automation",
    title: "AI & Automation",
    description: "Automate the work that slows your team down. We build smart systems that run 24/7 and scale infinitely.",
    bgGradient: FILM_BACKDROP,
    // One enquiry handled end to end. Source and renderer: scripts/hero-film.
    bgVideo: "/hero/automation-film.mp4",
    bgVideoPortrait: "/hero/automation-film-portrait.mp4",
    dwellMs: 19450, // the length of the film
    stillAt: 18.2,
    light: true,
    deepFrom: 1.8, // the stretch where the page is blue
    deepUntil: 4.15,
    href: "/services/ai-business-automation",
  },
];

// ===================== DESKTOP CARD =====================

function DesktopCard({
  card,
  isActive,
  onClick,
  showAlt = false,
}: {
  card: CardData;
  isActive: boolean;
  onClick: () => void;
  showAlt?: boolean;
}) {
  return (
    <motion.div
      onClick={onClick}
      className="group/panel relative rounded-[24px] overflow-hidden cursor-pointer h-full"
      animate={{
        flex: isActive ? 3.5 : 0.55,
      }}
      transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
      style={{
        minWidth: isActive ? 320 : 80,
      }}
    >
      {/* Background */}
      <CrossfadeBackground card={card} showAlt={showAlt} sizes="55vw" isActive={isActive} />

      {/* Overlay */}
      <div className="absolute inset-0" style={{ background: card.overlayGradient }} />

      {/* Vertical Label (inactive only) */}
      <AnimatePresence>
        {!isActive && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className={`absolute inset-0 flex items-center justify-center text-lg lg:text-xl font-medium tracking-wide ${card.labelClass ?? (card.light ? "text-gray-900" : "text-white")}`}
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            {card.label}
          </motion.span>
        )}
      </AnimatePresence>

      {/* Content (active only) */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.5, ease, delay: 0.15 }}
            className="relative z-10 h-full flex flex-col justify-between p-6 lg:p-7"
          >
            <div>
              <h3 className={`text-2xl lg:text-3xl font-medium ${card.light ? "text-gray-900 transition-colors duration-300 group-data-[tone=deep]/panel:text-white" : "text-white"}`}>{card.title}</h3>
              <p className={`mt-2 max-w-[280px] text-[13px] leading-relaxed ${card.light ? "text-gray-800 transition-colors duration-300 group-data-[tone=deep]/panel:text-white/90" : "text-white/85"}`}>
                {card.description}
              </p>
            </div>
            {card.widget}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Arrow button — ONLY on active card */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3, ease, delay: 0.2 }}
            className="absolute bottom-5 right-5 z-20"
          >
            <Link
              href={card.href}
              onClick={(e) => e.stopPropagation()}
              className="h-11 w-11 rounded-full bg-[#1a1a1a] grid place-items-center text-white hover:bg-white hover:text-black transition"
            >
              <ArrowRightIcon />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ===================== MOBILE ACCORDION CARD =====================

function MobileAccordionCard({
  card,
  isActive,
  onClick,
  showAlt = false,
}: {
  card: CardData;
  isActive: boolean;
  onClick: () => void;
  showAlt?: boolean;
}) {
  return (
    <motion.div
      onClick={onClick}
      className="group/panel relative rounded-[24px] overflow-hidden cursor-pointer h-full select-none min-w-0"
      animate={{
        flex: isActive ? 3.2 : 0.9,
      }}
      transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
    >
      {/* Background */}
      <CrossfadeBackground card={card} showAlt={showAlt} sizes="55vw" isActive={isActive} />

      <div className="absolute inset-0" style={{ background: card.overlayGradient }} />

      {/* Inactive: vertical label */}
      <AnimatePresence>
        {!isActive && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className={`absolute inset-0 flex items-center justify-center text-sm font-medium tracking-wide ${card.labelClass ?? (card.light ? "text-gray-900" : "text-white")}`}
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            {card.label}
          </motion.span>
        )}
      </AnimatePresence>

      {/* Active: full content */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.5, ease, delay: 0.15 }}
            className="relative z-10 h-full flex flex-col justify-between p-5"
          >
            <div>
              <span className={`text-[10px] uppercase tracking-[0.15em] font-medium ${card.light ? "text-gray-700 transition-colors duration-300 group-data-[tone=deep]/panel:text-white/80" : "text-white/60"}`}>
                {card.label}
              </span>
              <h3 className={`text-xl font-medium mt-1 leading-tight ${card.light ? "text-gray-900 transition-colors duration-300 group-data-[tone=deep]/panel:text-white" : "text-white"}`}>
                {card.title}
              </h3>
              <p className={`mt-2 text-[12px] leading-relaxed ${card.light ? "line-clamp-2 text-gray-800 transition-colors duration-300 group-data-[tone=deep]/panel:text-white/90" : "line-clamp-3 text-white/80"}`}>
                {card.description}
              </p>
            </div>

            <div className="space-y-3">
              {/* Stat pill */}
              {!card.light && (
              <div className="bg-white/15 backdrop-blur-2xl rounded-xl px-3 py-2.5 border border-white/10">
                <p className="text-[9px] text-white/50 font-medium uppercase tracking-wider">
                  {card.id === "software" && "Delivery"}
                </p>
                <p className="text-lg font-medium text-white leading-none mt-1">
                  {card.id === "software" && "Scoped"}
                </p>
              </div>
              )}

              {/* Arrow */}
              <Link
                href={card.href}
                onClick={(e) => e.stopPropagation()}
                className={`inline-flex items-center justify-center h-9 w-9 rounded-full transition ${card.light ? "bg-gray-900 text-white hover:bg-black" : "bg-white/20 text-white hover:bg-white hover:text-black"}`}
              >
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ===================== MOBILE CAROUSEL CARD =====================

function MobileCarouselCard({
  card,
  isActive,
  showAlt = false,
}: {
  card: CardData;
  isActive: boolean;
  showAlt?: boolean;
}) {
  return (
    <div className="group/panel relative w-full h-full rounded-[24px] overflow-hidden select-none flex-shrink-0 snap-center">
      {/* Background */}
      <CrossfadeBackground card={card} showAlt={showAlt} sizes="100vw" isActive={isActive} />

      <div className="absolute inset-0" style={{ background: card.overlayGradient }} />

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-between p-6">
        <div>
          <span className={`text-[10px] uppercase tracking-[0.15em] font-medium ${card.light ? "text-gray-700 transition-colors duration-300 group-data-[tone=deep]/panel:text-white/80" : "text-white/60"}`}>
            {card.label}
          </span>
          <h3 className={`text-2xl font-medium mt-1 leading-tight ${card.light ? "text-gray-900 transition-colors duration-300 group-data-[tone=deep]/panel:text-white" : "text-white"}`}>
            {card.title}
          </h3>
          <p className={`mt-3 text-[13px] leading-relaxed ${card.light ? "line-clamp-2 text-gray-800 transition-colors duration-300 group-data-[tone=deep]/panel:text-white/90" : "text-white/80"}`}>
            {card.description}
          </p>
        </div>

        <div className="space-y-4">
          {!card.light && (
          <div className="bg-white/15 backdrop-blur-2xl rounded-xl px-4 py-3 border border-white/10 inline-block">
            <p className="text-[9px] text-white/50 font-medium uppercase tracking-wider">
              {card.id === "software" && "Products shipped"}
            </p>
            <p className="text-xl font-medium text-white leading-none mt-1">
              {card.id === "software" && "Scoped"}
            </p>
          </div>
          )}

          <Link
            href={card.href}
            className={`inline-flex items-center gap-2 text-sm font-medium transition ${card.light ? "-mb-3 -ml-2 h-9 w-9 justify-center rounded-full bg-gray-900 text-white hover:bg-black" : "text-white/90 hover:text-white"}`}
          >
            <span className={card.light ? "sr-only" : undefined}>Learn more</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// ===================== MAIN HERO =====================

export default function Hero() {
  // ================= DESKTOP =================
  const [activeIndex, setActiveIndex] = useState(0);

  // Tracks how many times the software card has become active on desktop,
  // so the image can alternate between software-lead.webp and software-lead2.webp
  const [desktopSoftwareVisits, setDesktopSoftwareVisits] = useState(0);
  const prevActiveIndexRef = useRef(activeIndex);

  useEffect(() => {
    if (activeIndex === 0 && prevActiveIndexRef.current !== 0) {
      setDesktopSoftwareVisits((v) => v + 1);
    }
    prevActiveIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Restarts whenever the card changes, including by click.
  useEffect(() => {
    const timer = setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % cardsData.length);
    }, cardsData[activeIndex].dwellMs ?? DEFAULT_DWELL_MS);
    return () => clearTimeout(timer);
  }, [activeIndex]);

  // ================= MOBILE =================
  const [mobileActiveIndex, setMobileActiveIndex] = useState(0);
  const [isCompact, setIsCompact] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Same alternating-image tracking, but for the mobile active index
  const [mobileSoftwareVisits, setMobileSoftwareVisits] = useState(0);
  const prevMobileActiveIndexRef = useRef(mobileActiveIndex);

  useEffect(() => {
    if (mobileActiveIndex === 0 && prevMobileActiveIndexRef.current !== 0) {
      setMobileSoftwareVisits((v) => v + 1);
    }
    prevMobileActiveIndexRef.current = mobileActiveIndex;
  }, [mobileActiveIndex]);

  // Detect compact mode (< 360px)
  useEffect(() => {
    const check = () => setIsCompact(window.innerWidth < 360);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const goToMobileCard = useCallback((index: number) => {
    setMobileActiveIndex(index);
    if (isCompact && scrollRef.current) {
      const cardWidth = scrollRef.current.scrollWidth / cardsData.length;
      scrollRef.current.scrollTo({ left: cardWidth * index, behavior: "smooth" });
    }
  }, [isCompact]);

  useEffect(() => {
    const timer = setTimeout(
      () => goToMobileCard((mobileActiveIndex + 1) % cardsData.length),
      cardsData[mobileActiveIndex].dwellMs ?? DEFAULT_DWELL_MS,
    );
    return () => clearTimeout(timer);
  }, [mobileActiveIndex, goToMobileCard]);

  // Both software images are preloaded (priority) and permanently mounted —
  // these just flip which one is visible via opacity crossfade.
  const desktopShowAlt = desktopSoftwareVisits % 2 !== 0;
  const mobileShowAlt = mobileSoftwareVisits % 2 !== 0;

  // ================= RENDER =================

  return (
    <section className="relative w-full bg-white overflow-hidden">
      {/* ================= DESKTOP ================= */}
      <div className="hidden md:block mt-[72px]">
        <div
          className="flex flex-col px-10 lg:px-12 xl:px-16 pt-5 pb-6"
          style={{ height: "calc(100vh - 72px)" }}
        >
          {/* Header row */}
          <div className="shrink-0 flex items-end justify-between gap-6 pb-3">
            <div className="flex-1 min-w-0">
              <p className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#4A7C59]/90 mb-1.5">
                Digital Product Agency
              </p>
              <h2 className="text-[1.75rem] lg:text-[2.1rem] xl:text-[2.4rem] leading-[1.12] tracking-tight text-gray-900 font-normal">
                We design & engineer <br className="hidden lg:block" />
                digital products that drive <span className="font-medium">growth</span>.
              </h2>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/#process"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-900 transition underline underline-offset-4 decoration-gray-300 hover:decoration-gray-900"
              >
                See our process
                <ArrowUpRightIcon className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] text-white pl-5 pr-1.5 py-1.5 text-sm font-medium hover:opacity-90 transition active:scale-[0.99]"
              >
                Get started
                <span className="grid place-items-center h-8 w-8 rounded-full bg-white text-black">
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
          </div>

          {/* Trust bar — text, then flag stack */}
          <div className="shrink-0 flex items-center gap-4 pb-4 border-b border-gray-100">
            <p className="text-[11px] text-gray-400 font-medium">
              Built around a clearly defined workflow
            </p>
            <LogoStack size={22} />
          </div>

          <motion.div
            variants={floatIn}
            initial="hidden"
            animate="visible"
            custom={0.22}
            className="flex-1 min-h-0 pt-3"
          >
            <div className="flex gap-3 h-full">
              {cardsData.map((card, index) => (
                <DesktopCard
                  key={card.id}
                  card={card}
                  isActive={index === activeIndex}
                  onClick={() => setActiveIndex(index)}
                  showAlt={card.id === "software" ? desktopShowAlt : false}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ================= MOBILE ================= */}
      <div className="md:hidden relative bg-white">
        {/* Text content — lowered with more breathing room */}
        <div className="relative z-10 px-6 pt-12 pb-4">
          <motion.p
            variants={floatIn}
            initial="hidden"
            animate="visible"
            custom={0.1}
            className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#4A7C59]"
          >
            Digital Product Agency
          </motion.p>

          <motion.h1
            variants={floatIn}
            initial="hidden"
            animate="visible"
            custom={0.2}
            className="mt-5 text-[2.4rem] leading-[1.05] tracking-tight text-gray-900 font-normal"
          >
            We design & engineer products that drive{" "}
            <span className="font-medium">growth</span>.
          </motion.h1>

          <motion.p
            variants={floatIn}
            initial="hidden"
            animate="visible"
            custom={0.35}
            className="mt-4 text-[15px] leading-[1.75] text-gray-500 max-w-[340px]"
          >
            From first workflows to larger platforms — agreed scope, reviewable milestones and documented handover.
          </motion.p>

          <motion.div
            variants={floatIn}
            initial="hidden"
            animate="visible"
            custom={0.5}
            className="mt-7 flex flex-col gap-3"
          >
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1a1a1a] text-white h-14 px-6 text-[15px] font-medium hover:opacity-90 transition active:scale-[0.98]"
            >
              Get started
              <span className="grid place-items-center h-7 w-7 rounded-full bg-white/15">
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </span>
            </Link>
            <Link
              href="/#process"
              className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-900 transition underline underline-offset-4 decoration-gray-300 hover:decoration-gray-900 h-12"
            >
              See our process
              <ArrowUpRightIcon className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </div>

        {/* Cards — Accordion (normal) or Carousel (compact) */}
        <motion.div
          variants={floatIn}
          initial="hidden"
          animate="visible"
          custom={0.65}
          className="relative z-10 px-5 mt-10"
        >
          {isCompact ? (
            /* Compact: single rotating carousel with peek */
            <div
              ref={scrollRef}
              className="flex gap-3 overflow-x-auto snap-x snap-mandatory h-[420px]"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {cardsData.map((card, index) => (
                <div
                  key={card.id}
                  className="w-[85%] flex-shrink-0 snap-center"
                  onClick={() => goToMobileCard(index)}
                >
                  <MobileCarouselCard
                    card={card}
                    isActive={index === mobileActiveIndex}
                    showAlt={card.id === "software" ? mobileShowAlt : false}
                  />
                </div>
              ))}
            </div>
          ) : (
            /* Normal: 3-card accordion, active dominates */
            <div className="flex gap-2 h-[400px]">
              {cardsData.map((card, index) => (
                <MobileAccordionCard
                  key={card.id}
                  card={card}
                  isActive={index === mobileActiveIndex}
                  onClick={() => goToMobileCard(index)}
                  showAlt={card.id === "software" ? mobileShowAlt : false}
                />
              ))}
            </div>
          )}

          {/* Dot indicators */}
          <div className="flex justify-center gap-2 mt-5">
            {cardsData.map((_, index) => (
              <button
                key={index}
                onClick={() => goToMobileCard(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === mobileActiveIndex ? "w-6 bg-[#1a1a1a]" : "w-2 bg-gray-300"
                }`}
              />
            ))}
          </div>
        </motion.div>

        {/* Trust & continuation */}
        <motion.div
          variants={floatIn}
          initial="hidden"
          animate="visible"
          custom={0.9}
          className="relative z-10 px-6 pt-10 pb-10"
        >
          <div className="border-t border-gray-100 pt-6 flex flex-col items-center gap-4">
            <p className="text-[11px] text-gray-400 font-medium text-center">
              Built around a clearly defined workflow
            </p>
            <LogoStack size={26} />
          </div>

          {/* Scroll cue */}
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="flex justify-center mt-8"
          >
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-[10px] text-gray-400 font-medium tracking-wide">Scroll</span>
              <div className="h-6 w-[1px] bg-gradient-to-b from-gray-300 to-transparent" />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
