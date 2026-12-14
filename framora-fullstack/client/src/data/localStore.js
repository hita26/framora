import { CURATED_PHOTOS, CURATED_VIDEOS, DEFAULT_CATEGORY_COVERS } from "./catalog";
import { DEFAULT_HERO_SLIDES } from "./siteContent";

const KEYS = {
  projects: "framora_preview_projects_v1",
  settings: "framora_preview_settings_v1",
  enquiries: "framora_preview_enquiries_v1",
  galleries: "framora_preview_galleries_v1",
  session: "framora_preview_admin_session",
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    if (err?.name === "QuotaExceededError") {
      throw new Error(
        "Local browser preview storage (~5MB) is full. Remove older preview items or connect Cloudinary for unlimited uploads."
      );
    }
  }
}

const DEFAULT_SETTINGS = {
  heroVideoUrl: "",
  heroPosterUrl: "/showcase/architecture-hero.jpg",
  heroSlides: DEFAULT_HERO_SLIDES.map((s) => ({ ...s })),
  showreelUrl: "",
  contactEmail: "hello@framora.in",
  whatsappNumber: "",
  instagramUrl: "https://www.instagram.com/framora_production",
  categoryThumbnails: { ...DEFAULT_CATEGORY_COVERS },
};

const SEED_PROJECTS = [...CURATED_PHOTOS, ...CURATED_VIDEOS].map((p) => ({
  ...p,
  published: true,
  isSample: false,
}));

const SEED_GALLERIES = [
  {
    id: "gal-demo-1",
    title: "Royal Courtyard Pre-Wedding",
    clientName: "Aarav & Meera",
    slug: "aarav-meera-udaipur",
    shootDate: "2026-11-18",
    location: "Udaipur, Rajasthan",
    passcode: "",
    photos: [
      { id: "f1", title: "Courtyard Twilight 01", url: "/showcase/wedding-stills.jpg", favorite: true },
      { id: "f2", title: "Portrait Chiaroscuro 02", url: "/showcase/portrait-editorial.jpg", favorite: false },
      { id: "f3", title: "Villa Reflection 03", url: "/showcase/architecture-hero.jpg", favorite: true },
      { id: "f4", title: "Details & Horology 04", url: "/showcase/product-editorial.jpg", favorite: false },
    ],
    createdAt: new Date().toISOString(),
  },
];

export const localStore = {
  isSignedIn() {
    return sessionStorage.getItem(KEYS.session) === "1";
  },
  signIn() {
    sessionStorage.setItem(KEYS.session, "1");
  },
  signOut() {
    sessionStorage.removeItem(KEYS.session);
  },

  getAllProjects() {
    const stored = readJson(KEYS.projects, null);
    if (!stored) {
      writeJson(KEYS.projects, SEED_PROJECTS);
      return SEED_PROJECTS;
    }
    return stored;
  },
  getPublishedProjects() {
    return this.getAllProjects().filter((p) => p.published);
  },
  saveProject(payload, editingId = null) {
    const list = this.getAllProjects();
    const now = new Date().toISOString();
    if (editingId) {
      const updated = list.map((p) =>
        p.id === editingId ? { ...p, ...payload, updatedAt: now } : p
      );
      writeJson(KEYS.projects, updated);
      return updated;
    }
    const created = {
      ...payload,
      id: `local-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    const next = [created, ...list];
    writeJson(KEYS.projects, next);
    return next;
  },
  deleteProject(id) {
    const next = this.getAllProjects().filter((p) => p.id !== id);
    writeJson(KEYS.projects, next);
    return next;
  },

  getSettings() {
    const stored = readJson(KEYS.settings, null);
    if (!stored) {
      writeJson(KEYS.settings, DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    return { ...DEFAULT_SETTINGS, ...stored };
  },
  saveSettings(nextSettings) {
    const merged = { ...this.getSettings(), ...nextSettings };
    writeJson(KEYS.settings, merged);
    return merged;
  },

  getEnquiries() {
    return readJson(KEYS.enquiries, []);
  },
  addEnquiry({ name, category, phone, email = "", shootDate = "", city = "", budget = "", message = "" }) {
    const list = this.getEnquiries();
    const entry = {
      id: `enq-${Date.now()}`,
      name: name.trim(),
      category,
      phone: phone.trim(),
      email: String(email || "").trim(),
      shootDate: String(shootDate || "").trim(),
      city: String(city || "").trim(),
      budget: String(budget || "").trim(),
      message: String(message || "").trim(),
      called: false,
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...list];
    writeJson(KEYS.enquiries, next);
    return entry;
  },
  updateEnquiry(id, updates) {
    const next = this.getEnquiries().map((q) => (q.id === id ? { ...q, ...updates } : q));
    writeJson(KEYS.enquiries, next);
    return next;
  },
  deleteEnquiry(id) {
    const next = this.getEnquiries().filter((q) => q.id !== id);
    writeJson(KEYS.enquiries, next);
    return next;
  },
  getGalleries() {
    const stored = readJson(KEYS.galleries, null);
    if (!stored) {
      writeJson(KEYS.galleries, SEED_GALLERIES);
      return SEED_GALLERIES;
    }
    return stored;
  },
  getGalleryBySlug(slug) {
    const clean = String(slug || "").toLowerCase().trim();
    return this.getGalleries().find((g) => g.slug === clean) || null;
  },
  saveGallery(gallery) {
    const list = this.getGalleries();
    const slug = String(gallery.slug || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const created = {
      ...gallery,
      id: `gal-${Date.now()}`,
      slug,
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...list.filter((g) => g.slug !== slug)];
    writeJson(KEYS.galleries, next);
    return created;
  },
  updateGalleryFavorites(slug, favoriteIds) {
    const favSet = new Set((favoriteIds || []).map(String));
    const next = this.getGalleries().map((g) =>
      g.slug === slug
        ? { ...g, photos: (g.photos || []).map((p) => ({ ...p, favorite: favSet.has(String(p.id)) })) }
        : g
    );
    writeJson(KEYS.galleries, next);
    return next.find((g) => g.slug === slug) || null;
  },
  deleteGallery(id) {
    const next = this.getGalleries().filter((g) => g.id !== id);
    writeJson(KEYS.galleries, next);
    return next;
  },
  resetDemo() {
    writeJson(KEYS.projects, SEED_PROJECTS);
    writeJson(KEYS.settings, DEFAULT_SETTINGS);
    writeJson(KEYS.galleries, SEED_GALLERIES);
    return {
      projects: SEED_PROJECTS,
      settings: DEFAULT_SETTINGS,
    };
  },
};

export function fileToLocalPreviewUrl(file) {
  return new Promise((resolve, reject) => {
    if (file.type.startsWith("image/") && file.size <= 3 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read image file"));
      reader.readAsDataURL(file);
      return;
    }
    resolve(URL.createObjectURL(file));
  });
}
