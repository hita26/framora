import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Camera, ChevronLeft, ChevronRight, Film, Pause, Play } from "lucide-react";
import { DEFAULT_HERO_SLIDES } from "../data/siteContent";
import { useHeroParallax } from "./StudioMotion";

const SLIDE_DURATION_MS = 1000;

function resolveSlides(settings) {
  const customSlides = Array.isArray(settings?.heroSlides)
    ? settings.heroSlides.filter((s) => s && (s.imageUrl || s.videoUrl))
    : [];

  if (customSlides.length > 0) {
    return customSlides.map((s, idx) => ({
      id: s.id || `hero-slide-${idx + 1}`,
      tag: s.tag || "",
      imageUrl: s.imageUrl || "/showcase/architecture-hero.jpg",
      videoUrl: s.videoUrl || "",
      titlePrefix: s.titlePrefix || "",
      titleAccent: s.titleAccent || "",
      titleLine2: s.titleLine2 || "",
      subtitleLine1: s.subtitleLine1 || "",
      subtitleLine2: s.subtitleLine2 || "",
    }));
  }

  return DEFAULT_HERO_SLIDES.map((s, idx) => {
    if (idx === 0) {
      return {
        ...s,
        videoUrl: settings?.heroVideoUrl || s.videoUrl,
        imageUrl: settings?.heroPosterUrl || s.imageUrl,
      };
    }
    return { ...s };
  });
}

