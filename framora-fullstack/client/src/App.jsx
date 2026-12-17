import React, { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { ArrowUpRight, Camera, Film, Play, Sparkles } from "lucide-react";
import { api } from "./api";
import { firebaseConfigured } from "./firebaseConfig";
import { localStore } from "./data/localStore";
import {
  DEFAULT_INSTAGRAM,
  ENQUIRY_CATEGORIES,
} from "./data/catalog";
import { mergeSiteContent } from "./data/siteContent";
import { Header } from "./components/BrandHeader";
import { HeroSlider } from "./components/HeroSlider";
import { PhotoShowcase } from "./components/PhotoShowcase";
import { CinematicCursor, StudioMarquee, useSmoothScroll } from "./components/StudioMotion";
import { VideoModal } from "./components/VideoShowcase";

const ClientGallery = lazy(() =>
  import("./components/ClientGallery").then((m) => ({ default: m.ClientGallery }))
);
const VideographyPage = lazy(() =>
  import("./components/VideographyPage").then((m) => ({ default: m.VideographyPage }))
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
  const [projects, setProjects] = useState([]);
  const [settings, setSettings] = useState({});
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");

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

  const content = useMemo(() => mergeSiteContent(settings), [settings]);

  return (
    <>
      <CinematicCursor />
      <Header logoUrl={settings.logoUrl} navCopy={content.nav} />
      <main>
        <HeroSlider settings={settings} heroCopy={content.hero} />

        <StudioMarquee items={content.marqueeItems} />

        <section className="motion-spotlight section-wrap" id="videography">
          <div className="spotlight-card reveal">
            <div className="spotlight-copy">
              <span className="eyebrow">
                <i /> {content.videography.eyebrow || "01 / VIDEOGRAPHY & FILMS"}
              </span>
              <h2>
                {content.videography.headingPrefix || "MOTION THAT"}{" "}
                <em>{content.videography.headingAccent || "MOVES YOU."}</em>
              </h2>
              <p>
                Explore 9 curated film folders — Car Delivery, Pre-Wedding, Cinematography, Promotional Reels, and more. Open any folder to watch inside.
              </p>
            </div>
            <div className="spotlight-actions">
              <Link to="/videography" className="round-link primary">
                <Film size={15} /> OPEN VIDEOGRAPHY FOLDERS <ArrowUpRight size={16} />
              </Link>
              {settings.showreelUrl && (
                <button
                  type="button"
                  className="round-link"
                  onClick={() =>
                    setSelectedVideo({
                      id: "studio-showreel",
                      title: "Framora Studio Showreel",
                      category: "Cinematography",
                      videoUrl: settings.showreelUrl,
                      thumbnailUrl: settings.heroPosterUrl || "/showcase/cinema-frame.jpg",
                      description:
                        "Selected motion highlights across weddings, automotive deliveries, and commercial productions.",
                    })
                  }
                >
                  <Play size={14} /> WATCH SHOWREEL
                </button>
              )}
            </div>
          </div>
        </section>

        <PhotoShowcase livePhotos={livePhotos} copy={content.photography} />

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
        <Route path="/videography" element={<VideographyPage />} />
        <Route path="/gallery/:slug" element={<ClientGallery />} />
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
