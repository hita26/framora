import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Clock, Film, MapPin, Play, Sparkles, X } from "lucide-react";
import {
  CURATED_VIDEOS,
  DEFAULT_CATEGORY_COVERS,
  VIDEO_CATEGORIES,
  VIDEO_HUE,
  VIDEO_ICO,
  pad,
} from "../data/catalog";
import { getHoverVideoPreviewUrl, optimizeImageUrl } from "../data/cloudinaryUrl";

export function VideoModal({ project, close, onBookSimilar }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!project) return;
    const prevFocus = document.activeElement;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      if (prevFocus instanceof HTMLElement) prevFocus.focus();
    };
  }, [project, close]);

  if (!project) return null;
  const hasVideo = Boolean(project.videoUrl);
  const isVerticalReel = project.aspectRatio === "portrait";

  return (
    <div className="modal-backdrop" onClick={close}>
      <div
        className={`project-modal${isVerticalReel ? " vertical-reel" : ""}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
      >
        <button ref={closeBtnRef} className="icon-button modal-close" aria-label="Close video" onClick={close}>
          <X size={18} />
        </button>
        {hasVideo ? (
          <video
            src={project.videoUrl}
            poster={project.thumbnailUrl || undefined}
            controls
            controlsList="nodownload noremoteplayback"
            disablePictureInPicture
            autoPlay
            playsInline
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
          />
        ) : (
          <div className="storyboard-stage">
            {project.thumbnailUrl ? (
              <img src={project.thumbnailUrl} alt={project.title} />
            ) : (
              <div className="film-fallback">FRAMORA CINEMA</div>
            )}
            <div className="storyboard-overlay">
              <span className="preview-badge">
                <Sparkles size={12} /> STUDIO STORYBOARD PREVIEW · UPLOAD MP4 IN ADMIN
              </span>
            </div>
          </div>
        )}
        <div className="modal-copy">
          <span className="eyebrow">
            <i /> {project.category}
          </span>
          <h2>{project.title}</h2>
          {project.description && <p>{project.description}</p>}
          {(project.location || project.gearOrFormat || project.duration) && (
            <div className="lightbox-specs modal-specs">
              {project.location && (
                <div className="spec-pill">
                  <MapPin size={13} />
                  <span>{project.location}</span>
                </div>
              )}
              {project.gearOrFormat && (
                <div className="spec-pill">
                  <Film size={13} />
                  <span>{project.gearOrFormat}</span>
                </div>
              )}
              {project.duration && (
                <div className="spec-pill">
                  <Clock size={13} />
                  <span>{project.duration}</span>
                </div>
              )}
            </div>
          )}
          {!hasVideo && (
            <div className="modal-actions">
              <a
                href="#contact"
                className="round-link primary"
                onClick={() => {
                  onBookSimilar?.(project.category);
                  window.dispatchEvent(new CustomEvent("framora:close-category"));
                  close();
                }}
              >
                BOOK A SIMILAR FILM <ArrowUpRight size={15} />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function HoverVideoTile({ project, className, onClick, children }) {
  const [hovering, setHovering] = useState(false);
  const previewUrl = project.videoUrl ? getHoverVideoPreviewUrl(project.videoUrl) : "";

  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      onMouseEnter={() => previewUrl && setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      {children(hovering ? previewUrl : "")}
    </button>
  );
}

function CategoryCard({ i, name, count, active, onOpen, onHover, thumbnail }) {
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
      style={{ "--c": VIDEO_HUE[i] }}
      onMouseMove={move}
      onFocus={() => onHover && onHover(i)}
      onClick={onOpen}
    >
      {thumbnail && <img className="cc-image" src={optimizeImageUrl(thumbnail, 900)} alt="" aria-hidden="true" loading="lazy" />}
      <span className="n">{pad(i + 1)}</span>
      <span className="ic">{VIDEO_ICO[i]}</span>
      <h3>{name}</h3>
      <div className="row">
        <span>{count ? `${pad(count)} FILM${count > 1 ? "S" : ""}` : "REELS & FILMS"}</span>
        <span className="go">↗</span>
      </div>
    </button>
  );
}

export function CategoryView({ index, projects, close, play, modalOpen }) {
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
      if (e.key === "Escape" && !modalOpen) close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [modalOpen, close]);

  return (
    <div className={`catview${open ? " open" : ""}`} role="dialog" aria-modal="true" aria-label={VIDEO_CATEGORIES[index]}>
      <div className="cv-bar">
        <button ref={backBtnRef} type="button" className="cv-back" onClick={close}>
          ← BACK TO VIDEOGRAPHY
        </button>
      </div>
      <div className="cv-head">
        <span className="eyebrow">
          CATEGORY {pad(index + 1)} / {pad(VIDEO_CATEGORIES.length)} · {projects.length} FILM{projects.length === 1 ? "" : "S"}
        </span>
        <h2>{VIDEO_CATEGORIES[index]}</h2>
      </div>
      {projects.length ? (
        <div className="pgrid">
          {projects.map((p, k) => (
            <button
              type="button"
              className="pj"
              key={p.id}
              style={{ animationDelay: `${k * 70 + 200}ms` }}
              onClick={() => play(p)}
            >
              <div
                className="pt"
                style={{ background: `linear-gradient(${120 + k * 25}deg,${VIDEO_HUE[index]},#0e0d0b)` }}
              >
                {p.thumbnailUrl ? <img src={p.thumbnailUrl} alt={p.title} /> : <i />}
                <span style={{ position: "relative" }}>{p.thumbnailUrl ? "" : "FRAMORA"}</span>
              </div>
              <h4>{p.title}</h4>
              <p>{p.location || p.category}</p>
            </button>
          ))}
        </div>
      ) : (
        <div className="cv-empty">NO FILMS PUBLISHED IN THIS CATEGORY YET — CHECK BACK SOON OR BOOK A CUSTOM SHOOT.</div>
      )}
    </div>
  );
}

