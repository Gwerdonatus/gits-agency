"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState, useRef } from "react";

const spring = [0.22, 0.61, 0.36, 1] as const;

const LAST_UPDATED = "30 November 2026";
const COMPANY = "Gwer Intelligent Tech Solutions (GITS)";
const EMAIL = "hello@gits.technology";
const WEBSITE = "https://gits.technology";

const sections = [
  { id: "who-we-are",   number: "01", title: "Who We Are"                 },
  { id: "data-collect", number: "02", title: "Data We Collect"            },
  { id: "why-collect",  number: "03", title: "Why We Collect It"          },
  { id: "legal-basis",  number: "04", title: "Legal Basis for Processing" },
  { id: "retention",    number: "05", title: "How Long We Keep Your Data" },
  { id: "sharing",      number: "06", title: "Who We Share Data With"     },
  { id: "your-rights",  number: "07", title: "Your Data Rights"     },
  { id: "security",     number: "08", title: "Security"                   },
  { id: "children",     number: "09", title: "Children's Privacy"         },
  { id: "changes",      number: "10", title: "Changes to This Policy"     },
  { id: "contact-dpo",  number: "11", title: "Contact & Data Requests"    },
];

/* ─── Active section tracker via IntersectionObserver ─── */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const map = new Map<string, boolean>();
    const observers: IntersectionObserver[] = [];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          map.set(id, entry.isIntersecting);
          // pick the first visible one in document order
          const first = ids.find((i) => map.get(i));
          if (first) setActive(first);
        },
        { rootMargin: "-72px 0px -60% 0px", threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, [ids]);
  return active;
}

/* ─── Shared content atoms ─── */
function Section({ id, number, title, children, delay = 0 }: {
  id: string; number: string; title: string;
  children: React.ReactNode; delay?: number;
}) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: spring, delay }}
      /* scroll-mt = nav height (72px) + a little breathing room */
      className="scroll-mt-[100px] pt-[44px] border-t border-black/[0.06] first:border-none first:pt-0"
    >
      <div className="flex items-start gap-4 mb-5">
        <span className="text-[10.5px] font-medium tracking-[0.1em] mt-[6px] min-w-[24px]"
          style={{ fontFamily: "DM Sans, sans-serif", color: "#6366f1" }}>
          {number}
        </span>
        <h2 className="text-[18px] font-semibold text-black/80 tracking-[-0.01em]"
          style={{ fontFamily: "Playfair Display, serif" }}>
          {title}
        </h2>
      </div>
      <div className="pl-[40px]">{children}</div>
    </motion.section>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[13.5px] font-light leading-[1.9] mb-4 last:mb-0"
      style={{ fontFamily: "DM Sans, sans-serif", color: "#3a3a3a" }}>
      {children}
    </p>
  );
}

