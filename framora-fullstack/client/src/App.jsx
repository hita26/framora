import React, { useEffect, useMemo, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { ArrowUpRight, Camera, Film, Play, Sparkles } from "lucide-react";
import { api } from "./api";
import { firebaseConfigured } from "./firebase";
import { localStore } from "./data/localStore";
import {
  DEFAULT_INSTAGRAM,
  ENQUIRY_CATEGORIES,
  STUDIO_CAPABILITIES,
} from "./data/catalog";
import { Header } from "./components/BrandHeader";
import { PhotoShowcase } from "./components/PhotoShowcase";
import { VideoModal, VideoShowcase } from "./components/VideoShowcase";
import { Admin } from "./components/AdminPortal";

function EnquiryForm() {
  const [form, setForm] = useState({ name: "", category: "", phone: "", website: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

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
  const [projects, setProjects] = useState([]);
  const [settings, setSettings] = useState({});
  const [selectedVideo, setSelectedVideo] = useState(null);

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

        <section className="craft-band section-wrap" id="craft">
          <div className="craft-grid">
            {STUDIO_CAPABILITIES.map((cap) => (
              <article className="craft-card" key={cap.code}>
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
        </section>

        <PhotoShowcase livePhotos={livePhotos} />

        <VideoShowcase
          liveVideos={liveVideos}
          settings={settings}
          onPlayVideo={setSelectedVideo}
        />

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
              <i /> 03 / BOOK YOUR SHOOT
            </span>
            <h2>
              HAVE A STORY
              <br />
              TO <em>CAPTURE?</em>
            </h2>
          </div>
          <div className="contact-right">
            <EnquiryForm />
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

      <VideoModal project={selectedVideo} close={() => setSelectedVideo(null)} />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/admin/*" element={<Admin />} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
