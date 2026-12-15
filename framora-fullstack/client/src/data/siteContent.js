import {
  STUDIO_CAPABILITIES,
  STUDIO_FAQS,
  STUDIO_PACKAGES,
  STUDIO_TESTIMONIALS,
} from "./catalog";

export const DEFAULT_HERO_SLIDES = [
  {
    id: "hero-slide-1",
    tag: "01 · ARCHITECTURE & CINEMA",
    imageUrl: "/showcase/architecture-hero.jpg",
    videoUrl: "",
    titlePrefix: "",
    titleAccent: "",
    titleLine2: "",
    subtitleLine1: "",
    subtitleLine2: "",
  },
  {
    id: "hero-slide-2",
    tag: "02 · HERITAGE WEDDINGS",
    imageUrl: "/showcase/wedding-stills.jpg",
    videoUrl: "",
    titlePrefix: "TIMELESS",
    titleAccent: "VOWS",
    titleLine2: "IN GOLD.",
    subtitleLine1: "Destination weddings & multi-day celebrations documented with quiet honesty.",
    subtitleLine2: "Natural golden-hour framing paired with archival film color science.",
  },
  {
    id: "hero-slide-3",
    tag: "03 · LUXURY AUTOMOTIVE",
    imageUrl: "/showcase/automotive-stills.jpg",
    videoUrl: "",
    titlePrefix: "SCULPTED",
    titleAccent: "MOTION",
    titleLine2: "REVEALS.",
    subtitleLine1: "Showroom car deliveries, rolling cinema sequences & crisp exhaust foley.",
    subtitleLine2: "High-impact 4K reels and editorial stills built for collectors and dealers.",
  },
  {
    id: "hero-slide-4",
    tag: "04 · EDITORIAL PORTRAITS",
    imageUrl: "/showcase/portrait-editorial.jpg",
    videoUrl: "",
    titlePrefix: "LIGHT,",
    titleAccent: "SHADOW",
    titleLine2: "& POISE.",
    subtitleLine1: "Chiaroscuro studio portraiture, lookbooks, and commercial brand campaigns.",
    subtitleLine2: "Full-frame prime optics engineered for depth, texture, and presence.",
  },
];

export const DEFAULT_SITE_CONTENT = {
  nav: {
    photography: "PHOTOGRAPHY",
    videography: "VIDEOGRAPHY",
    packages: "PACKAGES",
    faq: "FAQ",
    contact: "CONTACT",
    cta: "BOOK A SHOOT",
  },
  hero: {
    eyebrow: "PHOTOGRAPHY & VIDEOGRAPHY STUDIO",
    badgeLeft: "STILLS",
    badgeRight: "MOTION",
    titlePrefix: "STILL &",
    titleAccent: "CINEMA",
    titleLine2: "THAT SPEAK.",
    subtitleLine1: "Bespoke photography & cinematic films shaped with intention.",
    subtitleLine2: "Weddings, automotive reveals, portraits, and brand stories crafted frame by frame.",
    primaryCta: "EXPLORE PHOTOGRAPHY",
    secondaryCta: "EXPLORE VIDEOGRAPHY",
    locationLabel: "INDIA · AVAILABLE WORLDWIDE",
    scrollLabel: "SCROLL TO EXPLORE ↓",
  },
  marqueeItems: [
    "WEDDING CINEMA",
    "LUXURY CAR DELIVERIES",
    "EDITORIAL PORTRAITS",
    "4K ANAMORPHIC",
    "COLOR GRADING",
    "BRAND CAMPAIGNS",
    "DESTINATION SHOOTS",
    "ARCHITECTURAL STILLS",
  ],
  capabilities: STUDIO_CAPABILITIES.map((c) => ({ ...c })),
  grading: {
    eyebrow: "COLOR SCIENCE & RETOUCHING",
    headingPrefix: "DRAG TO COMPARE",
    headingAccent: "RAW vs GRADED.",
    presets: [
      {
        id: "wedding",
        label: "WEDDING FILM GRADE",
        beforeLabel: "CAMERA RAW / LOG",
        afterLabel: "FRAMORA WARM FILM",
      },
      {
        id: "automotive",
        label: "AUTOMOTIVE STUDIO",
        beforeLabel: "UNGRADED STROBE",
        afterLabel: "FRAMORA OBSIDIAN",
      },
      {
        id: "portrait",
        label: "EDITORIAL PORTRAIT",
        beforeLabel: "FLAT PROFILE",
        afterLabel: "CHIAROSCURO RETOUCH",
      },
    ],
  },
  photography: {
    eyebrow: "02 / PHOTOGRAPHY & STILLS",
    headingPrefix: "CAPTURED IN",
    headingAccent: "STILLNESS.",
    description:
      "Editorial weddings, sculpted portraits, luxury deliveries, and brand still-life — framed with natural light and film-grade color.",
  },
  about: {
    eyebrow: "ABOUT FRAMORA",
    headingPrefix: "BUILT FOR",
    headingAccent: "STORYTELLING.",
    description:
      "Based in India and working worldwide, Framora blends documentary honesty with cinema-grade lighting, prime optics, and custom film color science.",
  },
  stats: [
    { value: "180+", label: "PROJECTS FILMED & DELIVERED" },
    { value: "4K 10-BIT", label: "ANAMORPHIC CINEMA PIPELINE" },
    { value: "48 HR", label: "SNEAK-PEEK TURNAROUND" },
    { value: "14+", label: "CITIES ACROSS INDIA & BEYOND" },
  ],
  videography: {
    eyebrow: "01 / VIDEOGRAPHY & FILMS",
    headingPrefix: "MOTION THAT",
    headingAccent: "MOVES YOU.",
  },
  packagesSection: {
    eyebrow: "03 / STUDIO PACKAGES",
    headingPrefix: "TAILORED",
    headingAccent: "COVERAGE.",
    description:
      "Transparent production tiers designed for intimate portraits, high-impact automotive deliveries, and multi-day weddings.",
    ctaLabel: "INQUIRE THIS PACKAGE",
  },
  packages: STUDIO_PACKAGES.map((p) => ({ ...p, highlights: [...p.highlights] })),
  testimonialsSection: {
    eyebrow: "CLIENT STORIES",
    headingPrefix: "TRUSTED ON",
    headingAccent: "SET & BEYOND.",
  },
  testimonials: STUDIO_TESTIMONIALS.map((t) => ({ ...t })),
  faqSection: {
    eyebrow: "04 / FREQUENT QUESTIONS",
    headingPrefix: "BEFORE WE",
    headingAccent: "ROLL.",
    description: "Everything you need to know about timelines, destination shoots, and custom coverage.",
  },
  faqs: STUDIO_FAQS.map((f) => ({ ...f })),
  statement: {
    eyebrow: "STILLNESS IN MOTION",
    line1: "GOOD WORK",
    line2Prefix: "LEAVES A",
    line2Accent: "FRAME.",
  },
  contact: {
    eyebrow: "05 / BOOK YOUR SHOOT",
    headingLine1: "HAVE A STORY",
    headingPrefix: "TO",
    headingAccent: "CAPTURE?",
    formIntro:
      "Tell us whether you need photography, videography, or full coverage. Leave your number and we’ll call you back.",
    submitLabel: "SEND ENQUIRY ↗",
  },
  footer: {
    copyright: "FRAMORA PHOTOGRAPHY & VIDEOGRAPHY. ALL RIGHTS RESERVED.",
  },
};

