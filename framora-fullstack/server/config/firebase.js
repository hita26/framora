const admin = require("firebase-admin");
const path = require("path");

// On hosting platforms, paste the whole service-account JSON into FIREBASE_SERVICE_ACCOUNT.
// Locally, keep it in config/serviceAccountKey.json (never commit it).
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : require(path.join(__dirname, "serviceAccountKey.json"));

if (!admin.apps.length) {
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
}

module.exports = { admin, db: admin.firestore(), auth: admin.auth() };
