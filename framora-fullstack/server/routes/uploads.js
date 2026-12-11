const express = require("express");
const verifyAdmin = require("../middleware/auth");
const cloudinary = require("../config/cloudinary");

const router = express.Router();

router.post("/signature", verifyAdmin, async (req, res) => {
  try {
    const { resourceType = "video" } = req.body;
    if (!["video", "image"].includes(resourceType)) {
      return res.status(400).json({ message: "Unsupported upload type" });
    }
    const timestamp = Math.round(Date.now() / 1000);
    const folder = "framora";
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder }, process.env.CLOUDINARY_API_SECRET
    );
    res.json({
      timestamp, folder, signature,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
    });
  } catch {
    res.status(500).json({ message: "Could not create upload signature" });
  }
});

module.exports = router;
