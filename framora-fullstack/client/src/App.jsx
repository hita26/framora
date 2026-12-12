import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { ArrowUpRight, Camera, Check, ChevronDown, Film, Play, Quote, Sparkles } from "lucide-react";
import { api } from "./api";
import { firebaseConfigured } from "./firebaseConfig";
import { localStore } from "./data/localStore";
import {
  DEFAULT_INSTAGRAM,
  ENQUIRY_CATEGORIES,
} from "./data/catalog";
import { mergeSiteContent } from "./data/siteContent";
import { Header } from "./components/BrandHeader";
import { BeforeAfterSlider } from "./components/BeforeAfterSlider";
import { PhotoShowcase } from "./components/PhotoShowcase";
import { CinematicCursor, StudioMarquee, StudioStatsBar, useHeroParallax, useSmoothScroll } from "./components/StudioMotion";
import { VideoModal, VideoShowcase } from "./components/VideoShowcase";

const ClientGallery = lazy(() =>
  import("./components/ClientGallery").then((m) => ({ default: m.ClientGallery }))
);
const Admin = lazy(() =>
  import("./components/AdminPortal").then((m) => ({ default: m.Admin }))
);

function EnquiryForm({ preselectedCategory = "", formIntro = "", submitLabel = "SEND ENQUIRY ↗" }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    category: preselectedCategory,
    phone: "",
    shootDate: "",
    city: "",
    budget: "",
    message: "",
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
      <p>
        {formIntro ||
          "Tell us whether you need photography, videography, or full coverage. Leave your number and we’ll call you back."}
      </p>
      <div className="enq-row">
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
          EMAIL (OPTIONAL)
          <input
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={120}
          />
        </label>
      </div>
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
      <label>
        PROJECT DETAILS / MESSAGE (OPTIONAL)
        <textarea
          rows="2"
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder="Tell us about your event, location, or deliverables…"
          maxLength={500}
        />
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
        {busy ? "SENDING…" : submitLabel}
      </button>
    </form>
  );
}

function Home() {
  useSmoothScroll();
  const heroMediaRef = useRef(null);
  useHeroParallax(heroMediaRef);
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
  const content = useMemo(() => mergeSiteContent(settings), [settings]);

  return (
    <>
      <CinematicCursor />
      <Header logoUrl={settings.logoUrl} navCopy={content.nav} />
      <main>
        <section className="hero">
          {settings.heroVideoUrl ? (
            <video
              ref={heroMediaRef}
              className="hero-video"
              src={settings.heroVideoUrl}
              poster={heroPoster}
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <img ref={heroMediaRef} className="hero-photo" src={heroPoster} alt="" aria-hidden="true" />
          )}
          <div className="hero-shade" />
          <div className="hero-grain" aria-hidden="true" />

          <div className="hero-content">
            <div className="hero-badges">
              <span className="eyebrow">
                <i /> {content.hero.eyebrow}
              </span>
              <span className="discipline-pill">
                <Camera size={12} /> {content.hero.badgeLeft}
              </span>
              <span className="discipline-pill">
                <Film size={12} /> {content.hero.badgeRight}
              </span>
            </div>

            <h1>
              {content.hero.titlePrefix} <em>{content.hero.titleAccent}</em>
              <br />
              {content.hero.titleLine2}
            </h1>

            <div className="hero-bottom">
              <p>
                {content.hero.subtitleLine1}
                <br />
                {content.hero.subtitleLine2}
              </p>
              <div className="hero-ctas">
                <a href="#photography" className="round-link primary">
                  <Camera size={15} /> {content.hero.primaryCta}
                </a>
                <a href="#videography" className="round-link">
                  <Play size={14} /> {content.hero.secondaryCta} <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
          </div>

          <span className="hero-index">{content.hero.locationLabel}</span>
          <span className="hero-scroll">{content.hero.scrollLabel}</span>
        </section>

        <StudioMarquee items={content.marqueeItems} />

        <section className="craft-band section-wrap" id="craft">
          <div className="craft-grid">
            {content.capabilities.map((cap, i) => (
              <article className="craft-card reveal" style={{ "--d": `${i * 80}ms` }} key={`${cap.code}-${i}`}>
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
          <BeforeAfterSlider copy={content.grading} />
        </section>

        <PhotoShowcase livePhotos={livePhotos} copy={content.photography} />

        <StudioStatsBar stats={content.stats} aboutCopy={content.about} />

        <VideoShowcase
          liveVideos={liveVideos}
          settings={settings}
          onPlayVideo={setSelectedVideo}
          selectedVideoOpen={Boolean(selectedVideo)}
          copy={content.videography}
        />

        <section className="packages-section section-wrap" id="packages">
          <div className="section-head reveal">
            <div>
              <span className="eyebrow">
                <i /> {content.packagesSection.eyebrow}
              </span>
              <h2>
                {content.packagesSection.headingPrefix} <em>{content.packagesSection.headingAccent}</em>
              </h2>
            </div>
            <div className="section-head-note">
              <p>{content.packagesSection.description}</p>
            </div>
          </div>

          <div className="packages-grid">
            {content.packages.map((pkg, i) => (
              <article
                className={`package-card reveal${pkg.featured ? " featured" : ""}`}
                style={{ "--d": `${i * 90}ms` }}
                key={`${pkg.code}-${i}`}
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
                  {(pkg.highlights || []).map((item, idx) => (
                    <li key={`${item}-${idx}`}>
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
                  {content.packagesSection.ctaLabel || "INQUIRE THIS PACKAGE"} <ArrowUpRight size={15} />
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="testimonials-section section-wrap" aria-label="Client words">
          <div className="testimonials-head reveal">
            <span className="eyebrow">
              <i /> {content.testimonialsSection.eyebrow}
            </span>
            <h2>
              {content.testimonialsSection.headingPrefix} <em>{content.testimonialsSection.headingAccent}</em>
            </h2>
          </div>
          <div className="testimonials-grid">
            {content.testimonials.map((t, i) => (
              <blockquote className="testimonial-card reveal" style={{ "--d": `${i * 90}ms` }} key={`${t.author}-${i}`}>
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
                <i /> {content.faqSection.eyebrow}
              </span>
              <h2>
                {content.faqSection.headingPrefix} <em>{content.faqSection.headingAccent}</em>
              </h2>
              <p>{content.faqSection.description}</p>
            </div>
            <div className="faq-list">
              {content.faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div className={`faq-item${isOpen ? " open" : ""}`} key={`${item.q}-${idx}`}>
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
            <Sparkles size={12} /> {content.statement.eyebrow}
          </span>
          <p>
            {content.statement.line1}
            <br />
            {content.statement.line2Prefix} <em>{content.statement.line2Accent}</em>
          </p>
        </section>

        <section className="contact section-wrap" id="contact">
          <div>
            <span className="eyebrow">
              <i /> {content.contact.eyebrow}
            </span>
            <h2>
              {content.contact.headingLine1}
              <br />
              {content.contact.headingPrefix} <em>{content.contact.headingAccent}</em>
            </h2>
          </div>
          <div className="contact-right">
            <EnquiryForm
              preselectedCategory={selectedCategory}
              formIntro={content.contact.formIntro}
              submitLabel={content.contact.submitLabel}
            />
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
        <span>
          © {new Date().getFullYear()} {content.footer.copyright}
        </span>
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
      <Header logoUrl={settings.logoUrl} navCopy={content.nav} />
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