function UL({ items }: { items: string[] }) {
  return (
    <ul className="mb-4 flex flex-col gap-[8px]">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3">
          <span className="mt-[9px] w-[5px] h-[5px] rounded-full flex-shrink-0"
            style={{ background: "#6366f1", opacity: 0.5 }} />
          <span className="text-[13.5px] font-light leading-[1.85]"
            style={{ fontFamily: "DM Sans, sans-serif", color: "#3a3a3a" }}>
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Highlight({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-5 px-5 py-4 rounded-lg"
      style={{ background: "rgba(99,102,241,0.05)", borderLeft: "2.5px solid rgba(99,102,241,0.35)" }}>
      <p className="text-[13px] font-light leading-[1.85]"
        style={{ fontFamily: "DM Sans, sans-serif", color: "#444" }}>
        {children}
      </p>
    </div>
  );
}

/* ─── Mobile: sticky horizontal pill strip ─── */
function MobileTOC({ active }: { active: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current?.querySelector(`[data-id="${active}"]`) as HTMLElement | null;
    if (!el || !ref.current) return;
    const left = el.offsetLeft - ref.current.clientWidth / 2 + el.clientWidth / 2;
    ref.current.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  return (
    /* sits directly below the 64px mobile nav */
    <div className="lg:hidden fixed inset-x-0 z-40 bg-white/95 backdrop-blur-md border-b border-black/[0.06]"
      style={{ top: 64 }}>
      <div ref={ref} className="flex items-center gap-2 px-4 py-[10px] overflow-x-auto"
        style={{ scrollbarWidth: "none" }}>
        {sections.map(({ id, number, title }) => {
          const on = active === id;
          return (
            <a key={id} href={`#${id}`} data-id={id}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-[6px] rounded-full text-[11px] font-medium whitespace-nowrap transition-all duration-200"
              style={{
                fontFamily: "DM Sans, sans-serif",
                color: on ? "#6366f1" : "#999",
                background: on ? "rgba(99,102,241,0.09)" : "transparent",
                border: on ? "1px solid rgba(99,102,241,0.22)" : "1px solid transparent",
              }}>
              <span style={{ fontSize: "9px", color: on ? "#6366f1" : "#ccc" }}>{number}</span>
              {title}
            </a>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Desktop: sticky sidebar TOC ─── */
function DesktopTOC({ active }: { active: string }) {
  return (
    /*
      KEY FIX: do NOT put the sticky div inside a grid column that has
      align-items: stretch cutting its height. Instead we use a plain
      <aside> with position:sticky directly on it — no wrapper div needed.
      top = desktop nav height (72px) + 32px breathing room = 104px
    */
    <aside
      className="hidden lg:block"
      style={{
        position: "sticky",
        top: 104,          /* 72px nav + 32px gap */
        alignSelf: "start",/* CRITICAL — prevents the column from stretching and breaking sticky */
        height: "fit-content",
        width: 188,
        flexShrink: 0,
      }}
    >
      <p className="text-[9.5px] uppercase tracking-[0.18em] mb-4"
        style={{ fontFamily: "DM Sans, sans-serif", color: "#bbb" }}>
        On this page
      </p>

      <nav className="flex flex-col gap-[6px]">
        {sections.map(({ id, number, title }) => {
          const on = active === id;
          return (
            <a key={id} href={`#${id}`}
              className="flex items-center gap-2 rounded-md px-2 py-[6px] -mx-2 transition-all duration-200"
              style={{
                fontFamily: "DM Sans, sans-serif",
                fontSize: "11.5px",
                fontWeight: on ? 500 : 300,
                color: on ? "#6366f1" : "#aaa",
                background: on ? "rgba(99,102,241,0.07)" : "transparent",
                textDecoration: "none",
              }}>
              <span style={{ fontSize: "9px", minWidth: 18, color: on ? "#6366f1" : "rgba(99,102,241,0.3)" }}>
                {number}
              </span>
              {title}
            </a>
          );
        })}
      </nav>

      <div className="mt-7 mb-5 h-px" style={{ background: "rgba(0,0,0,0.06)" }} />

      <Link href="/terms"
        className="text-[11px] font-light transition-colors duration-150"
        style={{ fontFamily: "DM Sans, sans-serif", color: "#ccc", textDecoration: "none" }}
        onMouseEnter={e => (e.currentTarget.style.color = "#6366f1")}
        onMouseLeave={e => (e.currentTarget.style.color = "#ccc")}>
        Terms of Service →
      </Link>
    </aside>
  );
}

/* ─── Page ─── */
export default function PrivacyPage() {
  const ids = sections.map((s) => s.id);
  const active = useActiveSection(ids);

  return (
    <main className="bg-white min-h-screen">
      <MobileTOC active={active} />

      {/*
        Outer container padding-top:
          Desktop → 72px nav + 48px breathing = 120px
          Mobile  → 64px nav + 48px pill bar + 48px breathing ≈ 160px
      */}
      <div className="mx-auto max-w-[960px] px-6 sm:px-10 pb-[120px]"
        style={{ paddingTop: "120px" }}>

        {/* extra space on mobile for the pill strip */}
        <div className="lg:hidden" style={{ height: 56 }} />

        {/*
          FLEX row instead of grid — this is the sticky fix.
          Grid columns stretch to fill row height by default,
          which breaks position:sticky on the sidebar.
          Flex with align-items:flex-start lets sticky work naturally.
        */}
        <div className="flex items-start gap-14">

          <DesktopTOC active={active} />

          {/* Main content — takes remaining width */}
          <div className="flex-1 min-w-0">

            {/* Page header */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: spring }} className="mb-[52px]">
              <div className="flex items-center gap-3 mb-5">
                <span className="text-[10px] uppercase tracking-[0.18em] font-medium"
                  style={{ fontFamily: "DM Sans, sans-serif", color: "#6366f1" }}>Legal</span>
                <span style={{ color: "rgba(0,0,0,0.1)" }}>·</span>
                <span className="text-[10px] font-light"
                  style={{ fontFamily: "DM Sans, sans-serif", color: "#bbb" }}>
                  Updated {LAST_UPDATED}
                </span>
              </div>
              <h1 className="text-[38px] sm:text-[46px] font-semibold tracking-[-0.025em] leading-[1.08] mb-6"
                style={{ fontFamily: "Playfair Display, serif", color: "#111" }}>
                Privacy Policy
              </h1>
              <p className="text-[14px] font-light leading-[1.8] max-w-[520px]"
                style={{ fontFamily: "DM Sans, sans-serif", color: "#888" }}>
                How {COMPANY} collects, uses, and protects your personal data —
                including enquiries, audit requests, newsletter subscriptions and the AI advisor.
              </p>
              <div className="mt-7 h-px" style={{ background: "rgba(0,0,0,0.07)" }} />
            </motion.div>

            {/* Intro */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: spring, delay: 0.1 }} className="mb-[44px]">
              <P>
                This Privacy Policy explains how {COMPANY} (&quot;GITS,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;)
                collects, uses, stores, and protects personal data when you visit{" "}
                <a href={WEBSITE} style={{ color: "#6366f1", textDecoration: "underline", textUnderlineOffset: 3 }}>
                  {WEBSITE}
                </a>{" "}
                or interact with our services.
              </P>
              <P>Your data rights depend on the laws applicable to your location and our processing, including the Nigeria Data Protection Act 2023 and, where applicable, the GDPR.</P>
            </motion.div>

            <Section id="who-we-are" number="01" title="Who We Are" delay={0.12}>
              <P>
                {COMPANY} is a digital software studio providing custom software, web experiences,
                AI automation, internal tools, and API integrations. We are a remote-first agency
                based in Abuja, Nigeria, serving clients worldwide.
              </P>
              <P>
                For data protection purposes, GITS is the{" "}
                <strong className="font-semibold" style={{ color: "#222" }}>data controller</strong>{" "}
                responsible for your personal data collected through this website.
              </P>
              <Highlight>Data controller contact: {EMAIL}</Highlight>
            </Section>

            <Section id="data-collect" number="02" title="Data We Collect" delay={0.14}>
              <UL items={[
                "Enquiries and audit requests — name, email, company or website, project details, contact preferences and any information you choose to share.",
                "Newsletter subscriptions — email address and subscription or unsubscribe status.",
                "AI advisor — messages, details you choose to provide, session identifiers and conversation summaries used to continue the discussion and support follow-up.",
                "Browser storage — advisor conversation state can expire after seven days. Visitor preferences and identifiers can remain until cleared. Browser settings can remove stored site data.",
                "Technical operation — hosting and service providers process request information such as IP addresses and technical logs to serve, secure and maintain the website.",
              ]} />
              <P>Please share redacted examples when discussing a project. Agree secure access and data-handling arrangements with GITS before sharing live customer records, trade documents or other confidential material.</P>
            </Section>

            <Section id="why-collect" number="03" title="Why We Collect It" delay={0.16}>
              <UL items={[
                "Respond to enquiries, provide requested website audits and scope potential projects.",
                "Answer advisor questions, maintain conversation context and support relevant follow-up.",
                "Deliver newsletters requested through the subscription form and process unsubscribe requests.",
                "Operate, secure and troubleshoot the website and maintain relevant business records.",
              ]} />
              <P>Newsletter subscribers can use the unsubscribe link in an email or contact us to change their subscription.</P>
            </Section>

            <Section id="legal-basis" number="04" title="Legal Basis for Processing" delay={0.18}>
              <P>Under GDPR Article 6, we process your data on the following grounds:</P>
              <UL items={[
                "Legitimate interests (Art. 6(1)(f)) — responding to a contact request you initiated",
                "Pre-contractual necessity (Art. 6(1)(b)) — where your enquiry relates to a service agreement",
                "Consent (Art. 6(1)(a)) — where you have explicitly opted in to further communication",
              ]} />
            </Section>

            <Section id="retention" number="05" title="How Long We Keep Your Data" delay={0.2}>
              <P>
                We retain enquiry and audit records for a maximum of{" "}
                <strong className="font-semibold" style={{ color: "#222" }}>24 months</strong> from
                receipt, or for the duration of any business relationship — whichever is longer.
              </P>
              <Highlight>
                If a project engagement begins, relevant communications may be retained for up to
                7 years for contractual and legal record-keeping, in line with standard business practice.
              </Highlight>
            </Section>

            <Section id="sharing" number="06" title="Who We Share Data With" delay={0.22}>
              <P>Access is limited to the people and providers needed for the relevant service.</P>
              <UL items={[
                "Authorised GITS personnel responding to your enquiry or delivering an agreed project.",
                "Vercel and Cloudflare for hosting and network services, as used by the relevant site.",
                "Resend for transactional email and newsletter contact processing. Google and Microsoft services support business correspondence and inbox handling.",
                "Groq for AI advisor responses and Sanity for conversation records and content, when those features are used.",
                "Calendly for scheduling when you choose to use its external booking page.",
                "Authorities or professional advisers where disclosure is required by law or necessary to handle a legal matter.",
              ]} />
              <P>Providers may process information outside your country. Transfer arrangements and access requirements depend on the service and applicable law. External scheduling and social-media services provide their own privacy notices.</P>
            </Section>

            <Section id="your-rights" number="07" title="Your Data Rights" delay={0.24}>
              <P>Depending on applicable law and the circumstances, you can request:</P>
              <UL items={[
                "Access — request a copy of the data we hold about you",
                "Rectification — request correction of inaccurate or incomplete data",
                "Erasure — request deletion of your data ('right to be forgotten')",
                "Restriction — ask us to limit how we use your data",
                "Portability — receive your data in a structured, machine-readable format",
                "Object — object to processing based on legitimate interests",
                "Withdraw consent — where processing is consent-based, withdraw at any time",
              ]} />
              <P>
                To exercise any right, contact{" "}
                <a href={`mailto:${EMAIL}`}
                  style={{ color: "#6366f1", textDecoration: "underline", textUnderlineOffset: 3 }}>
                  {EMAIL}
                </a>. We respond within{" "}
                the applicable statutory timeframe, normally one month for requests covered by the GDPR. We will explain any permitted extension.
              </P>
            </Section>

            <Section id="security" number="08" title="Security" delay={0.26}>
              <P>
                We take reasonable technical and organisational measures to protect your data —
                including encrypted communications, access controls, and regular review of our practices.
              </P>
              <P>Where a personal data breach requires notification, we assess the risk and notify the relevant authority and affected people within the timeframes required by applicable law.</P>
            </Section>

            <Section id="children" number="09" title="Children's Privacy" delay={0.28}>
              <P>
                Our services are not directed at individuals under 16. We do not knowingly collect
                data from minors. If you believe we hold data from a child, contact{" "}
                <a href={`mailto:${EMAIL}`}
                  style={{ color: "#6366f1", textDecoration: "underline", textUnderlineOffset: 3 }}>
                  {EMAIL}
                </a>{" "}and we will delete it promptly.
              </P>
            </Section>

            <Section id="changes" number="10" title="Changes to This Policy" delay={0.3}>
              <P>
                We may update this policy from time to time. The &quot;Last updated&quot; date always reflects
                the most recent revision. Material changes will be described here, with additional notice where required.
              </P>
            </Section>

            <Section id="contact-dpo" number="11" title="Contact & Data Requests" delay={0.32}>
              <P>For all privacy enquiries, data subject requests, or concerns:</P>
              <Highlight>
                {COMPANY}<br />
                Email: {EMAIL}<br />
                Website: {WEBSITE}<br />
                Abuja, Nigeria · Remote-first · Available worldwide
              </Highlight>
              <P>
                We acknowledge all requests within{" "}
                <strong className="font-semibold" style={{ color: "#222" }}>5 business days</strong>{" "}
                and resolve them within 30 days.
              </P>
            </Section>

            {/* Bottom bar */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ duration: 0.6, ease: spring, delay: 0.5 }}
              className="mt-[64px] pt-[28px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              style={{ borderTop: "1px solid rgba(0,0,0,0.06)" }}>
              <p className="text-[11px] font-light" style={{ fontFamily: "DM Sans, sans-serif", color: "#ccc" }}>
                © {new Date().getFullYear()} {COMPANY}
              </p>
              <Link href="/terms" style={{ fontFamily: "DM Sans, sans-serif", fontSize: 12, color: "#aaa",
                fontWeight: 300, textDecoration: "underline", textUnderlineOffset: 3 }}>
                Terms of Service
              </Link>
            </motion.div>

          </div>
        </div>
      </div>
    </main>
  );
}