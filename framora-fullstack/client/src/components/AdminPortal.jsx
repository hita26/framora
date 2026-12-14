import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import {
  ArrowUpRight,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Film,
  Heart,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Play,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { auth, firebaseConfigured } from "../firebase";
import { api, uploadToCloudinary } from "../api";
import { fileToLocalPreviewUrl, localStore } from "../data/localStore";
import { DEFAULT_HERO_SLIDES } from "../data/siteContent";
import { ContentEditor } from "./ContentEditor";
import {
  PHOTO_CATEGORIES,
  VIDEO_CATEGORIES,
  pad,
} from "../data/catalog";

async function uploadMediaFile(file, localMode) {
  return localMode ? fileToLocalPreviewUrl(file) : uploadToCloudinary(file);
}

function MediaDropzone({ label, accept, multiple = false, busy, hint, onFiles }) {
  const [dragging, setDragging] = useState(false);

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    if (busy || !e.dataTransfer?.files?.length) return;
    onFiles(e.dataTransfer.files);
  }

  return (
    <label
      className={`dropzone${dragging ? " dragging" : ""}${busy ? " disabled" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        if (!busy) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <Upload size={16} />
      <div className="dropzone-copy">
        <b>{label}</b>
        <span>{hint}</span>
      </div>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={busy}
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </label>
  );
}

function LiveCardPreview({ form }) {
  const isPhoto = form.mediaType === "photo";
  const previewImage = isPhoto
    ? form.imageUrl || form.thumbnailUrl
    : form.thumbnailUrl;
  const ratioClass = `ratio-${form.aspectRatio || "landscape"}`;

  return (
    <aside className="workbench-preview">
      <div className="preview-header">
        <span className="eyebrow">
          <i /> LIVE CARD PREVIEW
        </span>
        <span className="preview-ratio-tag">{(form.aspectRatio || "landscape").toUpperCase()}</span>
      </div>

      <div className={`preview-stage ${ratioClass}`}>
        {isPhoto ? (
          previewImage ? (
            <img src={previewImage} alt="Preview" />
          ) : (
            <div className="preview-empty">
              <Camera size={26} />
              <span>UPLOAD OR PASTE PHOTO</span>
            </div>
          )
        ) : form.videoUrl && !previewImage ? (
          <video src={form.videoUrl} muted playsInline loop autoPlay />
        ) : previewImage ? (
          <img src={previewImage} alt="Poster preview" />
        ) : (
          <div className="preview-empty">
            <Film size={26} />
            <span>UPLOAD VIDEO &amp; POSTER</span>
          </div>
        )}

        <div className="preview-scrim">
          <div className="preview-top-badges">
            <span className="preview-chip">{isPhoto ? "PHOTOGRAPHY" : "VIDEOGRAPHY"}</span>
            {form.featured && (
              <span className="preview-chip gold">
                <Star size={10} /> FEATURED
              </span>
            )}
          </div>
          <div className="preview-copy">
            <span className="photo-cat">{form.category}</span>
            <h4>{form.title.trim() || "Untitled Studio Frame"}</h4>
            <div className="preview-meta-line">
              {form.location && (
                <span>
                  <MapPin size={11} /> {form.location}
                </span>
              )}
              {form.gearOrFormat && <span>{form.gearOrFormat}</span>}
              {!isPhoto && form.videoUrl && (
                <span className="preview-play-badge">
                  <Play size={10} /> VIDEO READY
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {isPhoto && form.galleryUrls?.length > 0 && (
        <div className="preview-album-note">
          +{form.galleryUrls.length} extra frame{form.galleryUrls.length > 1 ? "s" : ""} in series lightbox
        </div>
      )}
    </aside>
  );
}

function ConfirmDialog({ dialog, onCancel }) {
  useEffect(() => {
    if (!dialog) return;
    const onKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialog, onCancel]);

  if (!dialog) return null;
  return (
    <div className="modal-backdrop confirm-backdrop" onClick={onCancel}>
      <div
        className="confirm-modal"
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <span className="eyebrow">
          <i /> CONFIRM ACTION
        </span>
        <h3 id="confirm-dialog-title">{dialog.title}</h3>
        <p>{dialog.message}</p>
        <div className="confirm-actions">
          <button type="button" className="text-button confirm-cancel" onClick={onCancel}>
            CANCEL
          </button>
          <button
            type="button"
            className="gold-button"
            onClick={() => {
              const run = dialog.onConfirm;
              onCancel();
              run?.();
            }}
          >
            {dialog.confirmLabel || "CONFIRM"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Enquiries({ setNotice, localMode, onCountChange }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [confirmDialog, setConfirmDialog] = useState(null);

  async function load() {
    try {
      const next = localMode ? localStore.getEnquiries() : await api("/enquiries/admin/all", {}, true);
      setItems(next);
      onCountChange?.(next.filter((q) => !q.called).length);
    } catch (e) {
      setNotice(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [localMode]);

  async function mark(q) {
    try {
      if (localMode) {
        localStore.updateEnquiry(q.id, { called: !q.called });
      } else {
        await api(`/enquiries/${q.id}`, { method: "PUT", body: JSON.stringify({ called: !q.called }) }, true);
      }
      await load();
    } catch (e) {
      setNotice(e.message);
    }
  }

  function remove(q) {
    setConfirmDialog({
      title: "Delete enquiry?",
      message: `Remove enquiry from ${q.name} (${q.phone})? This cannot be undone.`,
      confirmLabel: "DELETE ENQUIRY",
      onConfirm: async () => {
        try {
          if (localMode) {
            localStore.deleteEnquiry(q.id);
          } else {
            await api(`/enquiries/${q.id}`, { method: "DELETE" }, true);
          }
          await load();
        } catch (e) {
          setNotice(e.message);
        }
      },
    });
  }

  const fresh = items.filter((q) => !q.called).length;
  const when = (iso) =>
    iso ? new Date(iso).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";

  const filtered = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter === "new" && item.called) return false;
      if (statusFilter === "called" && !item.called) return false;
      if (!qLower) return true;
      return (
        item.name?.toLowerCase().includes(qLower) ||
        item.category?.toLowerCase().includes(qLower) ||
        item.phone?.toLowerCase().includes(qLower)
      );
    });
  }, [items, statusFilter, query]);

  const buildWhatsAppLink = (q) => {
    const digits = String(q.phone || "").replace(/\D/g, "");
    const phone = digits.length === 10 ? `91${digits}` : digits;
    const text = encodeURIComponent(
      `Hi ${q.name}, thanks for enquiring with Framora Studio for ${q.category}. When would be a good time to connect?`
    );
    return `https://wa.me/${phone}?text=${text}`;
  };

  return (
    <>
      <div className="stats">
        <div className="stat">
          <b>{pad(fresh)}</b>
          <span>NEW LEADS</span>
        </div>
        <div className="stat">
          <b>{pad(items.length - fresh)}</b>
          <span>CALLED</span>
        </div>
        <div className="stat">
          <b>{pad(items.length)}</b>
          <span>TOTAL ENQUIRIES</span>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="search-field">
          <Search size={15} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search client name, service, or phone…"
          />
        </div>
        <div className="admin-filter-row">
          <button
            type="button"
            className={`text-button${statusFilter === "all" ? " active-filter" : ""}`}
            onClick={() => setStatusFilter("all")}
          >
            ALL ({items.length})
          </button>
          <button
            type="button"
            className={`text-button${statusFilter === "new" ? " active-filter" : ""}`}
            onClick={() => setStatusFilter("new")}
          >
            NEW ({fresh})
          </button>
          <button
            type="button"
            className={`text-button${statusFilter === "called" ? " active-filter" : ""}`}
            onClick={() => setStatusFilter("called")}
          >
            CALLED ({items.length - fresh})
          </button>
          <button type="button" className="text-button" onClick={load}>
            REFRESH ↻
          </button>
        </div>
      </div>

      <div className="admin-project-list">
        {loading ? (
          <p className="admin-muted-note">Loading enquiries…</p>
        ) : filtered.length ? (
          filtered.map((q) => (
            <div className="admin-project qrow" key={q.id}>
              <div className="admin-project-info">
                <h3>{q.name}</h3>
                <span>
                  Service: {q.category}
                  {q.email ? ` · ${q.email}` : ""}
                  {q.city ? ` · ${q.city}` : ""}
                  {q.shootDate ? ` · ${q.shootDate}` : ""}
                  {q.budget ? ` · ${q.budget}` : ""}
                </span>
                {q.message && <span>Note: {q.message}</span>}
                <span>{when(q.createdAt)}</span>
              </div>
              <span className="q-ph">{q.phone}</span>
              <span className={`publish-state ${q.called ? "live" : "new"}`}>{q.called ? "CALLED" : "NEW"}</span>
              <div className="row-actions">
                <a href={`tel:${q.phone.replace(/\s/g, "")}`} title="Call client">
                  <Phone size={16} />
                </a>
                <a href={buildWhatsAppLink(q)} target="_blank" rel="noreferrer" title="Reply on WhatsApp">
                  <MessageCircle size={16} />
                </a>
                <button type="button" title={q.called ? "Mark as new" : "Mark as called"} onClick={() => mark(q)}>
                  <Check size={17} />
                </button>
                <button type="button" title="Delete enquiry" onClick={() => remove(q)}>
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="admin-muted-note">
            {items.length ? "No enquiries match your filter." : "No enquiries yet. Submissions from your contact form appear here."}
          </p>
        )}
      </div>
      <ConfirmDialog dialog={confirmDialog} onCancel={() => setConfirmDialog(null)} />
    </>
  );
}

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      await api("/projects/admin/all", {}, true);
      onLogin(cred.user);
    } catch (err) {
      await signOut(auth).catch(() => {});
      setError(
        err.message.includes("Access denied")
          ? "This account is not the authorized Framora administrator."
          : "Unable to sign in. Check your credentials and administrator configuration."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <Link to="/" className="brand">
        FRAMORA<span>®</span>
      </Link>
      <form className="login-card" onSubmit={submit}>
        <span className="eyebrow">PRIVATE ACCESS</span>
        <h1>
          ADMIN
          <br />
          <em>PORTAL.</em>
        </h1>
        <label>
          Email address
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error-text">{error}</p>}
        <button className="gold-button" disabled={busy}>
          {busy ? "SIGNING IN…" : "SIGN IN"} <ArrowUpRight size={16} />
        </button>
        <p className="login-note">Authorized administrator only. Registration is disabled.</p>
      </form>
    </div>
  );
}

function ClientGalleriesManager({ setNotice, localMode, setConfirmDialog }) {
  const [galleries, setGalleries] = useState([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    title: "",
    clientName: "",
    slug: "",
    shootDate: "",
    location: "",
    passcode: "",
    photos: [],
  });

  async function load() {
    try {
      const list = localMode ? localStore.getGalleries() : await api("/galleries/admin/all", {}, true);
      setGalleries(Array.isArray(list) ? list : []);
    } catch (e) {
      setNotice(e.message);
    }
  }

  useEffect(() => {
    load();
  }, [localMode]);

  async function addPhotos(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setBusy(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const url = await uploadMediaFile(file, localMode);
        uploaded.push({
          id: `f-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
          title: file.name.replace(/\.[^.]+$/, "").slice(0, 50) || "Studio Frame",
          url,
          favorite: false,
        });
      }
      setForm((f) => ({ ...f, photos: [...f.photos, ...uploaded].slice(0, 80) }));
      setNotice(`${uploaded.length} frame${uploaded.length > 1 ? "s" : ""} added to gallery.`);
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function createGallery(e) {
    e.preventDefault();
    if (!form.photos.length) {
      setNotice("Upload at least one photo for the client gallery.");
      return;
    }
    setBusy(true);
    try {
      const slugBase = (form.slug || `${form.clientName}-${form.title}`)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const payload = { ...form, slug: slugBase };
      if (localMode) {
        localStore.saveGallery(payload);
      } else {
        await api("/galleries", { method: "POST", body: JSON.stringify(payload) }, true);
      }
      setForm({ title: "", clientName: "", slug: "", shootDate: "", location: "", passcode: "", photos: [] });
      await load();
      setNotice(`Client gallery created! Share link: /gallery/${slugBase}`);
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }

  function removeGallery(g) {
    setConfirmDialog({
      title: "Delete client gallery?",
      message: `Remove "${g.title}" for ${g.clientName}?`,
      confirmLabel: "DELETE GALLERY",
      onConfirm: async () => {
        try {
          if (localMode) {
            localStore.deleteGallery(g.id);
          } else {
            await api(`/galleries/${g.id}`, { method: "DELETE" }, true);
          }
          await load();
          setNotice("Client gallery deleted.");
        } catch (e) {
          setNotice(e.message);
        }
      },
    });
  }

  function copyLink(slug) {
    const url = `${window.location.origin}/gallery/${slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setNotice(`Copied link: ${url}`);
  }

  return (
    <>
      <form className="editor-card" onSubmit={createGallery}>
        <div className="editor-heading">
          <div>
            <span className="eyebrow">PRIVATE PROOFING LINKS</span>
            <h2>CREATE CLIENT DELIVERY GALLERY</h2>
          </div>
        </div>
        <div className="form-grid">
          <label>
            Client name
            <input
              value={form.clientName}
              onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))}
              required
              placeholder="e.g. Aarav & Meera"
            />
          </label>
          <label>
            Shoot / Album title
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
              placeholder="e.g. Udaipur Sangeet & Vows"
            />
          </label>
          <label>
            URL slug (optional)
            <input
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              placeholder="e.g. aarav-meera-udaipur"
            />
          </label>
          <label>
            Shoot date (optional)
            <input
              type="date"
              value={form.shootDate}
              onChange={(e) => setForm((f) => ({ ...f, shootDate: e.target.value }))}
            />
          </label>
          <label>
            Location (optional)
            <input
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              placeholder="e.g. Udaipur, Rajasthan"
            />
          </label>
          <label>
            Passcode (optional)
            <input
              value={form.passcode}
              onChange={(e) => setForm((f) => ({ ...f, passcode: e.target.value }))}
              placeholder="Leave blank for open link"
            />
          </label>
          <div className="upload-field wide">
            <span className="field-caption">GALLERY PHOTOS ({form.photos.length} ADDED)</span>
            <MediaDropzone
              label="Drop shoot photos or click to upload"
              hint="Clients can view full-screen & shortlist favorites"
              accept="image/*"
              multiple
              busy={busy}
              onFiles={addPhotos}
            />
            {form.photos.length > 0 && (
              <div className="gallery-chips">
                {form.photos.map((p, idx) => (
                  <span key={p.id} className="gallery-chip">
                    <img src={p.url} alt="" />
                    <button
                      type="button"
                      aria-label="Remove"
                      onClick={() =>
                        setForm((f) => ({ ...f, photos: f.photos.filter((_, i) => i !== idx) }))
                      }
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        <button className="gold-button" disabled={busy}>
          {busy ? "SAVING…" : "CREATE CLIENT GALLERY"} <Plus size={16} />
        </button>
      </form>

      <div className="admin-list-head">
        <h2>
          CLIENT GALLERIES <span>{galleries.length}</span>
        </h2>
      </div>
      <div className="admin-project-list">
        {galleries.map((g) => {
          const favs = (g.photos || []).filter((p) => p.favorite).length;
          return (
            <div className="admin-project" key={g.id}>
              <div className="admin-thumb">
                {g.photos?.[0]?.url ? <img src={g.photos[0].url} alt="" /> : <ImageIcon />}
              </div>
              <div className="admin-project-info">
                <h3>{g.title}</h3>
                <span>
                  {g.clientName} · /gallery/{g.slug} · {(g.photos || []).length} frames ·{" "}
                  <Heart size={11} style={{ verticalAlign: "middle", color: "var(--gold)" }} /> {favs} shortlisted
                </span>
              </div>
              <div className="row-actions">
                <button type="button" title="Copy client link" onClick={() => copyLink(g.slug)}>
                  <Copy size={16} />
                </button>
                <a href={`/gallery/${g.slug}`} target="_blank" rel="noreferrer" title="Open gallery">
                  <ExternalLink size={16} />
                </a>
                <button type="button" title="Delete gallery" onClick={() => removeGallery(g)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

const emptyForm = {
  mediaType: "photo",
  title: "",
  description: "",
  category: PHOTO_CATEGORIES[0],
  videoUrl: "",
  imageUrl: "",
  thumbnailUrl: "",
  galleryUrls: [],
  aspectRatio: "landscape",
  location: "",
  gearOrFormat: "",
  featured: false,
  published: true,
};

function AdminDashboard({ user, localMode = false, onLocalSignOut }) {
  const [projects, setProjects] = useState([]);
  const [pendingEnquiries, setPendingEnquiries] = useState(0);
  const [settings, setSettings] = useState({
    heroVideoUrl: "",
    heroPosterUrl: "",
    heroSlides: [],
    showreelUrl: "",
    studioTagline: "",
    contactEmail: "",
    whatsappNumber: "",
    instagramUrl: "",
    categoryThumbnails: {},
  });
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState("projects");
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [quickEdit, setQuickEdit] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  async function load() {
    if (localMode) {
      setProjects(localStore.getAllProjects());
      setSettings((prev) => ({ ...prev, ...localStore.getSettings() }));
      setPendingEnquiries(localStore.getEnquiries().filter((q) => !q.called).length);
      return;
    }
    const [p, s, eq] = await Promise.all([
      api("/projects/admin/all", {}, true),
      api("/settings"),
      api("/enquiries/admin/all", {}, true).catch(() => []),
    ]);
    setProjects(p);
    setSettings((prev) => ({ ...prev, ...s }));
    setPendingEnquiries(Array.isArray(eq) ? eq.filter((q) => !q.called).length : 0);
  }

  useEffect(() => {
    load().catch((e) => setNotice(e.message));
  }, [localMode]);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function switchDiscipline(nextType) {
    const list = nextType === "photo" ? PHOTO_CATEGORIES : VIDEO_CATEGORIES;
    setForm((f) => ({
      ...f,
      mediaType: nextType,
      category: list.includes(f.category) ? f.category : list[0],
    }));
  }

  async function uploadSingle(file, key) {
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadMediaFile(file, localMode);
      update(key, url);
      setNotice(localMode ? "File loaded into local studio preview." : "Upload complete.");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function uploadGalleryFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setBusy(true);
    try {
      const uploaded = [];
      for (const file of files) {
        uploaded.push(await uploadMediaFile(file, localMode));
      }
      setForm((f) => ({
        ...f,
        galleryUrls: [...(f.galleryUrls || []), ...uploaded].slice(0, 20),
      }));
      setNotice(`${uploaded.length} gallery frame${uploaded.length > 1 ? "s" : ""} added.`);
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveProject(e) {
    e.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const payload = {
        ...form,
        thumbnailUrl: form.thumbnailUrl || (form.mediaType === "photo" ? form.imageUrl : ""),
      };
      if (localMode) {
        localStore.saveProject(payload, editing);
      } else if (editing) {
        await api(`/projects/${editing}`, { method: "PUT", body: JSON.stringify(payload) }, true);
      } else {
        await api("/projects", { method: "POST", body: JSON.stringify(payload) }, true);
      }
      setForm(emptyForm);
      setEditing(null);
      await load();
      setNotice(localMode ? "Saved in local browser preview — live on your homepage." : "Project saved.");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }

  function edit(p) {
    const mediaType = p.mediaType === "photo" ? "photo" : "video";
    setEditing(p.id);
    setForm({
      mediaType,
      title: p.title || "",
      description: p.description || "",
      category: p.category || (mediaType === "photo" ? PHOTO_CATEGORIES[0] : VIDEO_CATEGORIES[0]),
      videoUrl: p.videoUrl || "",
      imageUrl: p.imageUrl || p.thumbnailUrl || "",
      thumbnailUrl: p.thumbnailUrl || "",
      galleryUrls: Array.isArray(p.galleryUrls) ? p.galleryUrls : [],
      aspectRatio: p.aspectRatio || "landscape",
      location: p.location || "",
      gearOrFormat: p.gearOrFormat || "",
      featured: !!p.featured,
      published: !!p.published,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function remove(id) {
    setConfirmDialog({
      title: "Delete project?",
      message: "Remove this project from Framora portfolio? This action cannot be undone.",
      confirmLabel: "DELETE PROJECT",
      onConfirm: async () => {
        try {
          if (localMode) {
            localStore.deleteProject(id);
          } else {
            await api(`/projects/${id}`, { method: "DELETE" }, true);
          }
          await load();
          setNotice("Project deleted.");
        } catch (e) {
          setNotice(e.message);
        }
      },
    });
  }

  async function toggleField(p, field) {
    const nextVal = !p[field];
    try {
      if (localMode) {
        localStore.saveProject({ [field]: nextVal }, p.id);
      } else {
        await api(`/projects/${p.id}`, { method: "PUT", body: JSON.stringify({ [field]: nextVal }) }, true);
      }
      await load();
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function saveQuickEdit(e) {
    e.preventDefault();
    if (!quickEdit?.id) return;
    setBusy(true);
    try {
      const payload = {
        title: quickEdit.title.trim(),
        category: quickEdit.category,
        location: quickEdit.location.trim(),
        gearOrFormat: quickEdit.gearOrFormat.trim(),
        description: quickEdit.description.trim(),
      };
      if (localMode) {
        localStore.saveProject(payload, quickEdit.id);
      } else {
        await api(`/projects/${quickEdit.id}`, { method: "PUT", body: JSON.stringify(payload) }, true);
      }
      setQuickEdit(null);
      await load();
      setNotice("Item details updated.");
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveSettings(e) {
    e.preventDefault();
    setBusy(true);
    try {
      if (localMode) {
        localStore.saveSettings(settings);
      } else {
        await api("/settings", { method: "PUT", body: JSON.stringify(settings) }, true);
      }
      setNotice(localMode ? "Settings saved in local preview." : "Site settings saved.");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }

  const editableHeroSlides =
    Array.isArray(settings.heroSlides) && settings.heroSlides.length
      ? settings.heroSlides
      : DEFAULT_HERO_SLIDES;

  function setHeroSlidesList(updater) {
    setSettings((prev) => {
      const current =
        Array.isArray(prev.heroSlides) && prev.heroSlides.length
          ? prev.heroSlides
          : DEFAULT_HERO_SLIDES.map((s) => ({ ...s }));
      return { ...prev, heroSlides: updater(current) };
    });
  }

  function updateHeroSlide(index, patch) {
    setHeroSlidesList((list) => list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function addHeroSlide() {
    setHeroSlidesList((list) => [
      ...list,
      {
        id: `hero-slide-${Date.now()}`,
        tag: `${pad(list.length + 1)} · FEATURED FRAME`,
        imageUrl: "/showcase/cinema-frame.jpg",
        videoUrl: "",
        titlePrefix: "",
        titleAccent: "",
        titleLine2: "",
        subtitleLine1: "",
        subtitleLine2: "",
      },
    ]);
  }

  function moveHeroSlide(index, delta) {
    setHeroSlidesList((list) => {
      const nextIdx = index + delta;
      if (nextIdx < 0 || nextIdx >= list.length) return list;
      const copy = [...list];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  }

  function removeHeroSlide(index) {
    setHeroSlidesList((list) => list.filter((_, i) => i !== index));
  }

  function resetHeroSlides() {
    setSettings((prev) => ({
      ...prev,
      heroSlides: DEFAULT_HERO_SLIDES.map((s) => ({ ...s })),
    }));
    setNotice("Hero slides reset to studio defaults. Click Save Settings to publish.");
  }

  async function saveContent(nextSiteContent) {
    setBusy(true);
    try {
      const nextSettings = { ...settings, siteContent: nextSiteContent };
      if (localMode) {
        localStore.saveSettings({ siteContent: nextSiteContent });
      } else {
        await api("/settings", { method: "PUT", body: JSON.stringify({ siteContent: nextSiteContent }) }, true);
      }
      setSettings(nextSettings);
      setNotice(localMode ? "Website content saved in local preview." : "Website content published live.");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }

  function handleResetDemo() {
    setConfirmDialog({
      title: "Restore demo showcase?",
      message: "Restore the default curated photo & video showcase items and studio covers?",
      confirmLabel: "RESTORE DEMO",
      onConfirm: () => {
        localStore.resetDemo();
        load();
        setNotice("Curated showcase demo items restored.");
      },
    });
  }

  const photoCount = projects.filter((p) => p.mediaType === "photo").length;
  const videoCount = projects.filter((p) => (p.mediaType || "video") === "video").length;
  const featuredCount = projects.filter((p) => p.featured).length;
  const publishedCount = projects.filter((p) => p.published).length;

  const activeCategoryOptions = form.mediaType === "photo" ? PHOTO_CATEGORIES : VIDEO_CATEGORIES;
  const visibleProjects = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const type = p.mediaType || "video";
      if (filterType !== "all" && type !== filterType) return false;
      if (!qLower) return true;
      return (
        p.title?.toLowerCase().includes(qLower) ||
        p.category?.toLowerCase().includes(qLower) ||
        p.location?.toLowerCase().includes(qLower)
      );
    });
  }, [projects, filterType, searchQuery]);

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="brand">
          FRAMORA<span>®</span>
        </Link>
        <span className="admin-label">CONTROL ROOM</span>
        <button type="button" className={tab === "projects" ? "selected" : ""} onClick={() => setTab("projects")}>
          <LayoutDashboard size={17} /> Portfolio Studio
        </button>
        <button type="button" className={tab === "galleries" ? "selected" : ""} onClick={() => setTab("galleries")}>
          <ImageIcon size={17} /> Client Galleries
        </button>
        <button type="button" className={tab === "content" ? "selected" : ""} onClick={() => setTab("content")}>
          <FileText size={17} /> Website Content
        </button>
        <button type="button" className={tab === "enquiries" ? "selected" : ""} onClick={() => setTab("enquiries")}>
          <Phone size={17} /> Enquiries
          {pendingEnquiries > 0 && <em className="sidebar-badge">{pendingEnquiries}</em>}
        </button>
        <button type="button" className={tab === "settings" ? "selected" : ""} onClick={() => setTab("settings")}>
          <Settings size={17} /> Site settings
        </button>
        <div className="sidebar-bottom">
          <span>{user.email}</span>
          {localMode && (
            <button type="button" onClick={handleResetDemo}>
              <RotateCcw size={15} /> Reset demo data
            </button>
          )}
          <button type="button" onClick={() => (localMode ? onLocalSignOut?.() : signOut(auth))}>
            <LogOut size={16} /> Sign out
          </button>
          <Link to="/">← View live website</Link>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-top">
          <div>
            <span className="eyebrow">
              <i /> FRAMORA / STUDIO CONTROL ROOM
            </span>
            <h1>
              {tab === "projects"
                ? "PORTFOLIO STUDIO"
                : tab === "galleries"
                  ? "CLIENT GALLERIES"
                  : tab === "content"
                    ? "WEBSITE CONTENT"
                    : tab === "enquiries"
                      ? "CLIENT ENQUIRIES"
                      : "SITE SETTINGS"}
            </h1>
          </div>
          <div className="admin-top-actions">
            <span className="admin-status">
              <i /> {localMode ? "LOCAL PREVIEW SESSION" : "ADMIN SESSION ACTIVE"}
            </span>
            <Link to="/" className="admin-view-btn">
              LIVE WEBSITE <ExternalLink size={13} />
            </Link>
          </div>
        </div>

        {notice && (
          <div className="notice">
            <span>
              <Sparkles size={14} /> {notice}
            </span>
            <button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice">
              <X size={15} />
            </button>
          </div>
        )}

        {tab === "enquiries" ? (
          <Enquiries setNotice={setNotice} localMode={localMode} onCountChange={setPendingEnquiries} />
        ) : tab === "galleries" ? (
          <ClientGalleriesManager
            setNotice={setNotice}
            localMode={localMode}
            setConfirmDialog={setConfirmDialog}
          />
        ) : tab === "content" ? (
          <ContentEditor
            settings={settings}
            onSaveContent={saveContent}
            busy={busy}
            setConfirmDialog={setConfirmDialog}
          />
        ) : tab === "projects" ? (
          <>
            <div className="telemetry-grid">
              <div className="telemetry-card">
                <span className="telemetry-label">PHOTOGRAPHY</span>
                <b>{pad(photoCount)}</b>
                <small>Editorial stills &amp; series</small>
              </div>
              <div className="telemetry-card">
                <span className="telemetry-label">VIDEOGRAPHY</span>
                <b>{pad(videoCount)}</b>
                <small>Films &amp; motion reels</small>
              </div>
              <div className="telemetry-card">
                <span className="telemetry-label">PUBLISHED / FEATURED</span>
                <b>
                  {pad(publishedCount)} <em>/ {pad(featuredCount)}★</em>
                </b>
                <small>Live on public portfolio</small>
              </div>
              <button
                type="button"
                className="telemetry-card clickable"
                onClick={() => setTab("enquiries")}
              >
                <span className="telemetry-label">NEW ENQUIRIES</span>
                <b>{pad(pendingEnquiries)}</b>
                <small>Click to open leads →</small>
              </button>
            </div>

            <div className="workbench-shell">
              <form className="editor-card workbench-form" onSubmit={saveProject}>
                <div className="editor-heading">
                  <div>
                    <span className="eyebrow">{editing ? "EDIT ENTRY" : "NEW SHOWCASE ENTRY"}</span>
                    <h2>{editing ? "UPDATE PORTFOLIO WORK" : "PUBLISH PHOTO OR FILM"}</h2>
                  </div>
                  {editing && (
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => {
                        setEditing(null);
                        setForm(emptyForm);
                      }}
                    >
                      CANCEL EDIT
                    </button>
                  )}
                </div>

                <div className="discipline-switch" role="group" aria-label="Select work discipline">
                  <button
                    type="button"
                    className={form.mediaType === "photo" ? "active" : ""}
                    onClick={() => switchDiscipline("photo")}
                  >
                    <Camera size={15} /> PHOTOGRAPHY
                  </button>
                  <button
                    type="button"
                    className={form.mediaType === "video" ? "active" : ""}
                    onClick={() => switchDiscipline("video")}
                  >
                    <Film size={15} /> VIDEOGRAPHY
                  </button>
                </div>

                <div className="form-grid">
                  <label>
                    Project title
                    <input
                      value={form.title}
                      onChange={(e) => update("title", e.target.value)}
                      required
                      placeholder={
                        form.mediaType === "photo"
                          ? "e.g. Royal Courtyard Twilight"
                          : "e.g. Porsche 911 Midnight Delivery"
                      }
                    />
                  </label>

                  <label>
                    Category
                    <select value={form.category} onChange={(e) => update("category", e.target.value)}>
                      {activeCategoryOptions.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Location
                    <input
                      value={form.location}
                      onChange={(e) => update("location", e.target.value)}
                      placeholder="e.g. Udaipur / Ahmedabad"
                    />
                  </label>

                  <label>
                    Camera / Format
                    <input
                      value={form.gearOrFormat}
                      onChange={(e) => update("gearOrFormat", e.target.value)}
                      placeholder={
                        form.mediaType === "photo" ? "e.g. 85mm f/1.4 · Golden Hour" : "e.g. 4K 60fps · Anamorphic"
                      }
                    />
                  </label>

                  <label>
                    Aspect ratio
                    <select value={form.aspectRatio} onChange={(e) => update("aspectRatio", e.target.value)}>
                      <option value="landscape">Landscape (4:3 / 16:9)</option>
                      <option value="portrait">Portrait (3:4 / 9:16)</option>
                      <option value="square">Square (1:1)</option>
                      <option value="cinematic">Cinematic Wide (16:9 Span)</option>
                    </select>
                  </label>

                  <label className="wide">
                    Story / Description
                    <textarea
                      rows="3"
                      value={form.description}
                      onChange={(e) => update("description", e.target.value)}
                      placeholder="Short story or creative brief behind this shoot…"
                    />
                  </label>

                  {form.mediaType === "video" ? (
                    <>
                      <div className="upload-field">
                        <span className="field-caption">VIDEO FILE</span>
                        <MediaDropzone
                          label="Drop video or click to browse"
                          hint="MP4 / MOV · Chunked upload supported"
                          accept="video/*"
                          busy={busy}
                          onFiles={(files) => uploadSingle(files[0], "videoUrl")}
                        />
                        <input
                          value={form.videoUrl}
                          onChange={(e) => update("videoUrl", e.target.value)}
                          placeholder="Or paste video URL"
                          required
                        />
                      </div>

                      <div className="upload-field">
                        <span className="field-caption">POSTER / THUMBNAIL IMAGE</span>
                        <MediaDropzone
                          label="Drop poster image or browse"
                          hint="Recommended 16:9 JPG / PNG / WebP"
                          accept="image/*"
                          busy={busy}
                          onFiles={(files) => uploadSingle(files[0], "thumbnailUrl")}
                        />
                        <input
                          value={form.thumbnailUrl}
                          onChange={(e) => update("thumbnailUrl", e.target.value)}
                          placeholder="Or paste thumbnail URL"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="upload-field">
                        <span className="field-caption">PRIMARY PHOTO</span>
                        <MediaDropzone
                          label="Drop high-res photo or browse"
                          hint="JPG / PNG / WebP"
                          accept="image/*"
                          busy={busy}
                          onFiles={(files) => uploadSingle(files[0], "imageUrl")}
                        />
                        <input
                          value={form.imageUrl}
                          onChange={(e) => update("imageUrl", e.target.value)}
                          placeholder="Or paste high-res photo URL"
                          required
                        />
                      </div>

                      <div className="upload-field">
                        <span className="field-caption">SERIES / ALBUM FRAMES (OPTIONAL)</span>
                        <MediaDropzone
                          label="Drop multiple photos for series"
                          hint="Appears as strip inside Lightbox"
                          accept="image/*"
                          multiple
                          busy={busy}
                          onFiles={uploadGalleryFiles}
                        />
                        {form.galleryUrls.length > 0 && (
                          <div className="gallery-chips">
                            {form.galleryUrls.map((url, idx) => (
                              <span key={`${url}-${idx}`} className="gallery-chip">
                                <img src={url} alt="" />
                                <button
                                  type="button"
                                  aria-label="Remove frame"
                                  onClick={() =>
                                    setForm((f) => ({
                                      ...f,
                                      galleryUrls: f.galleryUrls.filter((_, i) => i !== idx),
                                    }))
                                  }
                                >
                                  <X size={12} />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                <div className="editor-actions">
                  <div className="check-group">
                    <label className="check-label">
                      <input
                        type="checkbox"
                        checked={form.published}
                        onChange={(e) => update("published", e.target.checked)}
                      />
                      Publish live
                    </label>
                    <label className="check-label">
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => update("featured", e.target.checked)}
                      />
                      Feature highlight
                    </label>
                  </div>
                  <button className="gold-button" disabled={busy}>
                    {busy ? "PROCESSING…" : editing ? "SAVE CHANGES" : "PUBLISH WORK"} <Plus size={16} />
                  </button>
                </div>
              </form>

              <LiveCardPreview form={form} />
            </div>

            <div className="admin-list-head">
              <h2>
                PORTFOLIO LIBRARY <span>{visibleProjects.length}</span>
              </h2>
            </div>

            <div className="admin-toolbar">
              <div className="search-field">
                <Search size={15} />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by title, category, or city…"
                />
              </div>
              <div className="admin-filter-row">
                <button
                  type="button"
                  className={`text-button${filterType === "all" ? " active-filter" : ""}`}
                  onClick={() => setFilterType("all")}
                >
                  ALL ({projects.length})
                </button>
                <button
                  type="button"
                  className={`text-button${filterType === "photo" ? " active-filter" : ""}`}
                  onClick={() => setFilterType("photo")}
                >
                  PHOTOGRAPHY ({photoCount})
                </button>
                <button
                  type="button"
                  className={`text-button${filterType === "video" ? " active-filter" : ""}`}
                  onClick={() => setFilterType("video")}
                >
                  VIDEOGRAPHY ({videoCount})
                </button>
                <button type="button" className="text-button" onClick={() => load()}>
                  REFRESH ↻
                </button>
              </div>
            </div>

            <div className="admin-project-list">
              {visibleProjects.length ? (
                visibleProjects.map((p) => {
                  const thumb = p.thumbnailUrl || p.imageUrl;
                  const isPhoto = p.mediaType === "photo";
                  const isQuickEditing = quickEdit?.id === p.id;
                  const cats = isPhoto ? PHOTO_CATEGORIES : VIDEO_CATEGORIES;
                  return (
                    <div className="admin-project-wrap" key={p.id}>
                      <div className="admin-project">
                        <div className="admin-thumb">
                          {thumb ? <img src={thumb} alt="" /> : isPhoto ? <Camera /> : <Film />}
                        </div>
                        <div className="admin-project-info">
                          <div className="admin-row-title">
                            <span className={`discipline-tag ${isPhoto ? "photo" : "video"}`}>
                              {isPhoto ? "PHOTO" : "VIDEO"}
                            </span>
                            <h3>{p.title}</h3>
                            {p.featured && <Star size={13} className="inline-star" />}
                          </div>
                          <span>
                            {p.category}
                            {p.location ? ` · ${p.location}` : ""}
                            {p.gearOrFormat ? ` · ${p.gearOrFormat}` : ""}
                          </span>
                        </div>
                        <span className={`publish-state ${p.published ? "live" : ""}`}>
                          {p.published ? "PUBLISHED" : "DRAFT"}
                        </span>
                        <div className="row-actions">
                          <button
                            type="button"
                            className={p.featured ? "is-featured" : ""}
                            title={p.featured ? "Remove featured" : "Feature on homepage"}
                            onClick={() => toggleField(p, "featured")}
                          >
                            <Star size={16} />
                          </button>
                          <button
                            type="button"
                            title={p.published ? "Unpublish" : "Publish"}
                            onClick={() => toggleField(p, "published")}
                          >
                            {p.published ? <EyeOff size={17} /> : <Eye size={17} />}
                          </button>
                          <button
                            type="button"
                            className={isQuickEditing ? "is-featured" : ""}
                            title="Quick edit text & details"
                            onClick={() =>
                              setQuickEdit(
                                isQuickEditing
                                  ? null
                                  : {
                                      id: p.id,
                                      title: p.title || "",
                                      category: p.category || cats[0],
                                      location: p.location || "",
                                      gearOrFormat: p.gearOrFormat || "",
                                      description: p.description || "",
                                    }
                              )
                            }
                          >
                            <Pencil size={17} />
                          </button>
                          <button type="button" title="Delete" onClick={() => remove(p.id)}>
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>

                      {isQuickEditing && (
                        <form className="inline-quick-edit" onSubmit={saveQuickEdit}>
                          <div className="form-grid">
                            <label>
                              Title
                              <input
                                value={quickEdit.title}
                                onChange={(e) => setQuickEdit((q) => ({ ...q, title: e.target.value }))}
                                required
                              />
                            </label>
                            <label>
                              Category
                              <select
                                value={quickEdit.category}
                                onChange={(e) => setQuickEdit((q) => ({ ...q, category: e.target.value }))}
                              >
                                {cats.map((c) => (
                                  <option key={c}>{c}</option>
                                ))}
                              </select>
                            </label>
                            <label>
                              Location
                              <input
                                value={quickEdit.location}
                                onChange={(e) => setQuickEdit((q) => ({ ...q, location: e.target.value }))}
                              />
                            </label>
                            <label>
                              Camera / Format
                              <input
                                value={quickEdit.gearOrFormat}
                                onChange={(e) => setQuickEdit((q) => ({ ...q, gearOrFormat: e.target.value }))}
                              />
                            </label>
                            <label className="wide">
                              Description
                              <textarea
                                rows="2"
                                value={quickEdit.description}
                                onChange={(e) => setQuickEdit((q) => ({ ...q, description: e.target.value }))}
                              />
                            </label>
                          </div>
                          <div className="inline-quick-actions">
                            <button
                              type="button"
                              className="text-button"
                              onClick={() => {
                                setQuickEdit(null);
                                edit(p);
                              }}
                            >
                              OPEN FULL MEDIA EDITOR ↗
                            </button>
                            <div style={{ display: "flex", gap: 10 }}>
                              <button type="button" className="text-button" onClick={() => setQuickEdit(null)}>
                                CANCEL
                              </button>
                              <button className="gold-button" disabled={busy}>
                                {busy ? "SAVING…" : "SAVE DETAILS"}
                              </button>
                            </div>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="admin-muted-note">No matching projects found.</p>
              )}
            </div>
          </>
        ) : (
          <form className="editor-card settings-form" onSubmit={saveSettings}>
            <span className="eyebrow">PUBLIC WEBSITE CONFIGURATION</span>
            <h2>HERO, CONTACT &amp; VISUAL IDENTITY</h2>

            <div className="settings-hero-preview">
              <div className="hero-preview-frame">
                {settings.heroVideoUrl ? (
                  <video src={settings.heroVideoUrl} poster={settings.heroPosterUrl || undefined} muted loop autoPlay playsInline />
                ) : settings.heroPosterUrl ? (
                  <img src={settings.heroPosterUrl} alt="Hero backdrop" />
                ) : (
                  <div className="preview-empty">
                    <ImageIcon size={24} />
                    <span>NO HERO MEDIA</span>
                  </div>
                )}
              </div>
              <div className="hero-preview-fields">
                <label>
                  Hero background video URL (optional)
                  <input
                    value={settings.heroVideoUrl || ""}
                    onChange={(e) => setSettings((s) => ({ ...s, heroVideoUrl: e.target.value }))}
                    placeholder="Cloudinary MP4 URL"
                  />
                </label>
                <div className="upload-field">
                  <span className="field-caption">HERO BACKDROP PHOTO</span>
                  <MediaDropzone
                    label="Drop hero photo or click to upload"
                    hint="Shown when no video URL is set"
                    accept="image/*"
                    busy={busy}
                    onFiles={(files) => {
                      const file = files[0];
                      if (!file) return;
                      setBusy(true);
                      uploadMediaFile(file, localMode)
                        .then((url) => {
                          setSettings((s) => ({ ...s, heroPosterUrl: url }));
                          setNotice("Hero backdrop updated. Click Save Settings to publish.");
                        })
                        .catch((err) => setNotice(err.message))
                        .finally(() => setBusy(false));
                    }}
                  />
                  <input
                    value={settings.heroPosterUrl || ""}
                    onChange={(e) => setSettings((s) => ({ ...s, heroPosterUrl: e.target.value }))}
                    placeholder="Image URL for hero backdrop"
                  />
                </div>
              </div>
            </div>

            <div className="admin-slides-header">
              <div>
                <span className="eyebrow">ANIMATED HERO CAROUSEL</span>
                <h3>HERO SLIDER FRAMES ({editableHeroSlides.length})</h3>
              </div>
              <div className="admin-slides-actions">
                <button type="button" className="btn-outline" onClick={resetHeroSlides}>
                  <RotateCcw size={14} /> Reset Defaults
                </button>
                <button
                  type="button"
                  className="btn-gold"
                  onClick={addHeroSlide}
                  disabled={editableHeroSlides.length >= 8}
                >
                  <Plus size={14} /> Add Hero Slide
                </button>
              </div>
            </div>

            <div className="admin-slides-list">
              {editableHeroSlides.map((slide, idx) => (
                <div className="admin-slide-card" key={`${slide.id || "slide"}-${idx}`}>
                  <div className="admin-slide-media">
                    <div className="admin-slide-thumb">
                      {slide.videoUrl ? (
                        <video src={slide.videoUrl} poster={slide.imageUrl || undefined} muted loop autoPlay playsInline />
                      ) : slide.imageUrl ? (
                        <img src={slide.imageUrl} alt={`Hero slide ${idx + 1}`} />
                      ) : (
                        <div className="preview-empty">
                          <ImageIcon size={20} />
                        </div>
                      )}
                      <span className="admin-slide-badge">SLIDE {pad(idx + 1)}</span>
                    </div>
                    <MediaDropzone
                      label="Upload slide photo"
                      hint="JPG / PNG / WebP"
                      accept="image/*"
                      busy={busy}
                      onFiles={(files) => {
                        const file = files[0];
                        if (!file) return;
                        setBusy(true);
                        uploadMediaFile(file, localMode)
                          .then((url) => {
                            updateHeroSlide(idx, { imageUrl: url });
                            setNotice(`Slide ${pad(idx + 1)} photo updated. Save Settings to publish.`);
                          })
                          .catch((err) => setNotice(err.message))
                          .finally(() => setBusy(false));
                      }}
                    />
                    <div className="admin-slide-controls">
                      <button
                        type="button"
                        className="icon-button"
                        onClick={() => moveHeroSlide(idx, -1)}
                        disabled={idx === 0}
                        title="Move slide up"
                        aria-label="Move slide up"
                      >
                        <ChevronUp size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-button"
                        onClick={() => moveHeroSlide(idx, 1)}
                        disabled={idx === editableHeroSlides.length - 1}
                        title="Move slide down"
                        aria-label="Move slide down"
                      >
                        <ChevronDown size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-button danger"
                        onClick={() => removeHeroSlide(idx)}
                        disabled={editableHeroSlides.length <= 1}
                        title="Remove slide"
                        aria-label="Remove slide"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="admin-slide-fields">
                    <label>
                      Slide Tag (Badge)
                      <input
                        value={slide.tag || ""}
                        onChange={(e) => updateHeroSlide(idx, { tag: e.target.value })}
                        placeholder="01 · HERITAGE WEDDINGS"
                      />
                    </label>
                    <label className="wide-2">
                      Photo URL
                      <input
                        value={slide.imageUrl || ""}
                        onChange={(e) => updateHeroSlide(idx, { imageUrl: e.target.value })}
                        placeholder="/showcase/wedding-stills.jpg or Cloudinary URL"
                      />
                    </label>
                    <label>
                      Title Prefix (optional)
                      <input
                        value={slide.titlePrefix || ""}
                        onChange={(e) => updateHeroSlide(idx, { titlePrefix: e.target.value })}
                        placeholder="Uses default hero title if blank"
                      />
                    </label>
                    <label>
                      Italic Gold Accent
                      <input
                        value={slide.titleAccent || ""}
                        onChange={(e) => updateHeroSlide(idx, { titleAccent: e.target.value })}
                        placeholder="CINEMA"
                      />
                    </label>
                    <label>
                      Title Line 2
                      <input
                        value={slide.titleLine2 || ""}
                        onChange={(e) => updateHeroSlide(idx, { titleLine2: e.target.value })}
                        placeholder="THAT SPEAK."
                      />
                    </label>
                    <label className="wide-2">
                      Subtitle Line 1 (optional)
                      <input
                        value={slide.subtitleLine1 || ""}
                        onChange={(e) => updateHeroSlide(idx, { subtitleLine1: e.target.value })}
                        placeholder="Leave blank to keep default hero subtitle"
                      />
                    </label>
                    <label>
                      Video MP4 URL (optional)
                      <input
                        value={slide.videoUrl || ""}
                        onChange={(e) => updateHeroSlide(idx, { videoUrl: e.target.value })}
                        placeholder="Cloudinary MP4 URL"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="form-grid" style={{ marginTop: 22 }}>
              <div className="upload-field wide">
                <span className="field-caption">HEADER BRAND LOGO (OPTIONAL CUSTOM PNG/SVG)</span>
                <MediaDropzone
                  label="Drop custom logo or click to upload"
                  hint="Transparent PNG/SVG recommended (default: /framora-logo.png)"
                  accept="image/*"
                  busy={busy}
                  onFiles={(files) => {
                    const file = files[0];
                    if (!file) return;
                    setBusy(true);
                    uploadMediaFile(file, localMode)
                      .then((url) => {
                        setSettings((s) => ({ ...s, logoUrl: url }));
                        setNotice("Logo updated. Click Save Settings to publish.");
                      })
                      .catch((err) => setNotice(err.message))
                      .finally(() => setBusy(false));
                  }}
                />
                <input
                  value={settings.logoUrl || ""}
                  onChange={(e) => setSettings((s) => ({ ...s, logoUrl: e.target.value }))}
                  placeholder="/framora-logo.png or custom image URL"
                />
              </div>
              <label>
                Studio showreel video URL
                <input
                  value={settings.showreelUrl || ""}
                  onChange={(e) => setSettings((s) => ({ ...s, showreelUrl: e.target.value }))}
                  placeholder="Cloudinary showreel MP4 URL"
                />
              </label>
              <label>
                Contact email
                <input
                  type="email"
                  value={settings.contactEmail || ""}
                  onChange={(e) => setSettings((s) => ({ ...s, contactEmail: e.target.value }))}
                  placeholder="hello@framora.in"
                />
              </label>
              <label>
                WhatsApp booking number
                <input
                  value={settings.whatsappNumber || ""}
                  onChange={(e) => setSettings((s) => ({ ...s, whatsappNumber: e.target.value }))}
                  placeholder="919876543210"
                />
              </label>
              <label>
                Instagram URL
                <input
                  value={settings.instagramUrl || ""}
                  onChange={(e) => setSettings((s) => ({ ...s, instagramUrl: e.target.value }))}
                  placeholder="https://instagram.com/framora_production"
                />
              </label>
            </div>

            <section className="category-thumbnail-settings">
              <div className="category-thumbnail-heading">
                <div>
                  <span className="eyebrow">VISUAL IDENTITY / VIDEOGRAPHY COVERS</span>
                  <h3>Category covers</h3>
                  <p>Choose a landscape image for each videography category. These covers appear on your public portfolio.</p>
                </div>
                <span className="thumbnail-count">
                  {VIDEO_CATEGORIES.filter((c) => settings.categoryThumbnails?.[c]).length} / {VIDEO_CATEGORIES.length} ADDED
                </span>
              </div>

              <div className="category-thumbnail-grid">
                {VIDEO_CATEGORIES.map((category, index) => (
                  <article className="category-thumbnail-card" key={category}>
                    <div className="category-thumbnail-image">
                      {settings.categoryThumbnails?.[category] ? (
                        <img src={settings.categoryThumbnails[category]} alt={`${category} cover`} />
                      ) : (
                        <div className="category-thumbnail-empty">
                          <span>{pad(index + 1)}</span>
                          <b>NO COVER IMAGE</b>
                        </div>
                      )}
                      <span className="category-thumbnail-number">{pad(index + 1)}</span>
                    </div>
                    <div className="category-thumbnail-card-footer">
                      <div className="category-thumbnail-name">
                        <b>{category}</b>
                        <span>{settings.categoryThumbnails?.[category] ? "COVER ADDED" : "USING STUDIO DEFAULT"}</span>
                      </div>
                      <label className="thumbnail-upload-button">
                        <Upload size={14} />
                        {settings.categoryThumbnails?.[category] ? "Change" : "Upload"}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={busy}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setBusy(true);
                            try {
                              const url = await uploadMediaFile(file, localMode);
                              setSettings((current) => ({
                                ...current,
                                categoryThumbnails: { ...(current.categoryThumbnails || {}), [category]: url },
                              }));
                              setNotice(`${category} thumbnail uploaded. Click Save Settings to publish.`);
                            } catch (error) {
                              setNotice(error.message);
                            } finally {
                              setBusy(false);
                              e.target.value = "";
                            }
                          }}
                        />
                      </label>
                    </div>
                  </article>
                ))}
              </div>
              <p className="thumbnail-save-hint">
                After uploading or changing covers, click <b>Save Settings</b> below to publish your changes.
              </p>
            </section>

            <button className="gold-button" disabled={busy}>
              SAVE SETTINGS <ArrowUpRight size={16} />
            </button>
          </form>
        )}
      </main>
      <ConfirmDialog dialog={confirmDialog} onCancel={() => setConfirmDialog(null)} />
    </div>
  );
}

export function Admin() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(!firebaseConfigured);
  const [localSession, setLocalSession] = useState(() => localStore.isSignedIn());

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
  }, []);

  if (!firebaseConfigured || !auth) {
    if (localSession) {
      return (
        <AdminDashboard
          user={{ email: "Local Preview Mode" }}
          localMode
          onLocalSignOut={() => {
            localStore.signOut();
            setLocalSession(false);
          }}
        />
      );
    }

    return (
      <div className="login-page">
        <Link to="/" className="brand">
          FRAMORA<span>®</span>
        </Link>
        <div className="login-card">
          <span className="eyebrow">
            <i /> LOCAL STUDIO ACCESS
          </span>
          <h1>
            ADMIN
            <br />
            <em>PORTAL.</em>
          </h1>
          <p className="login-note" style={{ marginTop: 0, marginBottom: 22 }}>
            Open the Framora Studio Control Room to upload photography &amp; videography, preview live cards, customize covers, and manage enquiries.
          </p>
          <button
            type="button"
            className="gold-button"
            onClick={() => {
              localStore.signIn();
              setLocalSession(true);
            }}
          >
            OPEN ADMIN STUDIO <ArrowUpRight size={16} />
          </button>
          <Link to="/" className="text-button" style={{ display: "inline-block", marginTop: 18 }}>
            ← BACK TO WEBSITE
          </Link>
        </div>
      </div>
    );
  }

  if (!authReady) return <div className="loading-screen">FRAMORA / LOADING</div>;
  if (!user) return <AdminLogin onLogin={setUser} />;
  return <AdminDashboard user={user} />;
}
