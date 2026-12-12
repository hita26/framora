/**
 * Optimizes Cloudinary image URLs with automatic format, quality, and width.
 * Leaves non-Cloudinary, local, or data URLs untouched.
 */
export function optimizeImageUrl(url, width = 1400) {
  if (!url || typeof url !== "string") return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/image/upload/")) {
    return url;
  }
  const marker = "/image/upload/";
  const idx = url.indexOf(marker);
  const after = url.slice(idx + marker.length);
  if (/^(f_|q_|w_|c_)/.test(after)) return url;
  return `${url.slice(0, idx + marker.length)}f_auto,q_auto,w_${width}/${after}`;
}

/**
 * Generates a lightweight muted 4-second preview URL for Cloudinary videos.
 * Falls back to the original URL for direct MP4 links.
 */
export function getHoverVideoPreviewUrl(videoUrl) {
  if (!videoUrl || typeof videoUrl !== "string") return "";
  if (!videoUrl.includes("res.cloudinary.com") || !videoUrl.includes("/video/upload/")) {
    return videoUrl;
  }
  const marker = "/video/upload/";
  const idx = urlIndex(videoUrl, marker);
  if (idx === -1) return videoUrl;
  const after = videoUrl.slice(idx + marker.length);
  if (/^(so_|du_|q_|w_)/.test(after)) return videoUrl;
  return `${videoUrl.slice(0, idx + marker.length)}so_0,du_4,q_auto,w_720,ac_none/${after}`;
}

function urlIndex(str, marker) {
  return str.indexOf(marker);
}
