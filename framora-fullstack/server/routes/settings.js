const express = require("express");
const { db } = require("../config/firebase");
const verifyAdmin = require("../middleware/auth");

const router = express.Router();
const settingsRef = db.collection("settings").doc("site");

router.get("/", async (_req, res) => {
  try {
    const doc = await settingsRef.get();
    res.json(doc.exists ? doc.data() : {});
  } catch {
    res.status(500).json({ message: "Unable to load site settings" });
  }
});

router.put("/", verifyAdmin, async (req, res) => {
  try {
    const allowed = [
      "heroVideoUrl", "heroPosterUrl", "heroSlides", "showreelUrl", "logoUrl",
      "contactEmail", "instagramUrl", "whatsappNumber",
      "studioTagline", "categoryThumbnails", "siteContent",
    ];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    await settingsRef.set({ ...updates, updatedAt: new Date() }, { merge: true });
    res.json({ message: "Settings saved" });
  } catch {
    res.status(500).json({ message: "Unable to save settings" });
  }
});

module.exports = router;
