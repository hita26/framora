import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { firebaseConfig, firebaseConfigured } from "./firebaseConfig";

export { firebaseConfigured };

let authInstance = null;
if (firebaseConfigured) {
  const app = initializeApp(firebaseConfig);
  authInstance = getAuth(app);
}

export const auth = authInstance;
