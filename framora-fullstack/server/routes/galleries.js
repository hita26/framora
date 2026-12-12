const express = require("express");
const { db } = require("../config/firebase");
const verifyAdmin = require("../middleware/auth");

const router = express.Router();
const galleries = db.collection("galleries");

function sanitizeSlug(raw) {
  return String(raw || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function sanitizePhotos(input) {
  if (!Array.isArray(input)) return [];
  return input
    .map((item, idx) => ({
      id: String(item?.id || `frame-${idx + 1}`),
      title: String(item?.title || `Frame ${String(idx + 1).padStart(2, "0")}`).trim().slice(0, 80),
      url: String(item?.url || "").trim(),
      favorite: Boolean(item?.favorite),
    }))
    .filter((item) => item.url)
    .slice(0, 80);
}

// Public: fetch a single client proofing gallery by slug
router.get("/slug/:slug", async (req, res) => {
  try {
    const slug = sanitizeSlug(req.params.slug);
    if (!slug) return res.status(400).json({ message: "Invalid gallery link" });
    const snapshot = await galleries.where("slug", "==", slug).limit(1).get();
    if (snapshot.empty) return res.status(404).json({ message: "Gallery not found" });
    const doc = snapshot.docs[0];
    const data = doc.data();
    const hasPasscode = Boolean(data.passcode);
    res.json({
      id: doc.id,
      title: data.title,
      clientName: data.clientName,
      slug: data.slug,
      shootDate: data.shootDate || "",
      location: data.location || "",
      photos: hasPasscode ? [] : Array.isArray(data.photos) ? data.photos : [],
      hasPasscode,
    });
  } catch {
    res.status(500).json({ message: "Unable to load client gallery" });
  }
});

// Public: verify passcode for a protected gallery and return its photos
router.post("/slug/:slug/unlock", async (req, res) => {
  try {
    const slug = sanitizeSlug(req.params.slug);
    const snapshot = await galleries.where("slug", "==", slug).limit(1).get();
    if (snapshot.empty) return res.status(404).json({ message: "Gallery not found" });
    const data = snapshot.docs[0].data();
    if (data.passcode && String(req.body.passcode || "") !== String(data.passcode)) {
      return res.status(403).json({ message: "Incorrect passcode" });
    }
    res.json({ photos: Array.isArray(data.photos) ? data.photos : [] });
  } catch {
    res.status(500).json({ message: "Unable to unlock gallery" });
  }
});

// Public: client saves favorite frame IDs (with optional passcode check)
router.put("/slug/:slug/favorites", async (req, res) => {
  try {
    const slug = sanitizeSlug(req.params.slug);
    const snapshot = await galleries.where("slug", "==", slug).limit(1).get();
    if (snapshot.empty) return res.status(404).json({ message: "Gallery not found" });
    const doc = snapshot.docs[0];
    const data = doc.data();
    if (data.passcode && String(req.body.passcode || "") !== String(data.passcode)) {
      return res.status(403).json({ message: "Invalid gallery passcode" });
    }
    const favoriteIds = new Set(Array.isArray(req.body.favoriteIds) ? req.body.favoriteIds.map(String) : []);
    const updatedPhotos = (data.photos || []).map((p) => ({
      ...p,
      favorite: favoriteIds.has(String(p.id)),
    }));
    await doc.ref.update({ photos: updatedPhotos, updatedAt: new Date() });
    res.json({ message: "Favorites saved", photos: updatedPhotos });
  } catch {
    res.status(500).json({ message: "Unable to save favorites" });
  }
});

// Admin: list all client galleries
router.get("/admin/all", verifyAdmin, async (_req, res) => {
  try {
    const snapshot = await galleries.get();
    const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    data.sort((a, b) => (b.createdAt?._seconds || 0) - (a.createdAt?._seconds || 0));
    res.json(data);
  } catch {
    res.status(500).json({ message: "Unable to load galleries" });
  }
});

// Admin: create a client gallery
router.post("/", verifyAdmin, async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const clientName = String(req.body.clientName || "").trim();
    const slug = sanitizeSlug(req.body.slug || `${clientName}-${title}`);
    const photos = sanitizePhotos(req.body.photos);
    if (!title || !clientName || !slug || !photos.length) {
      return res.status(400).json({ message: "Title, client name, slug, and at least one photo are required" });
    }
    const existing = await galleries.where("slug", "==", slug).limit(1).get();
    if (!existing.empty) {
      return res.status(409).json({ message: "A gallery with this URL slug already exists" });
    }
    const now = new Date();
    const gallery = {
      title,
      clientName,
      slug,
      shootDate: String(req.body.shootDate || "").trim().slice(0, 40),
      location: String(req.body.location || "").trim().slice(0, 80),
      passcode: String(req.body.passcode || "").trim().slice(0, 20),
      photos,
      createdAt: now,
      updatedAt: now,
    };
    const ref = await galleries.add(gallery);
    res.status(201).json({ id: ref.id, ...gallery });
  } catch {
    res.status(500).json({ message: "Unable to create gallery" });
  }
});

// Admin: delete a client gallery
router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const ref = galleries.doc(req.params.id);
    if (!(await ref.get()).exists) return res.status(404).json({ message: "Gallery not found" });
    await ref.delete();
    res.json({ message: "Gallery deleted" });
  } catch {
    res.status(500).json({ message: "Unable to delete gallery" });
  }
});

module.exports = router;
