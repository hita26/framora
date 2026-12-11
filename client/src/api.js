import { auth } from "./firebase";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function api(path, options = {}, authenticated = false) {
  const headers = { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers };
  if (authenticated) {
    const user = auth.currentUser;
    if (!user) throw new Error("Please sign in again.");
    headers.Authorization = `Bearer ${await user.getIdToken()}`;
  }
  const response = await fetch(`${API}/api${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

export async function uploadToCloudinary(file) {
  const resourceType = file.type.startsWith("image/") ? "image" : "video";
  const signature = await api("/uploads/signature", {
    method: "POST", body: JSON.stringify({ resourceType })
  }, true);
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signature.apiKey);
  form.append("timestamp", signature.timestamp);
  form.append("folder", signature.folder);
  form.append("signature", signature.signature);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/${resourceType}/upload`, {
    method: "POST", body: form
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || "Upload failed");
  return result.secure_url;
}
