const express = require("express");
const { db } = require("../config/firebase");
const verifyAdmin = require("../middleware/auth");

const router = express.Router();
const projects = db.collection("projects");
const videoCategories = [
  "Car Delivery", "Pre-Wedding & All Functions", "Cinematography",
  "Typography", "YouTube Long-form", "AI-Generated Video",
  "Promotional Reels", "Fitness & Sports", "Corporate & Business",
];
const photoCategories = [
  "Wedding & Pre-Wedding Stills", "Portraits & Editorial",
  "Automotive & Luxury Stills", "Events & Celebrations",
  "Brand & Product Stills", "Architecture & Travel",
];
const allowedCategories = [...videoCategories, ...photoCategories];
const allowedMediaTypes = ["video", "photo"];
const allowedAspects = ["landscape", "portrait", "square", "cinematic"];

function sanitizeGallery(input) {
  if (!Array.isArray(input)) return [];
  return input.map(u => String(u || "").trim()).filter(Boolean).slice(0, 20);
}

router.get("/", async (req, res) => {
  try {
    const snapshot = await projects.where("published", "==", true).get();
    const data = snapshot.docs.map(doc => {
      const d = doc.data();
      return { mediaType: "video", ...d, id: doc.id };
    });
    data.sort((a, b) => (b.createdAt?._seconds || 0) - (a.createdAt?._seconds || 0));
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Unable to load projects" });
  }
});

router.get("/admin/all", verifyAdmin, async (req, res) => {
  try {
    const snapshot = await projects.get();
    const data = snapshot.docs.map(doc => {
      const d = doc.data();
      return { mediaType: "video", ...d, id: doc.id };
    });
    data.sort((a, b) => (b.createdAt?._seconds || 0) - (a.createdAt?._seconds || 0));
    res.json(data);
  } catch {
    res.status(500).json({ message: "Unable to load admin projects" });
  }
});

router.post("/", verifyAdmin, async (req, res) => {
  try {
    const {
      title, description = "", category, mediaType = "video",
      videoUrl = "", imageUrl = "", thumbnailUrl = "", galleryUrls = [],
      aspectRatio = "landscape", location = "", gearOrFormat = "",
      featured = false, published = false,
    } = req.body;

    if (!allowedMediaTypes.includes(mediaType)) {
      return res.status(400).json({ message: "Invalid media type" });
    }
    if (!title?.trim() || !allowedCategories.includes(category)) {
      return res.status(400).json({ message: "A title and valid category are required" });
    }

    const cleanVideo = String(videoUrl).trim();
    const cleanImage = String(imageUrl || thumbnailUrl).trim();
    const cleanThumb = String(thumbnailUrl || imageUrl).trim();
    if (mediaType === "video" && !cleanVideo) {
      return res.status(400).json({ message: "A video URL is required for videography projects" });
    }
    if (mediaType === "photo" && !cleanImage) {
      return res.status(400).json({ message: "A photo URL is required for photography projects" });
    }

    const now = new Date();
    const project = {
      title: title.trim(),
      description: String(description).trim(),
      mediaType,
      category,
      videoUrl: cleanVideo,
      imageUrl: cleanImage,
      thumbnailUrl: cleanThumb,
      galleryUrls: sanitizeGallery(galleryUrls),
      aspectRatio: allowedAspects.includes(aspectRatio) ? aspectRatio : "landscape",
      location: String(location).trim().slice(0, 80),
      gearOrFormat: String(gearOrFormat).trim().slice(0, 80),
      featured: featured === true,
      published: published === true,
      createdAt: now,
      updatedAt: now,
    };
    const ref = await projects.add(project);
    res.status(201).json({ id: ref.id, ...project });
  } catch {
    res.status(500).json({ message: "Unable to create project" });
  }
});

router.put("/:id", verifyAdmin, async (req, res) => {
  try {
    const ref = projects.doc(req.params.id);
    const existing = await ref.get();
    if (!existing.exists) return res.status(404).json({ message: "Project not found" });

    const allowed = [
      "title", "description", "mediaType", "category",
      "videoUrl", "imageUrl", "thumbnailUrl", "galleryUrls",
      "aspectRatio", "location", "gearOrFormat", "featured", "published",
    ];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (updates.mediaType && !allowedMediaTypes.includes(updates.mediaType)) {
      return res.status(400).json({ message: "Invalid media type" });
    }
    if (updates.category && !allowedCategories.includes(updates.category)) {
      return res.status(400).json({ message: "Invalid category" });
    }
    if (updates.aspectRatio && !allowedAspects.includes(updates.aspectRatio)) {
      return res.status(400).json({ message: "Invalid aspect ratio" });
    }
    if (updates.galleryUrls !== undefined) {
      updates.galleryUrls = sanitizeGallery(updates.galleryUrls);
    }
    if (updates.published !== undefined && typeof updates.published !== "boolean") {
      return res.status(400).json({ message: "Published must be true or false" });
    }
    if (updates.featured !== undefined && typeof updates.featured !== "boolean") {
      return res.status(400).json({ message: "Featured must be true or false" });
    }
    updates.updatedAt = new Date();
    await ref.update(updates);
    res.json({ message: "Project updated successfully" });
  } catch {
    res.status(500).json({ message: "Unable to update project" });
  }
});

router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const ref = projects.doc(req.params.id);
    const existing = await ref.get();
    if (!existing.exists) return res.status(404).json({ message: "Project not found" });
    await ref.delete();
    res.json({ message: "Project deleted from portfolio" });
  } catch {
    res.status(500).json({ message: "Unable to delete project" });
  }
});

module.exports = router;
