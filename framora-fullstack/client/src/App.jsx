import React, { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { ArrowUpRight, Camera, Check, ChevronDown, Film, Play, Quote, Sparkles } from "lucide-react";
import { api } from "./api";
import { firebaseConfigured } from "./firebaseConfig";
import { localStore } from "./data/localStore";
import {
  DEFAULT_INSTAGRAM,
  ENQUIRY_CATEGORIES,
  STUDIO_CAPABILITIES,
  STUDIO_FAQS,
  STUDIO_PACKAGES,
  STUDIO_TESTIMONIALS,
} from "./data/catalog";
import { Header } from "./components/BrandHeader";
import { BeforeAfterSlider } from "./components/BeforeAfterSlider";
import { PhotoShowcase } from "./components/PhotoShowcase";
import { CinematicCursor, StudioMarquee, StudioStatsBar, useSmoothScroll } from "./components/StudioMotion";
import { VideoModal, VideoShowcase } from "./components/VideoShowcase";

const ClientGallery = lazy(() =>
  import("./components/ClientGallery").then((m) => ({ default: m.ClientGallery }))
);
const Admin = lazy(() =>
  import("./components/AdminPortal").then((m) => ({ default: m.Admin }))
);

function EnquiryForm({ preselectedCategory = "" }) {
  const [form, setForm] = useState({
    name: "",
    category: preselectedCategory,
    phone: "",
    shootDate: "",
    city: "",
    budget: "",
    website: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!preselectedCategory) return;
    setDone(null);
    setForm((f) => ({ ...f, category: preselectedCategory }));
  }, [preselectedCategory]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!form.name.trim()) return setError("Please enter your name.");
    if (!form.category) return setError("Please select a service.");
    if (form.phone.replace(/\D/g, "").length < 10) return setError("Please enter a valid contact number.");
    setBusy(true);
    try {
      if (firebaseConfigured) {
        await api("/enquiries", { method: "POST", body: JSON.stringify(form) });
      } else {
        localStore.addEnquiry(form);
      }
      setDone({ ...form });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="thanks">
        Thank you, {done.name}.
        <p>
          We received your enquiry for {done.category} and will call you on {done.phone}.
        </p>
      </div>
    );
  }

  return (
    <form className="enq" onSubmit={submit} noValidate>
      <p>Tell us whether you need photography, videography, or full coverage. Leave your number and we’ll call you back.</p>
      <label>
        NAME
        <input
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          autoComplete="name"
          placeholder="Your name"
          maxLength={80}
        />
      </label>
      <label>
        SELECT SERVICE
        <select value={form.category} onChange={(e) => set("category", e.target.value)}>
          <option value="">Select photography or videography service</option>
          {ENQUIRY_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        CONTACT NUMBER
        <input
          type="tel"
          inputMode="tel"
          value={form.phone}
          onChange={(e) => set("phone", e.target.value)}
          autoComplete="off"
          placeholder="Enter your contact number"
          maxLength={25}
        />
      </label>
      <div className="enq-row">
        <label>
          SHOOT DATE (OPTIONAL)
          <input
            type="date"
            value={form.shootDate}
            onChange={(e) => set("shootDate", e.target.value)}
          />
        </label>
        <label>
          CITY / VENUE (OPTIONAL)
          <input
            value={form.city}
            onChange={(e) => set("city", e.target.value)}
            placeholder="e.g. Ahmedabad / Udaipur"
            maxLength={80}
          />
        </label>
      </div>
      <label>
        APPROXIMATE BUDGET (OPTIONAL)
        <select value={form.budget} onChange={(e) => set("budget", e.target.value)}>
          <option value="">Select budget range</option>
          <option value="Under ₹25,000">Under ₹25,000</option>
          <option value="₹25,000 – ₹60,000">₹25,000 – ₹60,000</option>
          <option value="₹60,000 – ₹1,50,000">₹60,000 – ₹1,50,000</option>
          <option value="₹1,50,000+ (Multi-day / Commercial)">₹1,50,000+ (Multi-day / Commercial)</option>
        </select>
      </label>
      <input
        className="hp"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={form.website}
        onChange={(e) => set("website", e.target.value)}
      />
      {error && <p className="err">{error}</p>}
      <button className="send" disabled={busy}>
        {busy ? "SENDING…" : "SEND ENQUIRY ↗"}
      </button>
    </form>
  );
}