export function HeroSlider({ settings, heroCopy }) {
  const stageRef = useRef(null);
  const touchStartRef = useRef(null);
  useHeroParallax(stageRef);

  const slides = useMemo(() => resolveSlides(settings), [settings]);
  const slideCount = slides.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (activeIndex >= slideCount) {
      setActiveIndex(0);
      setPrevIndex(null);
    }
  }, [activeIndex, slideCount]);

  const goTo = useCallback(
    (nextIdx, dirOverride = null) => {
      if (slideCount <= 1) return;
      setActiveIndex((curr) => {
        const normalized = ((nextIdx % slideCount) + slideCount) % slideCount;
        if (normalized === curr) return curr;
        setPrevIndex(curr);
        setDirection(dirOverride !== null ? dirOverride : normalized > curr ? 1 : -1);
        return normalized;
      });
    },
    [slideCount]
  );

  const goNext = useCallback(() => goTo(activeIndex + 1, 1), [activeIndex, goTo]);
  const goPrev = useCallback(() => goTo(activeIndex - 1, -1), [activeIndex, goTo]);

  useEffect(() => {
    if (slideCount <= 1 || paused || manualPaused || reducedMotion) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setActiveIndex((curr) => {
        const next = (curr + 1) % slideCount;
        setPrevIndex(curr);
        setDirection(1);
        return next;
      });
    }, SLIDE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [slideCount, paused, manualPaused, reducedMotion]);

  const currentSlide = slides[activeIndex] || slides[0];
  const hasMultiple = slideCount > 1;
  const isTimerPaused = paused || manualPaused || reducedMotion;

  const titlePrefix = currentSlide?.titlePrefix || heroCopy.titlePrefix;
  const titleAccent = currentSlide?.titleAccent || heroCopy.titleAccent;
  const titleLine2 = currentSlide?.titleLine2 || heroCopy.titleLine2;
  const subtitleLine1 = currentSlide?.subtitleLine1 || heroCopy.subtitleLine1;
  const subtitleLine2 = currentSlide?.subtitleLine2 || heroCopy.subtitleLine2;

  function onKeyDown(e) {
    if (!hasMultiple) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    }
  }

  function onTouchStart(e) {
    touchStartRef.current = e.touches?.[0]?.clientX ?? null;
  }

  function onTouchEnd(e) {
    if (touchStartRef.current === null || !hasMultiple) return;
    const endX = e.changedTouches?.[0]?.clientX;
    if (typeof endX !== "number") return;
    const delta = endX - touchStartRef.current;
    touchStartRef.current = null;
    if (Math.abs(delta) > 48) {
      if (delta < 0) goNext();
      else goPrev();
    }
  }

  return (
    <section
      className={`hero hero-slider${isTimerPaused ? " is-paused" : ""}`}
      data-direction={direction > 0 ? "next" : "prev"}
      aria-roledescription="carousel"
      aria-label="Featured studio showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="hero-slider-stage" ref={stageRef}>
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const isLeaving = idx === prevIndex && !isActive;
          const stateClass = isActive ? "is-active" : isLeaving ? "is-leaving" : "is-idle";
          const poster = slide.imageUrl || settings?.heroPosterUrl || "/showcase/architecture-hero.jpg";

          return (
            <div
              key={`${slide.id}-${idx}`}
              className={`hero-slide ${stateClass}`}
              aria-hidden={!isActive}
            >
              {slide.videoUrl ? (
                <video
                  className="hero-video"
                  src={slide.videoUrl}
                  poster={poster}
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              ) : (
                <img
                  className="hero-photo"
                  src={poster}
                  alt=""
                  aria-hidden="true"
                  loading={idx === 0 ? "eager" : "lazy"}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="hero-shade" />
      <div className="hero-grain" aria-hidden="true" />
      <div className="hero-lens-sweep" key={`sweep-${activeIndex}`} aria-hidden="true" />

      <div className="hero-content">
        <div className="hero-badges">
          <span className="eyebrow">
            <i /> {heroCopy.eyebrow}
          </span>
          <a href="#photography" className="discipline-pill">
            <Camera size={12} /> {heroCopy.badgeLeft}
          </a>
          <Link to="/videography" className="discipline-pill">
            <Film size={12} /> {heroCopy.badgeRight}
          </Link>
          {currentSlide?.tag && (
            <span className="hero-slide-tag" key={`tag-${activeIndex}`}>
              {currentSlide.tag}
            </span>
          )}
        </div>

        <div className="hero-copy-stage" key={`copy-${activeIndex}`}>
          <h1>
            <span className="hero-line-mask">
              <span className="hero-line-inner">
                {titlePrefix} <em>{titleAccent}</em>
              </span>
            </span>
            <span className="hero-line-mask">
              <span className="hero-line-inner delay-1">{titleLine2}</span>
            </span>
          </h1>

          <p className="hero-subtitle-animated">
            {subtitleLine1}
            {subtitleLine2 && (
              <>
                <br />
                {subtitleLine2}
              </>
            )}
          </p>
        </div>

        <div className="hero-bottom">
          <div className="hero-ctas">
            <a href="#photography" className="round-link primary">
              <Camera size={15} /> {heroCopy.primaryCta}
            </a>
            <Link to="/videography" className="round-link">
              <Play size={14} /> {heroCopy.secondaryCta} <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      <span className="hero-index">{heroCopy.locationLabel}</span>
      <span className="hero-scroll">{heroCopy.scrollLabel}</span>

      {hasMultiple && (
        <div className="hero-slider-controls" role="group" aria-label="Hero slide controls">
          <div className="hero-slider-dots" role="tablist" aria-label="Choose slide">
            {slides.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={`${slide.id}-dot-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show slide ${idx + 1}${slide.tag ? `: ${slide.tag}` : ""}`}
                  className={`hero-dot${active ? " active" : ""}`}
                  onClick={() => goTo(idx)}
                >
                  <span
                    className="hero-dot-fill"
                    key={active ? `fill-${activeIndex}` : "idle"}
                    style={{ "--slide-duration": `${SLIDE_DURATION_MS}ms` }}
                  />
                </button>
              );
            })}
          </div>

          <div className="hero-slider-nav">
            <span className="hero-slider-count">
              <b>{String(activeIndex + 1).padStart(2, "0")}</b>
              <span>/</span>
              <span>{String(slideCount).padStart(2, "0")}</span>
            </span>
            <button
              type="button"
              className="hero-nav-btn"
              onClick={goPrev}
              aria-label="Previous slide"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="hero-nav-btn"
              onClick={() => setManualPaused((p) => !p)}
              aria-label={manualPaused ? "Resume slideshow" : "Pause slideshow"}
              aria-pressed={manualPaused}
            >
              {manualPaused ? <Play size={13} /> : <Pause size={13} />}
            </button>
            <button
              type="button"
              className="hero-nav-btn"
              onClick={goNext}
              aria-label="Next slide"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
