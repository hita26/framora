import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";

export function Brand({ className = "", logoUrl = "" }) {
  return (
    <Link to="/" className={`brand-lockup ${className}`} aria-label="Framora Visual Production Studio">
      <img
        className="brand-full-logo"
        src={logoUrl || "/framora-logo.png"}
        alt="FRAMORA Visual Production Studio"
        width={560}
        height={157}
        fetchPriority="high"
        decoding="sync"
      />
    </Link>
  );
}

export function Header({ logoUrl = "", navCopy }) {
  const nav = {
    photography: navCopy?.photography || "PHOTOGRAPHY",
    videography: navCopy?.videography || "VIDEOGRAPHY",
    packages: navCopy?.packages || "PACKAGES",
    faq: navCopy?.faq || "FAQ",
    contact: navCopy?.contact || "CONTACT",
    cta: navCopy?.cta || "BOOK A SHOOT",
  };
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const updateScroll = () => {
      raf = 0;
      const y = window.scrollY || 0;
      setScrolled(y > 36);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 860) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  return (
    <>
      <header className={`header${scrolled ? " scrolled" : ""}`}>
        <span
          className="scroll-progress"
          style={{ transform: `scaleX(${progress})` }}
          aria-hidden="true"
        />
        <Brand logoUrl={logoUrl} />
        <nav aria-label="Primary navigation">
          <a href="/#photography">{nav.photography}</a>
          <a href="/#videography">{nav.videography}</a>
          <a href="/#packages">{nav.packages}</a>
          <a href="/#faq">{nav.faq}</a>
          <a href="/#contact">{nav.contact}</a>
        </nav>
        <div className="header-actions">
          <a className="header-cta" href="/#contact">
            {nav.cta} <ArrowUpRight size={15} />
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <div className={`mobile-nav${menuOpen ? " open" : ""}`} aria-hidden={!menuOpen}>
        <div className="mobile-nav-inner">
          <span className="eyebrow">
            <i /> NAVIGATION
          </span>
          <a href="/#photography" onClick={() => setMenuOpen(false)}>
            <span>01</span> {nav.photography}
          </a>
          <a href="/#videography" onClick={() => setMenuOpen(false)}>
            <span>02</span> {nav.videography}
          </a>
          <a href="/#craft" onClick={() => setMenuOpen(false)}>
            <span>03</span> STUDIO CRAFT
          </a>
          <a href="/#packages" onClick={() => setMenuOpen(false)}>
            <span>04</span> {nav.packages}
          </a>
          <a href="/#faq" onClick={() => setMenuOpen(false)}>
            <span>05</span> {nav.faq}
          </a>
          <a href="/#contact" onClick={() => setMenuOpen(false)}>
            <span>06</span> {nav.contact}
          </a>
          <Link to="/admin" onClick={() => setMenuOpen(false)}>
            <span>07</span> ADMIN PORTAL
          </Link>
          <a className="mobile-nav-cta" href="/#contact" onClick={() => setMenuOpen(false)}>
            {nav.cta} <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </>
  );
}
