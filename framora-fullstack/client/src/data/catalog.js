export const VIDEO_CATEGORIES = [
  "Car Delivery",
  "Pre-Wedding & All Functions",
  "Cinematography",
  "Typography",
  "YouTube Long-form",
  "AI-Generated Video",
  "Promotional Reels",
  "Fitness & Sports",
  "Corporate & Business",
];

export const PHOTO_CATEGORIES = [
  "Wedding & Pre-Wedding Stills",
  "Portraits & Editorial",
  "Automotive & Luxury Stills",
  "Events & Celebrations",
  "Brand & Product Stills",
  "Architecture & Travel",
];

export const ENQUIRY_CATEGORIES = [
  "Photography & Videography Package",
  ...PHOTO_CATEGORIES,
  ...VIDEO_CATEGORIES,
];

export const ALL_CATEGORIES = [...VIDEO_CATEGORIES, ...PHOTO_CATEGORIES];

export const VIDEO_HUE = [
  "#6b4f2a",
  "#7a3f58",
  "#5a4a2c",
  "#2f5a5a",
  "#7a3a3a",
  "#3a4380",
  "#7a6528",
  "#2f6a4a",
  "#3f4a7a",
];

export const VIDEO_ICO = ["◉", "❦", "▣", "Aa", "▶", "✦", "⚡︎", "◈", "▤"];

export const DEFAULT_INSTAGRAM = "https://www.instagram.com/framora_production";

export const pad = (n) => String(n).padStart(2, "0");

// TODO: Replace default studio service descriptions with your exact service offerings if needed.
export const STUDIO_CAPABILITIES = [
  {
    code: "01",
    label: "PHOTOGRAPHY",
    title: "Editorial Stills & Albums",
    detail: "Weddings, fashion portraits, luxury automotive & commercial still-life shot on full-frame prime glass.",
  },
  {
    code: "02",
    label: "VIDEOGRAPHY",
    title: "4K Cinema & Motion Reels",
    detail: "Anamorphic storytelling, car delivery films, high-retention reels, and bespoke sound design.",
  },
  {
    code: "03",
    label: "WEDDINGS & EVENTS",
    title: "Pre-Wedding & Heritage Functions",
    detail: "Multi-day destination celebrations captured with candid emotion, heritage framing, and dual-crew coverage.",
  },
  {
    code: "04",
    label: "AUTOMOTIVE",
    title: "Luxury Car Delivery Films",
    detail: "Showroom reveals, rolling shots, exhaust foley, and crisp next-day Instagram reels for dealerships and owners.",
  },
  {
    code: "05",
    label: "COMMERCIAL",
    title: "Brand, Product & Architecture",
    detail: "Tabletop macro stills, founder documentaries, and twilight architectural visuals built for campaigns.",
  },
  {
    code: "06",
    label: "POST-PRODUCTION",
    title: "Color Grading & Finishing",
    detail: "Film-emulation color science, kinetic typography, and archival retouching crafted frame by frame.",
  },
];