function Home() {
  useSmoothScroll();
  const [projects, setProjects] = useState([]);
  const [settings, setSettings] = useState({});
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  function selectEnquiryService(category) {
    setSelectedCategory(category);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  }

  useEffect(() => {
    const targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("revealed"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!firebaseConfigured) {
      setProjects(localStore.getPublishedProjects());
      setSettings(localStore.getSettings());
      return;
    }
    Promise.all([api("/projects"), api("/settings")])
      .then(([p, s]) => {
        setProjects(Array.isArray(p) ? p : []);
        setSettings(s || {});
      })
      .catch(() => {
        // Fallback gracefully if API is unreachable during local preview.
      });
  }, []);

  const livePhotos = useMemo(
    () => projects.filter((p) => p.mediaType === "photo"),
    [projects]
  );
  const liveVideos = useMemo(
    () => projects.filter((p) => (p.mediaType || "video") === "video"),
    [projects]
  );

  const heroPoster = settings.heroPosterUrl || "/showcase/architecture-hero.jpg";

  return (
    <>
      <CinematicCursor />
      <Header />
      <main>
        <section className="hero">
          {settings.heroVideoUrl ? (
            <video
              className="hero-video"
              src={settings.heroVideoUrl}
              poster={heroPoster}
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <img className="hero-photo" src={heroPoster} alt="" aria-hidden="true" />
          )}
          <div className="hero-shade" />
          <div className="hero-grain" aria-hidden="true" />

          <div className="hero-content">
            <div className="hero-badges">
              <span className="eyebrow">
                <i /> PHOTOGRAPHY &amp; VIDEOGRAPHY STUDIO
              </span>
              <span className="discipline-pill">
                <Camera size={12} /> STILLS
              </span>
              <span className="discipline-pill">
                <Film size={12} /> MOTION
              </span>
            </div>

            <h1>
              STILL &amp; <em>CINEMA</em>
              <br />
              THAT SPEAK.
            </h1>

            <div className="hero-bottom">
              <p>
                Bespoke photography &amp; cinematic films shaped with intention.
                <br />
                Weddings, automotive reveals, portraits, and brand stories crafted frame by frame.
              </p>
              <div className="hero-ctas">
                <a href="#photography" className="round-link primary">
                  <Camera size={15} /> EXPLORE PHOTOGRAPHY
                </a>
                <a href="#videography" className="round-link">
                  <Play size={14} /> EXPLORE VIDEOGRAPHY <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
          </div>

          <span className="hero-index">INDIA · AVAILABLE WORLDWIDE</span>
          <span className="hero-scroll">SCROLL TO EXPLORE ↓</span>
        </section>

        <StudioMarquee />

        <section className="craft-band section-wrap" id="craft">
          <div className="craft-grid">
            {STUDIO_CAPABILITIES.map((cap, i) => (
              <article className="craft-card reveal" style={{ "--d": `${i * 80}ms` }} key={cap.code}>
                <div className="craft-top">
                  <span className="eyebrow">
                    <i /> {cap.label}
                  </span>
                  <span className="craft-num">{cap.code}</span>
                </div>
                <h3>{cap.title}</h3>
                <p>{cap.detail}</p>
              </article>
            ))}
          </div>
          <BeforeAfterSlider />
        </section>

        <PhotoShowcase livePhotos={livePhotos} />

        <StudioStatsBar />

        <VideoShowcase
          liveVideos={liveVideos}
          settings={settings}
          onPlayVideo={setSelectedVideo}
          selectedVideoOpen={Boolean(selectedVideo)}
        />

        <section className="packages-section section-wrap" id="packages">
          <div className="section-head reveal">
            <div>
              <span className="eyebrow">
                <i /> 03 / STUDIO PACKAGES
              </span>
              <h2>
                TAILORED <em>COVERAGE.</em>
              </h2>
            </div>
            <div className="section-head-note">
              <p>
                Transparent production tiers designed for intimate portraits, high-impact automotive deliveries, and multi-day weddings.
              </p>
            </div>
          </div>

          <div className="packages-grid">
            {STUDIO_PACKAGES.map((pkg, i) => (
              <article
                className={`package-card reveal${pkg.featured ? " featured" : ""}`}
                style={{ "--d": `${i * 90}ms` }}
                key={pkg.code}
              >
                <div className="package-top">
                  <span className="eyebrow">
                    <i /> {pkg.tag}
                  </span>
                  <span className="craft-num">{pkg.code}</span>
                </div>
                <h3>{pkg.name}</h3>
                <p className="package-summary">{pkg.summary}</p>
                <span className="package-turnaround">{pkg.turnaround}</span>
                <ul className="package-list">
                  {pkg.highlights.map((item) => (
                    <li key={item}>
                      <Check size={14} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={`round-link${pkg.featured ? " primary" : ""}`}
                  onClick={() => selectEnquiryService(pkg.enquiryCategory)}
                >
                  INQUIRE THIS PACKAGE <ArrowUpRight size={15} />
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="testimonials-section section-wrap" aria-label="Client words">
          <div className="testimonials-head reveal">
            <span className="eyebrow">
              <i /> CLIENT STORIES
            </span>
            <h2>
              TRUSTED ON <em>SET &amp; BEYOND.</em>
            </h2>
          </div>
          <div className="testimonials-grid">
            {STUDIO_TESTIMONIALS.map((t, i) => (
              <blockquote className="testimonial-card reveal" style={{ "--d": `${i * 90}ms` }} key={t.author}>
                <Quote size={18} className="testimonial-quote-icon" aria-hidden="true" />
                <p>“{t.quote}”</p>
                <div className="testimonial-author">
                  <b>{t.author}</b>
                  <span>{t.context}</span>
                </div>
              </blockquote>
            ))}
          </div>
        </section>

        <section className="faq-section section-wrap" id="faq">
          <div className="faq-shell">
            <div className="faq-intro reveal">
              <span className="eyebrow">
                <i /> 04 / FREQUENT QUESTIONS
              </span>
              <h2>
                BEFORE WE <em>ROLL.</em>
              </h2>
              <p>Everything you need to know about timelines, destination shoots, and custom coverage.</p>
            </div>
            <div className="faq-list">
              {STUDIO_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div className={`faq-item${isOpen ? " open" : ""}`} key={item.q}>
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <ChevronDown size={16} />
                    </button>
                    <div className="faq-body" aria-hidden={!isOpen}>
                      <div className="faq-body-inner">
                        <p className="faq-answer">{item.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="statement">
          <span className="eyebrow">
            <Sparkles size={12} /> STILLNESS IN MOTION
          </span>
          <p>
            GOOD WORK
            <br />
            LEAVES A <em>FRAME.</em>
          </p>
        </section>

        <section className="contact section-wrap" id="contact">
          <div>
            <span className="eyebrow">
              <i /> 05 / BOOK YOUR SHOOT
            </span>
            <h2>
              HAVE A STORY
              <br />
              TO <em>CAPTURE?</em>
            </h2>
          </div>
          <div className="contact-right">
            <EnquiryForm preselectedCategory={selectedCategory} />
            <div className="links">
              {settings.contactEmail && (
                <a href={`mailto:${settings.contactEmail}`}>
                  {settings.contactEmail} <span>↗</span>
                </a>
              )}
              {settings.whatsappNumber && (
                <a
                  href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WHATSAPP · DIRECT BOOKING <span>↗</span>
                </a>
              )}
              <a href={settings.instagramUrl || DEFAULT_INSTAGRAM} target="_blank" rel="noreferrer">
                INSTAGRAM · @framora_production <span>↗</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <Link to="/" className="brand">
          FRAMORA<span>®</span>
        </Link>
        <span>© {new Date().getFullYear()} FRAMORA PHOTOGRAPHY &amp; VIDEOGRAPHY. ALL RIGHTS RESERVED.</span>
        <Link to="/admin">ADMIN LOGIN</Link>
      </footer>

      <VideoModal
        project={selectedVideo}
        close={() => setSelectedVideo(null)}
        onBookSimilar={selectEnquiryService}
      />
    </>
  );
}

function NotFound() {
  return (
    <>
      <CinematicCursor />
      <Header />
      <main className="not-found-page">
        <div className="not-found-card">
          <span className="eyebrow">
            <i /> 404 · SCENE NOT FOUND
          </span>
          <h1>
            OUT OF <em>FRAME.</em>
          </h1>
          <p>The page you requested does not exist or may have moved.</p>
          <div className="not-found-actions">
            <Link to="/" className="round-link primary">
              RETURN TO STUDIO <ArrowUpRight size={15} />
            </Link>
            <a href="/#photography" className="round-link">
              BROWSE GALLERY
            </a>
          </div>
        </div>
      </main>
    </>
  );
}

export default function App() {
  return (
    <Suspense fallback={<div className="loading-screen">FRAMORA / LOADING</div>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/gallery/:slug" element={<ClientGallery />} />
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
