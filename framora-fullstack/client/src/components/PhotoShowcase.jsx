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

const PHOTO_FOLDER_HUES = ["#6b4f2a", "#7a3f58", "#5a4a2c", "#2f5a5a", "#7a6528", "#3f4a7a"];
const PHOTO_FOLDER_ICOS = ["❦", "◈", "◉", "✦", "▣", "▤"];
const DEFAULT_PHOTO_FOLDER_COVERS = {
  "Wedding & Pre-Wedding Stills": "/showcase/wedding-stills.jpg",
  "Portraits & Editorial": "/showcase/portrait-editorial.jpg",
  "Automotive & Luxury Stills": "/showcase/automotive-stills.jpg",
  "Events & Celebrations": "/showcase/cinema-frame.jpg",
  "Brand & Product Stills": "/showcase/product-editorial.jpg",
  "Architecture & Travel": "/showcase/architecture-hero.jpg",
};

function PhotoFolderCard({ i, name, count, active, onOpen, onHover, thumbnail }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) {
          setTimeout(() => el.classList.add("show"), (i % 3) * 100 + Math.floor(i / 3) * 80);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [i]);

  function move(e) {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - r.top}px`);
    if (onHover) onHover(i);
  }

  return (
    <button
      type="button"
      ref={ref}
      className={`cc${active ? " active" : ""}`}
      style={{ "--c": PHOTO_FOLDER_HUES[i % PHOTO_FOLDER_HUES.length] }}
      onMouseMove={move}
      onFocus={() => onHover && onHover(i)}
      onClick={onOpen}
    >
      {thumbnail && <img className="cc-image" src={optimizeImageUrl(thumbnail, 900)} alt="" aria-hidden="true" loading="lazy" />}
      <span className="n">{pad(i + 1)}</span>
      <span className="ic">{PHOTO_FOLDER_ICOS[i % PHOTO_FOLDER_ICOS.length]}</span>
      <h3>{name}</h3>
      <div className="row">
        <span>{count ? `${pad(count)} STILL${count > 1 ? "S" : ""}` : "STILLS & SERIES"}</span>
        <span className="go">↗</span>
      </div>
    </button>
  );
}

function PhotoFolderView({ index, photos, close, onSelectPhoto, lightboxOpen }) {
  const [open, setOpen] = useState(false);
  const backBtnRef = useRef(null);

  useEffect(() => {
    const prevFocus = document.activeElement;
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
    backBtnRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      if (prevFocus instanceof HTMLElement) prevFocus.focus();
    };
  }, []);

  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape" && !lightboxOpen) close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [lightboxOpen, close]);

  return (
    <div className={`catview${open ? " open" : ""}`} role="dialog" aria-modal="true" aria-label={PHOTO_CATEGORIES[index]}>
      <div className="cv-bar">
        <button ref={backBtnRef} type="button" className="cv-back" onClick={close}>
          ← BACK TO FOLDERS
        </button>
      </div>
      <div className="cv-head">
        <span className="eyebrow">
          FOLDER {pad(index + 1)} / {pad(PHOTO_CATEGORIES.length)} · {photos.length} STILL{photos.length === 1 ? "" : "S"}
        </span>
        <h2>{PHOTO_CATEGORIES[index]}</h2>
      </div>
      {photos.length ? (
        <div className="photo-masonry">
          {photos.map((item, idx) => {
            const cover = item.imageUrl || item.thumbnailUrl;
            const ratioClass = `ratio-${item.aspectRatio || "landscape"}`;
            const frameCount = Array.isArray(item.galleryUrls) && item.galleryUrls.length > 1
              ? item.galleryUrls.length
              : 1;
            return (
              <button
                type="button"
                key={item.id}
                style={{ animationDelay: `${Math.min(idx, 8) * 55}ms` }}
                className={`photo-card ${ratioClass}${item.featured ? " featured" : ""}`}
                onClick={() => onSelectPhoto(idx)}
              >
                <div className="photo-frame">
                  <img src={optimizeImageUrl(cover, 1200)} alt={item.title} loading="lazy" />
                  <div className="photo-overlay">
                    <span className="photo-expand">
                      <Maximize2 size={14} />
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
        <div className="cv-empty">NO PHOTOGRAPHS PUBLISHED IN THIS FOLDER YET — CHECK BACK SOON OR BOOK A SHOOT.</div>
      )}
    </div>
  );
}

export function PhotoShowcase({ livePhotos, copy }) {
  const [cur, setCur] = useState(0);
  const [view, setView] = useState(null);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const scrollYRef = useRef(0);

  const usingPreview = livePhotos.length === 0;
  const sourcePhotos = usingPreview ? CURATED_PHOTOS : livePhotos;

  const inFolder = (i) => sourcePhotos.filter((p) => p.category === PHOTO_CATEGORIES[i]);
  const activeFolderPhotos = view !== null ? inFolder(view) : [];

  function openFolder(i) {
    scrollYRef.current = window.scrollY;
    setCur(i);
    setView(i);
    setLightboxIdx(null);
  }

  function closeFolder() {
    setView(null);
    setLightboxIdx(null);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        document.body.style.overflow = "";
        window.scrollTo({ top: scrollYRef.current, behavior: "instant" });
      })
    );
  }

  return (
    <>
      <section className="photo-section section-wrap" id="photography">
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
                "Editorial weddings, sculpted portraits, luxury deliveries, and brand still-life — click any folder to view inside."}
            </p>
            {usingPreview && (
              <span className="preview-badge">
                <Sparkles size={11} /> CLICK ANY FOLDER TO EXPLORE STILLS
              </span>
            )}
          </div>
        </div>

        <div className="cgrid">
          {PHOTO_CATEGORIES.map((cat, i) => {
            const folderItems = inFolder(i);
            const cover =
              folderItems[0]?.imageUrl ||
              folderItems[0]?.thumbnailUrl ||
              DEFAULT_PHOTO_FOLDER_COVERS[cat];
            return (
              <PhotoFolderCard
                key={cat}
                i={i}
                name={cat}
                count={folderItems.length}
                active={cur === i}
                thumbnail={cover}
                onHover={setCur}
                onOpen={() => openFolder(i)}
              />
            );
          })}
        </div>
      </section>

      {view !== null && (
        <PhotoFolderView
          index={view}
          photos={activeFolderPhotos}
          close={closeFolder}
          onSelectPhoto={setLightboxIdx}
          lightboxOpen={lightboxIdx !== null}
        />
      )}

      <PhotoLightbox
        items={activeFolderPhotos}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </>
  );
}