export function mergeSiteContent(settings) {
  const custom = settings?.siteContent || {};
  return {
    nav: { ...DEFAULT_SITE_CONTENT.nav, ...(custom.nav || {}) },
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...(custom.hero || {}) },
    marqueeItems:
      Array.isArray(custom.marqueeItems) && custom.marqueeItems.length
        ? custom.marqueeItems
        : DEFAULT_SITE_CONTENT.marqueeItems,
    capabilities:
      Array.isArray(custom.capabilities) && custom.capabilities.length
        ? custom.capabilities
        : DEFAULT_SITE_CONTENT.capabilities,
    grading: {
      ...DEFAULT_SITE_CONTENT.grading,
      ...(custom.grading || {}),
      presets:
        Array.isArray(custom.grading?.presets) && custom.grading.presets.length
          ? custom.grading.presets
          : DEFAULT_SITE_CONTENT.grading.presets,
    },
    photography: { ...DEFAULT_SITE_CONTENT.photography, ...(custom.photography || {}) },
    about: { ...DEFAULT_SITE_CONTENT.about, ...(custom.about || {}) },
    stats:
      Array.isArray(custom.stats) && custom.stats.length
        ? custom.stats
        : DEFAULT_SITE_CONTENT.stats,
    videography: { ...DEFAULT_SITE_CONTENT.videography, ...(custom.videography || {}) },
    packagesSection: { ...DEFAULT_SITE_CONTENT.packagesSection, ...(custom.packagesSection || {}) },
    packages:
      Array.isArray(custom.packages) && custom.packages.length
        ? custom.packages
        : DEFAULT_SITE_CONTENT.packages,
    testimonialsSection: {
      ...DEFAULT_SITE_CONTENT.testimonialsSection,
      ...(custom.testimonialsSection || {}),
    },
    testimonials:
      Array.isArray(custom.testimonials) && custom.testimonials.length
        ? custom.testimonials
        : DEFAULT_SITE_CONTENT.testimonials,
    faqSection: { ...DEFAULT_SITE_CONTENT.faqSection, ...(custom.faqSection || {}) },
    faqs:
      Array.isArray(custom.faqs) && custom.faqs.length
        ? custom.faqs
        : DEFAULT_SITE_CONTENT.faqs,
    statement: { ...DEFAULT_SITE_CONTENT.statement, ...(custom.statement || {}) },
    contact: { ...DEFAULT_SITE_CONTENT.contact, ...(custom.contact || {}) },
    footer: { ...DEFAULT_SITE_CONTENT.footer, ...(custom.footer || {}) },
  };
}