export function VideoShowcase({ liveVideos, settings, onPlayVideo, selectedVideoOpen = false, copy }) {
  const [cur, setCur] = useState(0);
  const [view, setView] = useState(null);
  const workScrollY = useRef(0);

  const usingPreview = liveVideos.length === 0;
  const sourceVideos = usingPreview ? CURATED_VIDEOS : liveVideos;

  useEffect(() => {
    if (view === null) return;
    const closeView = () => {
      setView(null);
      document.body.style.overflow = "";
    };
    window.addEventListener("framora:close-category", closeView);
    return () => window.removeEventListener("framora:close-category", closeView);
  }, [view]);

  const inCat = (i) => sourceVideos.filter((p) => p.category === VIDEO_CATEGORIES[i]);
  const featuredVideos = sourceVideos.filter((v) => v.featured).slice(0, 3);
  const reelSource = featuredVideos.length ? featuredVideos : sourceVideos.slice(0, 3);

  function open(i) {
    workScrollY.current = window.scrollY;
    setCur(i);
    setView(i);
  }

  function closeCategory() {
    setView(null);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        document.body.style.overflow = "";
        window.scrollTo({ top: workScrollY.current, behavior: "instant" });
      })
    );
  }

  return (
    <>
      <section className="cine" id="videography">
        <div className="cine-bg" style={{ "--a": VIDEO_HUE[cur] }} />
        <div className="cine-shade" />
        <i className="bar t" />
        <i className="bar b" />
        <div className="cine-inner">
          <div className="cine-head">
            <div>
              <span className="eyebrow">
                <i /> {copy?.eyebrow || "02 / VIDEOGRAPHY & FILMS"}
              </span>
              <h2>
                {copy?.headingPrefix || "MOTION THAT"}
                <br />
                <em>{copy?.headingAccent || "MOVES YOU."}</em>
              </h2>
            </div>
            <div className="cine-side">
              <div className="cine-now">
                <span>
                  CATEGORY {pad(cur + 1)} / {pad(VIDEO_CATEGORIES.length)}
                </span>
                <b>{VIDEO_CATEGORIES[cur]}</b>
              </div>
              {usingPreview && (
                <span className="preview-badge">
                  <Sparkles size={12} /> CURATED MOTION PREVIEW · UPLOAD MP4 IN ADMIN
                </span>
              )}
              {settings.showreelUrl && (
                <button
                  type="button"
                  className="round-link"
                  onClick={() =>
                    onPlayVideo({
                      id: "studio-showreel",
                      title: "Framora Studio Showreel",
                      category: "Cinematography",
                      videoUrl: settings.showreelUrl,
                      thumbnailUrl: settings.heroPosterUrl || "/showcase/cinema-frame.jpg",
                      description: "Selected motion highlights across weddings, automotive deliveries, and commercial productions.",
                    })
                  }
                >
                  <Play size={14} /> WATCH SHOWREEL
                </button>
              )}
            </div>
          </div>

          {reelSource.length > 0 && (
            <div className="featured-films">
              <div className="featured-films-head">
                <span className="eyebrow">
                  <i /> LATEST MOTION RELEASES
                </span>
                <span>CLICK TO PLAY IN CINEMA MODE</span>
              </div>
              <div className="featured-films-grid">
                {reelSource.map((v) => (
                  <HoverVideoTile project={v} className="film-tile" key={v.id} onClick={() => onPlayVideo(v)}>
                    {(previewSrc) => (
                      <>
                        <div className="film-thumb">
                          {v.thumbnailUrl ? (
                            <img src={optimizeImageUrl(v.thumbnailUrl, 900)} alt={v.title} loading="lazy" />
                          ) : (
                            <div className="film-fallback">FRAMORA</div>
                          )}
                          {previewSrc && (
                            <video
                              className="hover-preview-video"
                              src={previewSrc}
                              autoPlay
                              muted
                              loop
                              playsInline
                            />
                          )}
                          <span className="film-play">
                            <Play size={16} />
                          </span>
                        </div>
                        <div className="film-copy">
                          <span>{v.category}</span>
                          <h4>{v.title}</h4>
                        </div>
                      </>
                    )}
                  </HoverVideoTile>
                ))}
              </div>
            </div>
          )}

          <div className="cgrid">
            {VIDEO_CATEGORIES.map((c, i) => (
              <CategoryCard
                key={c}
                i={i}
                name={c}
                count={inCat(i).length}
                active={cur === i}
                thumbnail={settings.categoryThumbnails?.[c] || DEFAULT_CATEGORY_COVERS[c]}
                onHover={setCur}
                onOpen={() => open(i)}
              />
            ))}
          </div>
        </div>
      </section>

      {view !== null && (
        <CategoryView
          index={view}
          projects={inCat(view)}
          close={closeCategory}
          play={onPlayVideo}
          modalOpen={selectedVideoOpen}
        />
      )}
    </>
  );
}
