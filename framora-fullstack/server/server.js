require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();
app.set("trust proxy", 1); // needed behind Render/Railway proxies so rate limits see real IPs
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map((origin) => origin.trim()).filter(Boolean)
  : [];

app.use(cors({ origin: allowedOrigins, methods: ["GET", "POST", "PUT", "DELETE"], allowedHeaders: ["Content-Type", "Authorization"] }));
app.use(express.json({ limit: "1mb" }));
app.use("/api", rateLimit({ windowMs: 60 * 1000, limit: 120 }));

app.get("/api/health", (_req, res) => res.json({ status: "Framora API is running" }));
app.use("/api/projects", require("./routes/projects"));
app.use("/api/uploads", require("./routes/uploads"));
app.use("/api/settings", require("./routes/settings"));
app.use("/api/enquiries", require("./routes/enquiries"));
app.use("/api/galleries", require("./routes/galleries"));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error" });
});

const port = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(port, () => console.log(`Framora API running on port ${port}`));
}

module.exports = app;
