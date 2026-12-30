// src/app/page.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Homepage — SERVER COMPONENT.
//
// The original page.tsx was "use client" with no metadata.
// This version:
//   1. Exports homepage metadata (the most important metadata on the site)
//   2. Injects homepage-specific FAQs as a FAQPage schema
//   3. Renders all the same components as before
//
// All components (Hero, ServicesOverview, etc.) are client components already.
// They can be imported in a server component without any changes.
// Simply remove "use client" from this file.
// ─────────────────────────────────────────────────────────────────────────────

import type { Metadata } from "next";

import Hero from "@/components/Hero";
import ServicesOverview from "@/components/ServicesOverview";
import ProcessFlow from "@/components/ProcessFlow";
import BlueprintsMiniCaseStudies from "@/components/BlueprintsMiniCaseStudies";
import HomeQuestions from "@/components/HomeQuestions";
import { BreadcrumbSchema, FAQSchema } from "./structured-data";

const SITE_URL = "https://gits.technology";

// ── Homepage metadata ──────────────────────────────────────────────────────
// The homepage gets the broadest, highest-intent keywords.
// Title: lead with the primary value prop, include geo signal.
export const metadata: Metadata = {
  title: "SaaS, Apps & AI Automation Agency | GITS",
  description:
    "GITS builds SaaS platforms, mobile apps, AI automation systems, websites, and internal tools for startups and businesses worldwide. Based in Nigeria. Scoped delivery, reviewable milestones and documented handover.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "SaaS, Mobile Apps & AI Automation Agency | GITS",
    description:
      "Premium digital agency. SaaS, mobile apps, AI automation, websites, and internal tools. Scoped delivery, reviewable milestones and documented handover.",
    url: SITE_URL,
    type: "website",
    // images MUST be repeated here. A page-level openGraph object replaces the
    // root layout's wholesale rather than deep-merging, so omitting this left
    // the homepage with no og:image at all — WhatsApp, Facebook, LinkedIn,
    // iMessage and Slack rendered the share with no image.
    images: [
      {
        url: "/GITS_Complete_Image_Package/social/og-image.png",
        width: 1200,
        height: 630,
        alt: "GITS — Software, engineered with restraint.",
        type: "image/png",
      },
      {
        url: "/GITS_Complete_Image_Package/social/og-square-1200x1200.png",
        width: 1200,
        height: 1200,
        alt: "GITS",
        type: "image/png",
      },
    ],
  },
};

// ── Homepage FAQs ─────────────────────────────────────────────────────────
// Shown on the page and sent to search engines from this one list: Google
// only accepts FAQ data that visitors can also read. Keep the promises in
// step with the terms page and the service pages.
const HOMEPAGE_FAQS = [
  {
    q: "How much will it cost?",
    a: "It depends on what you need built. Before any work starts, you get a written proposal with the scope, the price and each stage. A deposit of 40 to 50% starts the project. Hosting and other outside services are paid separately.",
  },
  {
    q: "How long will it take?",
    a: "A focused website usually takes 4 to 6 weeks. A focused custom system or automation usually takes 4 to 8 weeks, and larger projects take longer. You get a clear timeline before you commit to anything.",
  },
  {
    q: "Who will I be working with?",
    a: "A small team led by our founder, Gwer Msughter Donatus, a software engineer in Abuja, Nigeria. We work remotely with businesses worldwide.",
  },
  {
    q: "Will I own what you build?",
    a: "Yes. Once the project is fully paid, everything we made for you is yours, including the code.",
  },
  {
    q: "What happens after launch?",
    a: "You get 30 days of support. After that, you can keep us on for updates and new features, or run it yourself.",
  },
];

// ── Page ──────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <>
      {/* Homepage FAQ schema — AEO + Google rich results */}
      <FAQSchema faqs={HOMEPAGE_FAQS} />

      {/* Breadcrumb — minimal for homepage */}
      <BreadcrumbSchema
        items={[{ name: "GITS — Digital Agency", url: SITE_URL }]}
      />

      <Hero />
      <ServicesOverview />
      <ProcessFlow />
      <BlueprintsMiniCaseStudies />
      <HomeQuestions questions={HOMEPAGE_FAQS} />
    </>
  );
}