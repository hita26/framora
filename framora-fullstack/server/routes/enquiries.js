const express = require("express");
const rateLimit = require("express-rate-limit");
const { db } = require("../config/firebase");
const verifyAdmin = require("../middleware/auth");

const router = express.Router();
const enquiries = db.collection("enquiries");
const allowedCategories = [
  "Car Delivery", "Pre-Wedding & All Functions", "Cinematography",
  "Typography", "YouTube Long-form", "AI-Generated Video",
  "Promotional Reels", "Fitness & Sports", "Corporate & Business",
  "Wedding & Pre-Wedding Stills", "Portraits & Editorial",
  "Automotive & Luxury Stills", "Events & Celebrations",
  "Brand & Product Stills", "Architecture & Travel",
  "Photography & Videography Package",
];

// Public: a visitor sends name, category and contact number.
const submitLimit = rateLimit({
  windowMs: 60 * 60 * 1000, limit: 8,
  message: { message: "Too many enquiries. Please try again later." },
});

router.post("/", submitLimit, async (req, res) => {
  try {
    const { name, category, phone, email = "", shootDate = "", city = "", budget = "", message = "", website } = req.body;
    if (website) return res.status(201).json({ message: "Received" }); // honeypot for bots
    const cleanName = String(name || "").trim();
    const cleanPhone = String(phone || "").trim();
    const cleanEmail = String(email || "").trim().slice(0, 120);
    const cleanDate = String(shootDate || "").trim().slice(0, 40);
    const cleanCity = String(city || "").trim().slice(0, 80);
    const cleanBudget = String(budget || "").trim().slice(0, 60);
    const cleanMessage = String(message || "").trim().slice(0, 500);
    const digits = cleanPhone.replace(/\D/g, "");
    if (!cleanName || cleanName.length > 80) return res.status(400).json({ message: "Please enter your name." });
    if (!allowedCategories.includes(category)) return res.status(400).json({ message: "Please select a category." });
    if (digits.length < 10 || digits.length > 15 || cleanPhone.length > 25) {
      return res.status(400).json({ message: "Please enter a valid contact number." });
    }
    await enquiries.add({
      name: cleanName,
      category,
      phone: cleanPhone,
      email: cleanEmail,
      shootDate: cleanDate,
      city: cleanCity,
      budget: cleanBudget,
      message: cleanMessage,
      called: false,
      createdAt: new Date(),
    });
    res.status(201).json({ message: "Enquiry received" });
  } catch {
    res.status(500).json({ message: "Unable to send enquiry" });
  }
});

router.get("/admin/all", verifyAdmin, async (_req, res) => {
  try {
    const snapshot = await enquiries.get();
    const data = snapshot.docs.map(doc => {
      const d = doc.data();
      return { id: doc.id, ...d, createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : null };
    });
    data.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    res.json(data);
  } catch {
    res.status(500).json({ message: "Unable to load enquiries" });
  }
});

router.put("/:id", verifyAdmin, async (req, res) => {
  try {
    if (typeof req.body.called !== "boolean") return res.status(400).json({ message: "called must be true or false" });
    const ref = enquiries.doc(req.params.id);
    if (!(await ref.get()).exists) return res.status(404).json({ message: "Enquiry not found" });
    await ref.update({ called: req.body.called, updatedAt: new Date() });
    res.json({ message: "Enquiry updated" });
  } catch {
    res.status(500).json({ message: "Unable to update enquiry" });
  }
});

router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const ref = enquiries.doc(req.params.id);
    if (!(await ref.get()).exists) return res.status(404).json({ message: "Enquiry not found" });
    await ref.delete();
    res.json({ message: "Enquiry deleted" });
  } catch {
    res.status(500).json({ message: "Unable to delete enquiry" });
  }
});

module.exports = router;
