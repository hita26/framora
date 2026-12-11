const { auth } = require("../config/firebase");

async function verifyAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Login required" });
    }

    const decoded = await auth.verifyIdToken(header.slice(7));
    if (!process.env.ADMIN_UID || decoded.uid !== process.env.ADMIN_UID) {
      return res.status(403).json({ message: "Access denied" });
    }

    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session" });
  }
}

module.exports = verifyAdmin;
