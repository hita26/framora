import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";

export function Brand({ className = "" }) {
  return (
    <Link to="/" className={`brand-lockup ${className}`} aria-label="Framora Visual Production Studio">
      <img
        className="brand-full-logo"
        src="/7edb42ba-f2ba-4cab-86c2-3b511ec34ceb.png"
        alt="FRAMORA Visual Production Studio"
      />
    </Link>
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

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
      <header className="header">
        <Brand />
        <nav aria-label="Primary navigation">
          <a href="/#photography">PHOTOGRAPHY</a>
          <a href="/#videography">VIDEOGRAPHY</a>
          <a href="/#packages">PACKAGES</a>
          <a href="/#faq">FAQ</a>
          <a href="/#contact">CONTACT</a>
        </nav>
        <div className="header-actions">
          <a className="header-cta" href="/#contact">
            BOOK A SHOOT <ArrowUpRight size={15} />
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
            <span>01</span> PHOTOGRAPHY
          </a>
          <a href="/#videography" onClick={() => setMenuOpen(false)}>
            <span>02</span> VIDEOGRAPHY
          </a>
          <a href="/#craft" onClick={() => setMenuOpen(false)}>
            <span>03</span> STUDIO CRAFT
          </a>
          <a href="/#packages" onClick={() => setMenuOpen(false)}>
            <span>04</span> PACKAGES
          </a>
          <a href="/#faq" onClick={() => setMenuOpen(false)}>
            <span>05</span> FAQ
          </a>
          <a href="/#contact" onClick={() => setMenuOpen(false)}>
            <span>06</span> CONTACT
          </a>
          <Link to="/admin" onClick={() => setMenuOpen(false)}>
            <span>07</span> ADMIN PORTAL
          </Link>
          <a className="mobile-nav-cta" href="/#contact" onClick={() => setMenuOpen(false)}>
            BOOK A SHOOT <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </>
  );
}
