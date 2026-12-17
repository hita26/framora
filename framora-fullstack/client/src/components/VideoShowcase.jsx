import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Clock, Film, MapPin, Maximize2, Pause, Play, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import {
  CURATED_VIDEOS,
  DEFAULT_CATEGORY_COVERS,
  VIDEO_CATEGORIES,
  VIDEO_HUE,
  VIDEO_ICO,
  pad,
} from "../data/catalog";
import { optimizeImageUrl } from "../data/cloudinaryUrl";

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
  const [playingId, setPlayingId] = useState(null);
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
          ← BACK TO FOLDERS
        </button>
      </div>
      <div className="cv-head">
        <span className="eyebrow">
          FOLDER {pad(index + 1)} / {pad(VIDEO_CATEGORIES.length)} · {projects.length} FILM{projects.length === 1 ? "" : "S"}
        </span>
        <h2>{VIDEO_CATEGORIES[index]}</h2>
      </div>
      {projects.length ? (
        <div className="vgrid">
          {projects.map((video) => {
            const isCardPlaying = playingId === video.id;
            return (
              <article className="vcard" key={video.id}>
                <PlayableVideoStage
                  project={video}
                  isPlaying={isCardPlaying}
                  onTogglePlay={(next) => setPlayingId(next ? video.id : null)}
                  onExpand={play}
                />
                <div className="vcard-body">
                  <div className="vcard-head">
                    <h4>{video.title}</h4>
                    <button
                      type="button"
                      className="vcard-action"
                      onClick={() => play(video)}
                    >
                      THEATER VIEW <ArrowUpRight size={13} />
                    </button>
                  </div>
                  {video.description && <p className="vcard-desc">{video.description}</p>}
                  <div className="vcard-specs">
                    {video.location && <span>{video.location}</span>}
                    {video.gearOrFormat && <span>{video.gearOrFormat}</span>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="cv-empty">NO FILMS PUBLISHED IN THIS FOLDER YET — CHECK BACK SOON OR BOOK A CUSTOM SHOOT.</div>
      )}
    </div>
  );
}

function parseDurationSeconds(dur) {
  if (!dur || typeof dur !== "string") return 45;
  const parts = dur.split(":").map((n) => parseInt(n, 10));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return Math.max(10, parts[0] * 60 + parts[1]);
  }
  return 45;
}

function formatSeconds(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function PlayableVideoStage({
  project,
  isPlaying,
  onTogglePlay,
  onExpand,
  isFeatured = false,
}) {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [previewElapsed, setPreviewElapsed] = useState(0);
  const hasRealVideo = Boolean(project?.videoUrl);
  const totalSec = parseDurationSeconds(project?.duration);

  useEffect(() => {
    setPreviewElapsed(0);
  }, [project?.id]);

  useEffect(() => {
    if (!isPlaying || hasRealVideo) return;
    const timer = window.setInterval(() => {
      setPreviewElapsed((prev) => (prev + 1 >= totalSec ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, hasRealVideo, totalSec]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !hasRealVideo) return;
    if (isPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [isPlaying, hasRealVideo]);

  if (!project) return null;

  const poster = project.thumbnailUrl
    ? optimizeImageUrl(project.thumbnailUrl, isFeatured ? 1600 : 1200)
    : DEFAULT_CATEGORY_COVERS[project.category] || "/showcase/cinema-frame.jpg";
  const progressPct = totalSec > 0 ? Math.min(100, (previewElapsed / totalSec) * 100) : 0;

  return (
    <div className={`vstage${isFeatured ? " vstage--featured" : ""}${isPlaying ? " is-playing" : ""}`}>
      {hasRealVideo && isPlaying ? (
        <video
          ref={videoRef}
          className="vstage-video"
          src={project.videoUrl}
          poster={poster}
          controls
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture
          autoPlay
          playsInline
          muted={muted}
          onContextMenu={(e) => e.preventDefault()}
          onEnded={() => onTogglePlay(false)}
        />
      ) : (
        <div
          className="vstage-poster"
          onClick={() => onTogglePlay(!isPlaying)}
          role="button"
          tabIndex={0}
          aria-label={isPlaying ? `Pause ${project.title}` : `Play ${project.title}`}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onTogglePlay(!isPlaying);
            }
          }}
        >
          <img
            src={poster}
            alt={project.title}
            className={isPlaying ? "ken-burns-active" : ""}
            loading={isFeatured ? "eager" : "lazy"}
          />
          <div className="vstage-scrim" />

          <div className="vstage-top">
            <span className="vstage-cat">
              {project.category}
            </span>
            <div className="vstage-top-actions">
              {project.duration && (
                <span className="vstage-dur">
                  <Clock size={11} /> {project.duration}
                </span>
              )}
              <button
                type="button"
                className="vstage-expand-btn"
                aria-label={`Open ${project.title} in theater modal`}
                onClick={(e) => {
                  e.stopPropagation();
                  onExpand(project);
                }}
              >
                <Maximize2 size={14} />
              </button>
            </div>
          </div>

          <div className="vstage-center">
            <span className={`vstage-play-circle${isPlaying ? " playing" : ""}`}>
              {isPlaying ? <Pause size={isFeatured ? 28 : 22} /> : <Play size={isFeatured ? 28 : 22} />}
            </span>
            <span className="vstage-play-label">
              {isPlaying
                ? hasRealVideo
                  ? "PLAYING FILM"
                  : "PLAYING STUDIO REEL PREVIEW"
                : hasRealVideo
                  ? "PLAY FILM"
                  : "PLAY REEL PREVIEW"}
            </span>
          </div>

          {!hasRealVideo && isPlaying && (
            <div className="vstage-preview-bar" onClick={(e) => e.stopPropagation()}>
              <div className="vstage-progress-track">
                <div className="vstage-progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
              <div className="vstage-preview-controls">
                <button
                  type="button"
                  className="vstage-mini-btn"
                  onClick={() => onTogglePlay(false)}
                  aria-label="Pause preview"
                >
                  <Pause size={13} /> PAUSE
                </button>
                <span className="vstage-timecode">
                  {formatSeconds(previewElapsed)} / {project.duration || "00:45"}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {hasRealVideo && isPlaying && (
        <div className="vstage-live-actions">
          <button
            type="button"
            className="vstage-mini-btn"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute video" : "Mute video"}
          >
            {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
          <button
            type="button"
            className="vstage-mini-btn"
            onClick={() => onExpand(project)}
            aria-label={`Open ${project.title} in theater modal`}
          >
            <Maximize2 size={13} /> THEATER
          </button>
        </div>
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

  function openFolder(i) {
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
                <i /> {copy?.eyebrow || "01 / VIDEOGRAPHY & FILMS"}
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
                  FOLDER {pad(cur + 1)} / {pad(VIDEO_CATEGORIES.length)}
                </span>
                <b>{VIDEO_CATEGORIES[cur]}</b>
              </div>
              {usingPreview && (
                <span className="preview-badge">
                  <Sparkles size={12} /> CLICK ANY FOLDER TO EXPLORE FILMS
                </span>
              )}
              {settings.showreelUrl && (
                <button
                  type="button"
                  className="round-link primary"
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
                onOpen={() => openFolder(i)}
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
