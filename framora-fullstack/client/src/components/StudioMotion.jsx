import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";

const MARQUEE_ITEMS = [
  "WEDDING CINEMA",
  "LUXURY CAR DELIVERIES",
  "EDITORIAL PORTRAITS",
  "4K ANAMORPHIC",
  "COLOR GRADING",
  "BRAND CAMPAIGNS",
  "DESTINATION SHOOTS",
  "ARCHITECTURAL STILLS",
];

const STUDIO_METRICS = [
  { target: 180, suffix: "+", label: "PROJECTS FILMED & DELIVERED" },
  { target: 4, suffix: "K 10-BIT", label: "ANAMORPHIC CINEMA PIPELINE" },
  { target: 48, suffix: " HR", label: "SNEAK-PEEK TURNAROUND" },
  { target: 14, suffix: "+", label: "CITIES ACROSS INDIA & BEYOND" },
];

/**
 * Initializes Lenis momentum scrolling on the public portfolio and automatically
 * pauses when modals or overlays lock body scroll.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });

    let rafId = 0;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    const syncLock = () => {
      if (document.body.style.overflow === "hidden") {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    const observer = new MutationObserver(syncLock);
    observer.observe(document.body, { attributes: true, attributeFilter: ["style"] });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      lenis.destroy();
    };
  }, []);
}

/**
 * Lightweight GPU-only parallax on the hero backdrop media.
 */
export function useHeroParallax(ref) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const y = Math.min(window.scrollY || 0, 900);
      el.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0) scale(1.06)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
}

export function StudioMarquee({ items = MARQUEE_ITEMS }) {
  const list = Array.isArray(items) && items.length ? items : MARQUEE_ITEMS;
  return (
    <div className="studio-marquee" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((dup) => (
          <div className="marquee-group" key={dup}>
            {list.map((item, idx) => (
              <span key={`${dup}-${idx}-${item}`}>
                {item} <i />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function CountUp({ target, suffix, active }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const duration = 1100;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target]);

  return (
    <b>
      {active ? val : 0}
      {suffix}
    </b>
  );
}

function parseStatValue(raw) {
  const str = String(raw || "").trim();
  const match = str.match(/^(\d+)(.*)$/);
  if (!match) return null;
  return { target: Number(match[1]), suffix: match[2] || "" };
}

export function StudioStatsBar({ stats, aboutCopy }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  const items = Array.isArray(stats) && stats.length
    ? stats.map((s) => ({
        raw: s.value,
        parsed: parseStatValue(s.value),
        label: s.label,
      }))
    : STUDIO_METRICS.map((m) => ({
        raw: `${m.target}${m.suffix}`,
        parsed: { target: m.target, suffix: m.suffix },
        label: m.label,
      }));

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="studio-stats-band section-wrap" id="about" ref={ref} aria-label="About Framora and studio track record">
      <div className="section-head reveal" style={{ marginBottom: 28 }}>
        <div>
          <span className="eyebrow">
            <i /> {aboutCopy?.eyebrow || "ABOUT FRAMORA"}
          </span>
          <h2>
            {aboutCopy?.headingPrefix || "BUILT FOR"} <em>{aboutCopy?.headingAccent || "STORYTELLING."}</em>
          </h2>
        </div>
        <div className="section-head-note">
          <p>
            {aboutCopy?.description ||
              "Based in India and working worldwide, Framora blends documentary honesty with cinema-grade lighting, prime optics, and custom film color science."}
          </p>
        </div>
      </div>
      <div className="studio-stats-grid">
        {items.map((m, idx) => (
          <div className="studio-stat-cell" key={`${m.label}-${idx}`}>
            {m.parsed ? (
              <CountUp target={m.parsed.target} suffix={m.parsed.suffix} active={visible} />
            ) : (
              <b>{m.raw}</b>
            )}
            <span>{m.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CinematicCursor() {
  const cursorRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;

    const el = cursorRef.current;
    const labelEl = labelRef.current;
    if (!el || !labelEl) return;

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let raf = 0;

    const onMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      el.style.opacity = "1";

      const target = e.target instanceof Element ? e.target : null;
      let mode = "";
      if (target?.closest(".photo-card, .proofing-img-btn")) mode = "VIEW";
      else if (target?.closest(".film-tile, .cc, .pj")) mode = "PLAY";
      else if (target?.closest(".grade-stage")) mode = "DRAG";

      if (mode) {
        el.classList.add("labeled");
        labelEl.textContent = mode;
      } else {
        el.classList.remove("labeled");
        labelEl.textContent = "";
      }
    };

    const onLeave = () => {
      el.style.opacity = "0";
    };

    const loop = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={cursorRef} className="cine-cursor" aria-hidden="true">
      <span ref={labelRef} />
    </div>
  );
}