// TODO: Replace curated preview photos with your real portfolio shoots via /admin.
export const CURATED_PHOTOS = [
  {
    id: "sample-photo-1",
    mediaType: "photo",
    title: "Royal Courtyard Twilight",
    category: "Wedding & Pre-Wedding Stills",
    aspectRatio: "landscape",
    location: "Udaipur, Rajasthan",
    gearOrFormat: "35mm f/1.4 · Natural Golden Hour",
    description:
      "Intimate heritage courtyard framing bathed in warm sunset rim light and soft architectural depth.",
    imageUrl: "/showcase/wedding-stills.jpg",
    thumbnailUrl: "/showcase/wedding-stills.jpg",
    galleryUrls: ["/showcase/wedding-stills.jpg", "/showcase/architecture-hero.jpg"],
    featured: true,
    isSample: true,
  },
  {
    id: "sample-photo-2",
    mediaType: "photo",
    title: "Noir Chiaroscuro Portrait",
    category: "Portraits & Editorial",
    aspectRatio: "portrait",
    location: "Mumbai Studio",
    gearOrFormat: "85mm f/1.4 · Single Key Softbox",
    description:
      "Sculpted studio portraiture emphasizing texture, shadow falloff, and quiet expression.",
    imageUrl: "/showcase/portrait-editorial.jpg",
    thumbnailUrl: "/showcase/portrait-editorial.jpg",
    galleryUrls: ["/showcase/portrait-editorial.jpg"],
    featured: true,
    isSample: true,
  },
  {
    id: "sample-photo-3",
    mediaType: "photo",
    title: "Obsidian Coupe Delivery",
    category: "Automotive & Luxury Stills",
    aspectRatio: "landscape",
    location: "Ahmedabad Showroom",
    gearOrFormat: "50mm f/1.2 · Overhead Strip Light",
    description:
      "Low-angle automotive reveal capturing satin paint contours and warm showroom reflections.",
    imageUrl: "/showcase/automotive-stills.jpg",
    thumbnailUrl: "/showcase/automotive-stills.jpg",
    galleryUrls: ["/showcase/automotive-stills.jpg"],
    featured: true,
    isSample: true,
  },
  {
    id: "sample-photo-4",
    mediaType: "photo",
    title: "Volcanic Stone & Timepiece",
    category: "Brand & Product Stills",
    aspectRatio: "square",
    location: "Framora Tabletop Stage",
    gearOrFormat: "90mm Macro · Hard Directional Rim",
    description:
      "Tactile luxury product study pairing brushed metal, glass refraction, and mineral surfaces.",
    imageUrl: "/showcase/product-editorial.jpg",
    thumbnailUrl: "/showcase/product-editorial.jpg",
    galleryUrls: ["/showcase/product-editorial.jpg"],
    featured: false,
    isSample: true,
  },
  {
    id: "sample-photo-5",
    mediaType: "photo",
    title: "Travertine Dusk Villa",
    category: "Architecture & Travel",
    aspectRatio: "cinematic",
    location: "Alibaug Coast",
    gearOrFormat: "24mm Tilt-Shift · Blue Hour",
    description:
      "Minimalist stone and water geometry balanced between twilight ambience and warm interior glow.",
    imageUrl: "/showcase/architecture-hero.jpg",
    thumbnailUrl: "/showcase/architecture-hero.jpg",
    galleryUrls: ["/showcase/architecture-hero.jpg"],
    featured: true,
    isSample: true,
  },
  {
    id: "sample-photo-6",
    mediaType: "photo",
    title: "On Set: Tungsten Rig",
    category: "Events & Celebrations",
    aspectRatio: "landscape",
    location: "Film City Stage",
    gearOrFormat: "50mm Anamorphic · Practical Lights",
    description:
      "Behind-the-scenes documentary frame capturing the rhythm of live production.",
    imageUrl: "/showcase/cinema-frame.jpg",
    thumbnailUrl: "/showcase/cinema-frame.jpg",
    galleryUrls: ["/showcase/cinema-frame.jpg"],
    featured: false,
    isSample: true,
  },
];

export const DEFAULT_CATEGORY_COVERS = {
  "Car Delivery": "/showcase/automotive-stills.jpg",
  "Pre-Wedding & All Functions": "/showcase/wedding-stills.jpg",
  "Cinematography": "/showcase/cinema-frame.jpg",
  "Typography": "/showcase/product-editorial.jpg",
  "YouTube Long-form": "/showcase/cinema-frame.jpg",
  "AI-Generated Video": "/showcase/architecture-hero.jpg",
  "Promotional Reels": "/showcase/product-editorial.jpg",
  "Fitness & Sports": "/showcase/portrait-editorial.jpg",
  "Corporate & Business": "/showcase/architecture-hero.jpg",
};

