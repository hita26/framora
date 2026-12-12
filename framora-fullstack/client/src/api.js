const API = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function api(path, options = {}, authenticated = false) {
  const headers = { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers };
  if (authenticated) {
    const { auth } = await import("./firebase");
    const user = auth?.currentUser;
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
  const endpoint = `https://api.cloudinary.com/v1_1/${signature.cloudName}/${resourceType}/upload`;
  const chunkSize = 20 * 1024 * 1024;
  const uploadId = globalThis.crypto?.randomUUID?.() || `framora-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  let result = null;

  // Cloudinary requires chunked uploads for files larger than 100 MB.
  for (let start = 0; start < file.size; start += chunkSize) {
    const end = Math.min(start + chunkSize, file.size) - 1;
    const form = new FormData();
    form.append("file", file.slice(start, end + 1), file.name);
    form.append("api_key", signature.apiKey);
    form.append("timestamp", signature.timestamp);
    form.append("folder", signature.folder);
    form.append("signature", signature.signature);

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "X-Unique-Upload-Id": uploadId,
        "Content-Range": `bytes ${start}-${end}/${file.size}`
      },
      body: form
    });
    result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error?.message || `Upload failed (HTTP ${response.status})`);
  }

  if (!result?.secure_url) throw new Error("Cloudinary did not return a completed video URL.");
  return result.secure_url;
}
