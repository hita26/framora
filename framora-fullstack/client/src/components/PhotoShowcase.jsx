import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Camera, ChevronLeft, ChevronRight, MapPin, Maximize2, Sparkles, X } from "lucide-react";
import { CURATED_PHOTOS, PHOTO_CATEGORIES, pad } from "../data/catalog";
import { optimizeImageUrl } from "../data/cloudinaryUrl";

function PhotoLightbox({ items, activeIndex, onClose, onNavigate }) {
  const project = activeIndex !== null ? items[activeIndex] : null;
  const [slideIdx, setSlideIdx] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const closeBtnRef = useRef(null);

  const albumImages = useMemo(() => {
    if (!project) return [];
    const primary = project.imageUrl || project.thumbnailUrl;
    const extras = Array.isArray(project.galleryUrls) ? project.galleryUrls : [];
    const merged = [primary, ...extras].filter(Boolean);
    return [...new Set(merged)];
  }, [project]);

  useEffect(() => {
    setSlideIdx(0);
  }, [activeIndex]);

  useEffect(() => {
    if (!project) return;
    const prevFocus = document.activeElement;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        if (albumImages.length > 1 && slideIdx < albumImages.length - 1) {
          setSlideIdx((s) => s + 1);
        } else {
          onNavigate((activeIndex + 1) % items.length);
        }
      }
      if (e.key === "ArrowLeft") {
        if (albumImages.length > 1 && slideIdx > 0) {
          setSlideIdx((s) => s - 1);
        } else {
          onNavigate((activeIndex - 1 + items.length) % items.length);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      if (prevFocus instanceof HTMLElement) prevFocus.focus();
    };
  }, [project, activeIndex, items.length, albumImages.length, slideIdx, onClose, onNavigate]);

  if (!project) return null;
  const currentSrc = albumImages[slideIdx] || project.imageUrl || project.thumbnailUrl;

  return (
    <div className="modal-backdrop photo-lightbox-backdrop" onClick={onClose}>
      <div className="photo-lightbox" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={project.title}>
        <button ref={closeBtnRef} className="icon-button modal-close" aria-label="Close photo lightbox" onClick={onClose}>
          <X size={18} />
        </button>

        <div
          className="lightbox-stage"
          onTouchStart={(e) => setTouchStartX(e.changedTouches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX;
            const diff = touchStartX - endX;
            setTouchStartX(null);
            if (Math.abs(diff) < 42) return;
            if (diff > 0) {
              if (albumImages.length > 1 && slideIdx < albumImages.length - 1) {
                setSlideIdx((s) => s + 1);
              } else if (items.length > 1) {
                onNavigate((activeIndex + 1) % items.length);
              }
            } else if (albumImages.length > 1 && slideIdx > 0) {
              setSlideIdx((s) => s - 1);
            } else if (items.length > 1) {
              onNavigate((activeIndex - 1 + items.length) % items.length);
            }
          }}
        >
          {items.length > 1 && (
            <button
              type="button"
              className="lightbox-nav prev"
              aria-label="Previous photo project"
              onClick={() => onNavigate((activeIndex - 1 + items.length) % items.length)}
            >
              <ChevronLeft size={22} />
            </button>
          )}
          <img
            src={currentSrc}
            alt={project.title}
            onContextMenu={(e) => e.preventDefault()}
            draggable={false}
          />
          {items.length > 1 && (
            <button
              type="button"
              className="lightbox-nav next"
              aria-label="Next photo project"
              onClick={() => onNavigate((activeIndex + 1) % items.length)}
            >
              <ChevronRight size={22} />
            </button>
          )}
          <span className="lightbox-counter">
            {pad(activeIndex + 1)} / {pad(items.length)}
          </span>
        </div>

        <div className="lightbox-meta">
          <div className="lightbox-meta-main">
            <span className="eyebrow">
              <i /> {project.category}
            </span>
            <h2>{project.title}</h2>
            {project.description && <p>{project.description}</p>}
          </div>

          <div className="lightbox-specs">
            {project.location && (
              <div className="spec-pill">
                <MapPin size={13} />
                <span>{project.location}</span>
              </div>
            )}
            {project.gearOrFormat && (
              <div className="spec-pill">
                <Camera size={13} />
                <span>{project.gearOrFormat}</span>
              </div>
            )}
          </div>

          {albumImages.length > 1 && (
            <div className="lightbox-strip" aria-label="Series frames">
              {albumImages.map((src, idx) => (
                <button
                  type="button"
                  key={`${src}-${idx}`}
                  className={`strip-thumb${idx === slideIdx ? " active" : ""}`}
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`View frame ${idx + 1}`}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PhotoShowcase({ livePhotos, copy }) {
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const trackRef = useRef(null);

  const usingPreview = livePhotos.length === 0;
  const sourcePhotos = usingPreview ? CURATED_PHOTOS : livePhotos;

  const categoriesWithCounts = useMemo(() => {
    const counts = new Map();
    sourcePhotos.forEach((p) => {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    });
    return PHOTO_CATEGORIES.map((cat) => ({
      name: cat,
      count: counts.get(cat) || 0,
    })).filter((c) => c.count > 0 || !usingPreview);
  }, [sourcePhotos, usingPreview]);

  const filtered = useMemo(() => {
    if (activeCategory === "ALL") return sourcePhotos;
    return sourcePhotos.filter((p) => p.category === activeCategory);
  }, [sourcePhotos, activeCategory]);

  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, [activeCategory]);

  function scrollTrack(dir) {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(240, Math.round(el.clientWidth * 0.65));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  }

  return (
    <section className="photo-section photo-section--compact section-wrap" id="photography">
      <div className="section-head reveal">
        <div>
          <span className="eyebrow">
            <i /> {copy?.eyebrow || "02 / PHOTOGRAPHY & STILLS"}
          </span>
          <h2>
            {copy?.headingPrefix || "CAPTURED IN"} <em>{copy?.headingAccent || "STILLNESS."}</em>
          </h2>
        </div>
        <div className="section-head-note">
          <p>
            {copy?.description ||
              "Editorial weddings, sculpted portraits, luxury deliveries, and brand still-life — framed with natural light and film-grade color."}
          </p>
          {usingPreview && (
            <span className="preview-badge">
              <Sparkles size={11} /> CURATED STUDIO PREVIEW · UPLOAD YOUR OWN IN ADMIN
            </span>
          )}
        </div>
      </div>

      <div className="photo-toolbar">
        <div className="photo-filters" role="tablist" aria-label="Photography categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "ALL"}
            className={`filter-pill${activeCategory === "ALL" ? " active" : ""}`}
            onClick={() => setActiveCategory("ALL")}
          >
            ALL STILLS <span>{pad(sourcePhotos.length)}</span>
          </button>
          {categoriesWithCounts.map((cat) => (
            <button
              type="button"
              role="tab"
              key={cat.name}
              aria-selected={activeCategory === cat.name}
              className={`filter-pill${activeCategory === cat.name ? " active" : ""}`}
              onClick={() => setActiveCategory(cat.name)}
            >
              {cat.name} <span>{pad(cat.count)}</span>
            </button>
          ))}
        </div>

        {filtered.length > 0 && (
          <div className="photo-scroll-controls" aria-label="Scroll photography strip">
            <button
              type="button"
              className="photo-scroll-btn"
              onClick={() => scrollTrack(-1)}
              aria-label="Scroll photos left"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="photo-scroll-btn"
              onClick={() => scrollTrack(1)}
              aria-label="Scroll photos right"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {filtered.length ? (
        <div className="photo-scroll-track" ref={trackRef} role="region" aria-label="Photography gallery strip">
          {filtered.map((item, idx) => {
            const cover = item.imageUrl || item.thumbnailUrl;
            const ratioClass = `ratio-${item.aspectRatio || "landscape"}`;
            const frameCount = Array.isArray(item.galleryUrls) && item.galleryUrls.length > 1
              ? item.galleryUrls.length
              : 1;
            return (
              <button
                type="button"
                key={`${activeCategory}-${item.id}`}
                style={{ animationDelay: `${Math.min(idx, 8) * 45}ms` }}
                className={`photo-card ${ratioClass}${item.featured ? " featured" : ""}`}
                onClick={() => setLightboxIdx(idx)}
              >
                <div className="photo-frame">
                  <img src={optimizeImageUrl(cover, 900)} alt={item.title} loading="lazy" />
                  <div className="photo-overlay">
                    <span className="photo-expand">
                      <Maximize2 size={12} />
                    </span>
                    <div className="photo-meta">
                      <span className="photo-cat">{item.category}</span>
                      <h3>{item.title}</h3>
                      <div className="photo-sub">
                        {item.location && <span>{item.location}</span>}
                        {frameCount > 1 && <span>{frameCount} FRAMES</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="empty-panel">
          <span>NO PHOTOGRAPHS IN THIS CATEGORY YET.</span>
          <a href="#contact" className="round-link">
            BOOK THIS SHOOT <ArrowUpRight size={15} />
          </a>
        </div>
      )}

      <PhotoLightbox
        items={filtered}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </section>
  );
}