// Curated studio preview films shown when no live videos exist in the database yet.
export const CURATED_VIDEOS = [
  {
    id: "sample-video-1",
    mediaType: "video",
    title: "Midnight Coupe Reveal",
    category: "Car Delivery",
    location: "Ahmedabad Showroom",
    gearOrFormat: "4K 60fps · Anamorphic Gimbal",
    duration: "01:15",
    description:
      "Dynamic showroom delivery sequence pairing speed-ramped silhouettes, exhaust foley, and crisp macro badge reveals.",
    videoUrl: "",
    thumbnailUrl: "/showcase/automotive-stills.jpg",
    featured: true,
    isSample: true,
  },
  {
    id: "sample-video-2",
    mediaType: "video",
    title: "The Udaipur Courtyard Vows",
    category: "Pre-Wedding & All Functions",
    location: "Udaipur, Rajasthan",
    gearOrFormat: "4K Log · Dual-Cam Cinema",
    duration: "03:40",
    description:
      "Intimate heritage wedding film woven with ambient ceremony audio, golden-hour portraits, and gentle orchestral pacing.",
    videoUrl: "",
    thumbnailUrl: "/showcase/wedding-stills.jpg",
    featured: true,
    isSample: true,
  },
  {
    id: "sample-video-3",
    mediaType: "video",
    title: "Monolith Concrete & Light",
    category: "Cinematography",
    location: "Alibaug Coast",
    gearOrFormat: "24fps Anamorphic · Natural Light",
    duration: "02:05",
    description:
      "Architectural mood film tracing shifting coastal light across travertine walls, reflecting pools, and dusk interiors.",
    videoUrl: "",
    thumbnailUrl: "/showcase/architecture-hero.jpg",
    featured: true,
    isSample: true,
  },
  {
    id: "sample-video-4",
    mediaType: "video",
    title: "Obsidian Horology Campaign",
    category: "Promotional Reels",
    location: "Framora Tabletop Stage",
    gearOrFormat: "9:16 Vertical · Macro Probe Lens",
    duration: "00:45",
    description:
      "High-retention commercial reel engineered for luxury product launches with kinetic cuts and tactile sound design.",
    videoUrl: "",
    thumbnailUrl: "/showcase/product-editorial.jpg",
    featured: false,
    isSample: true,
  },
  {
    id: "sample-video-5",
    mediaType: "video",
    title: "Behind the Tungsten Frame",
    category: "Corporate & Business",
    location: "Mumbai Film Stage",
    gearOrFormat: "4K Cinema · Multi-Track Audio",
    duration: "02:30",
    description:
      "Founder story and studio brand documentary crafted for executive keynotes and flagship digital campaigns.",
    videoUrl: "",
    thumbnailUrl: "/showcase/cinema-frame.jpg",
    featured: false,
    isSample: true,
  },
  {
    id: "sample-video-6",
    mediaType: "video",
    title: "Kinetic Brand Titles",
    category: "Typography",
    location: "Framora Motion Suite",
    gearOrFormat: "4K 60fps · Custom Motion Graphics",
    duration: "00:35",
    description:
      "Rhythmic kinetic typography and editorial title sequence engineered for launch films and music intros.",
    videoUrl: "",
    thumbnailUrl: "/showcase/product-editorial.jpg",
    featured: false,
    isSample: true,
  },
  {
    id: "sample-video-7",
    mediaType: "video",
    title: "Creator Studio Documentary",
    category: "YouTube Long-form",
    location: "Ahmedabad Studio",
    gearOrFormat: "4K Dual-Cam · Studio Sound",
    duration: "14:20",
    description:
      "Long-form storytelling with crisp pacing, B-roll cutaways, and cinematic color grading for high watch-time.",
    videoUrl: "",
    thumbnailUrl: "/showcase/cinema-frame.jpg",
    featured: false,
    isSample: true,
  },
  {
    id: "sample-video-8",
    mediaType: "video",
    title: "Monolith Future Concept",
    category: "AI-Generated Video",
    location: "Framora AI Lab",
    gearOrFormat: "4K Hybrid VFX · Sound Design",
    duration: "00:50",
    description:
      "Surreal architectural and commercial visual worlds blending AI motion synthesis with live-action grading.",
    videoUrl: "",
    thumbnailUrl: "/showcase/architecture-hero.jpg",
    featured: false,
    isSample: true,
  },
  {
    id: "sample-video-9",
    mediaType: "video",
    title: "Iron & Pulse Athlete Reel",
    category: "Fitness & Sports",
    location: "Mumbai Performance Arena",
    gearOrFormat: "120fps Slow-Mo · Dynamic Gimbal",
    duration: "00:55",
    description:
      "High-energy training and athlete spotlight cut with percussive sound design and moody rim lighting.",
    videoUrl: "",
    thumbnailUrl: "/showcase/portrait-editorial.jpg",
    featured: false,
    isSample: true,
  },
];

