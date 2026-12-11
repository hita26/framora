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
    label: "POST-PRODUCTION",
    title: "Color Grading & Finishing",
    detail: "Film-emulation color science, kinetic typography, and archival retouching crafted frame by frame.",
  },
];

// Curated studio preview items shown when no live projects exist in the database yet.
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
  "Promotional Reels": "/showcase/product-editorial.jpg",
  "Corporate & Business": "/showcase/architecture-hero.jpg",
};
