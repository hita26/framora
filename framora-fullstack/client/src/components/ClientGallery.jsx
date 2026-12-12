import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, Check, Heart, Lock, MapPin, MessageCircle, Sparkles, X } from "lucide-react";
import { api } from "../api";
import { firebaseConfigured } from "../firebaseConfig";
import { localStore } from "../data/localStore";
import { optimizeImageUrl } from "../data/cloudinaryUrl";
import { pad } from "../data/catalog";
import { Header } from "./BrandHeader";

export function ClientGallery() {
  const { slug } = useParams();
  const [gallery, setGallery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [passcode, setPasscode] = useState("");
  const [unlocked, setUnlocked] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState("");
  const [activePhoto, setActivePhoto] = useState(null);
  const [studioWhatsapp, setStudioWhatsapp] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    if (!firebaseConfigured) {
      const found = localStore.getGalleryBySlug(slug);
      setStudioWhatsapp(localStore.getSettings().whatsappNumber || "");
      if (!found) {
        setError("This client gallery link could not be found.");
      } else {
        setGallery(found);
        setUnlocked(!found.passcode);
      }
      setLoading(false);
      return;
    }

    Promise.all([
      api(`/galleries/slug/${encodeURIComponent(slug || "")}`),
      api("/settings").catch(() => ({})),
    ])
      .then(([data, s]) => {
        setGallery(data);
        setStudioWhatsapp(s?.whatsappNumber || "");
        setUnlocked(!data.hasPasscode);
      })
      .catch((err) => setError(err.message || "Unable to load client gallery."))
      .finally(() => setLoading(false));
  }, [slug]);

  const photos = gallery?.photos || [];
  const favCount = useMemo(() => photos.filter((p) => p.favorite).length, [photos]);
  const visiblePhotos = useMemo(
    () => (filter === "favorites" ? photos.filter((p) => p.favorite) : photos),
    [photos, filter]
  );

  function toggleFavorite(photoId) {
    setSavedToast("");
    setGallery((prev) =>
      prev
        ? {
            ...prev,
            photos: prev.photos.map((p) => (p.id === photoId ? { ...p, favorite: !p.favorite } : p)),
          }
        : prev
    );
  }

  async function saveFavorites() {
    if (!gallery) return;
    setSaving(true);
    setSavedToast("");
    const favoriteIds = gallery.photos.filter((p) => p.favorite).map((p) => p.id);
    try {
      if (!firebaseConfigured) {
        localStore.updateGalleryFavorites(gallery.slug, favoriteIds);
      } else {
        await api(`/galleries/slug/${encodeURIComponent(gallery.slug)}/favorites`, {
          method: "PUT",
          body: JSON.stringify({ favoriteIds, passcode }),
        });
      }
      setSavedToast(`${favoriteIds.length} favorite frame${favoriteIds.length === 1 ? "" : "s"} saved.`);
    } catch (err) {
      setSavedToast(err.message || "Could not save favorites.");
    } finally {
      setSaving(false);
    }
  }

  async function unlockGallery(e) {
    e.preventDefault();
    setSavedToast("");
    if (!firebaseConfigured) {
      if (gallery?.passcode && passcode !== gallery.passcode) {
        setSavedToast("Incorrect passcode.");
        return;
      }
      setUnlocked(true);
      return;
    }

    try {
      setSaving(true);
      const res = await api(`/galleries/slug/${encodeURIComponent(gallery.slug)}/unlock`, {
        method: "POST",
        body: JSON.stringify({ passcode }),
      });
      setGallery((prev) => (prev ? { ...prev, photos: res.photos || [] } : prev));
      setUnlocked(true);
    } catch (err) {
      setSavedToast(err.message || "Incorrect passcode.");
    } finally {
      setSaving(false);
    }
  }

  const whatsappSummary = useMemo(() => {
    if (!gallery) return "#";
    const favTitles = gallery.photos
      .filter((p) => p.favorite)
      .map((p) => p.title)
      .slice(0, 25)
      .join(", ");
    const msg = encodeURIComponent(
      `Hi Framora! We finalized ${favCount} favorite frames for "${gallery.title}" (${gallery.clientName}): ${favTitles || "None selected yet"}.`
    );
    const digits = String(studioWhatsapp || "").replace(/\D/g, "");
    const phone = digits.length === 10 ? `91${digits}` : digits;
    return phone ? `https://wa.me/${phone}?text=${msg}` : `https://wa.me/?text=${msg}`;
  }, [gallery, favCount, studioWhatsapp]);

  return (
    <>
      <Header />
      <main className="client-gallery-page section-wrap">
        {loading ? (
          <div className="loading-screen">FRAMORA / LOADING GALLERY</div>
        ) : error ? (
          <div className="not-found-card" style={{ margin: "40px auto" }}>
            <span className="eyebrow">
              <i /> CLIENT PROOFING
            </span>
            <h1>
              GALLERY NOT <em>FOUND.</em>
            </h1>
            <p>{error}</p>
            <Link to="/" className="round-link primary">
              BACK TO PORTFOLIO <ArrowUpRight size={15} />
            </Link>
          </div>
        ) : !unlocked ? (
          <form className="login-card" style={{ margin: "40px auto" }} onSubmit={unlockGallery}>
            <span className="eyebrow">
              <Lock size={12} /> PRIVATE CLIENT GALLERY
            </span>
            <h1>
              {gallery.clientName}
              <br />
              <em>PROOFING.</em>
            </h1>
            <label>
              Enter gallery passcode
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                required
                placeholder="Enter passcode"
              />
            </label>
            {savedToast && <p className="error-text">{savedToast}</p>}
            <button className="gold-button">
              UNLOCK GALLERY <ArrowUpRight size={15} />
            </button>
          </form>
        ) : (
          <>
            <div className="gallery-hero-head">
              <div>
                <span className="eyebrow">
                  <i /> CLIENT PROOFING · {gallery.clientName}
                </span>
                <h1>{gallery.title}</h1>
                <div className="gallery-meta-row">
                  {gallery.location && (
                    <span>
                      <MapPin size={13} /> {gallery.location}
                    </span>
                  )}
                  {gallery.shootDate && <span>SHOOT DATE: {gallery.shootDate}</span>}
                  <span>{pad(photos.length)} FRAMES</span>
                </div>
              </div>

              <div className="gallery-actions-bar">
                <button type="button" className="round-link primary" disabled={saving} onClick={saveFavorites}>
                  <Check size={15} /> {saving ? "SAVING…" : `SAVE SELECTION (${favCount})`}
                </button>
                <a href={whatsappSummary} target="_blank" rel="noreferrer" className="round-link">
                  <MessageCircle size={15} /> SEND TO STUDIO
                </a>
              </div>
            </div>

            {savedToast && (
              <div className="notice">
                <span>
                  <Sparkles size={14} /> {savedToast}
                </span>
                <button type="button" onClick={() => setSavedToast("")}>
                  <X size={15} />
                </button>
              </div>
            )}

            <div className="photo-filters" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={filter === "all"}
                className={`filter-pill${filter === "all" ? " active" : ""}`}
                onClick={() => setFilter("all")}
              >
                ALL FRAMES <span>{pad(photos.length)}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === "favorites"}
                className={`filter-pill${filter === "favorites" ? " active" : ""}`}
                onClick={() => setFilter("favorites")}
              >
                SHORTLISTED <span>{pad(favCount)}</span>
              </button>
            </div>

            <div className="client-proofing-grid">
              {visiblePhotos.map((p) => (
                <article className={`proofing-card${p.favorite ? " favored" : ""}`} key={p.id}>
                  <button type="button" className="proofing-img-btn" onClick={() => setActivePhoto(p)}>
                    <img src={optimizeImageUrl(p.url, 1100)} alt={p.title} loading="lazy" />
                  </button>
                  <div className="proofing-footer">
                    <span>{p.title}</span>
                    <button
                      type="button"
                      className={`fav-btn${p.favorite ? " active" : ""}`}
                      aria-label={p.favorite ? "Remove from favorites" : "Add to favorites"}
                      onClick={() => toggleFavorite(p.id)}
                    >
                      <Heart size={15} fill={p.favorite ? "currentColor" : "none"} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>

      {activePhoto && (
        <div className="modal-backdrop" onClick={() => setActivePhoto(null)}>
          <div className="project-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <button className="icon-button modal-close" aria-label="Close" onClick={() => setActivePhoto(null)}>
              <X size={18} />
            </button>
            <img
              src={optimizeImageUrl(activePhoto.url, 1600)}
              alt={activePhoto.title}
              style={{ width: "100%", maxHeight: "76svh", objectFit: "contain", background: "#050505", display: "block" }}
            />
            <div className="modal-copy" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
              <div>
                <span className="eyebrow">PROOFING FRAME</span>
                <h2>{activePhoto.title}</h2>
              </div>
              <button
                type="button"
                className={`round-link${activePhoto.favorite ? " primary" : ""}`}
                onClick={() => {
                  toggleFavorite(activePhoto.id);
                  setActivePhoto((prev) => (prev ? { ...prev, favorite: !prev.favorite } : prev));
                }}
              >
                <Heart size={15} fill={activePhoto.favorite ? "currentColor" : "none"} />
                {activePhoto.favorite ? "SHORTLISTED" : "SHORTLIST"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