export const STUDIO_PACKAGES = [
  {
    code: "01",
    name: "Editorial Stills",
    tag: "PHOTOGRAPHY",
    turnaround: "5–7 DAYS DELIVERY",
    summary: "Sculpted full-frame photography for portraits, automotive deliveries, brands, and intimate celebrations.",
    enquiryCategory: "Portraits & Editorial",
    highlights: [
      "Half-day or full-day on-location coverage",
      "Curated color-graded high-res gallery",
      "Archival retouching on hero frames",
      "Private online delivery & print-ready exports",
    ],
  },
  {
    code: "02",
    name: "4K Cinema & Reels",
    tag: "VIDEOGRAPHY",
    turnaround: "7–10 DAYS DELIVERY",
    summary: "Anamorphic motion storytelling, car delivery reveals, and high-retention vertical reels with bespoke sound.",
    enquiryCategory: "Cinematography",
    highlights: [
      "4K 10-bit cinema capture & stabilized rigs",
      "Custom sound design & licensed music score",
      "Main highlight film + 9:16 social cutdowns",
      "Film-emulation color grading & titles",
    ],
  },
  {
    code: "03",
    name: "Signature Dual Coverage",
    tag: "MOST REQUESTED",
    featured: true,
    turnaround: "PRIORITY STUDIO DELIVERY",
    summary: "Dedicated photography and cinematography crews working in unison for weddings, launches, and flagship events.",
    enquiryCategory: "Photography & Videography Package",
    highlights: [
      "Synchronized stills + 4K multi-cam cinema team",
      "48-hour sneak peek stills & teaser reel",
      "Full edited gallery, documentary & highlight film",
      "Pre-shoot creative direction & moodboarding",
    ],
  },
];

// TODO: Replace placeholder testimonials and package prices/turnarounds with real client reviews and pricing.
export const STUDIO_TESTIMONIALS = [
  {
    quote:
      "Framora turned our Udaipur celebration into frames that still feel alive every time we watch them. Nothing felt staged — pure cinema.",
    author: "Aarav & Meera",
    context: "Destination Pre-Wedding & Wedding · Udaipur",
  },
  {
    quote:
      "Their car delivery reel hit the exact tone our showroom wanted — razor-sharp lighting, rich sound design, and next-day social cutdowns.",
    author: "Rohan Mehta",
    context: "Luxury Automotive Delivery · Ahmedabad",
  },
  {
    quote:
      "From tabletop macro stills to our founder film, the visual consistency elevated our entire product launch across print and Instagram.",
    author: "Kavya Shah",
    context: "Brand & Product Campaign · Mumbai",
  },
];

export const STUDIO_FAQS = [
  {
    q: "How far in advance should we book a shoot?",
    a: "For weddings and multi-day functions, 2–4 months ahead is ideal. Commercial, portrait, and car delivery shoots can usually be scheduled within 5–10 days depending on availability.",
  },
  {
    q: "Do you travel outside Gujarat / India for shoots?",
    a: "Yes. Our core team is based in India and regularly travels across Udaipur, Mumbai, Goa, Delhi, and international destinations for weddings and brand campaigns.",
  },
  {
    q: "How long does editing and final delivery take?",
    a: "Sneak-peek stills and teaser reels are shared within 48 hours for signature packages. Full photo galleries deliver in 5–7 days and full 4K films in 7–14 days.",
  },
  {
    q: "Can we customize a photography + videography package?",
    a: "Absolutely. Share your event dates, location, and deliverables in the enquiry form below and we will tailor a custom crew and timeline for you.",
  },
];
