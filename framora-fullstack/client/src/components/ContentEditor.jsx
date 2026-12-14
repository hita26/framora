import React, { useEffect, useState } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { mergeSiteContent } from "../data/siteContent";

const SUB_TABS = [
  { id: "hero", label: "HERO & MARQUEE" },
  { id: "sections", label: "HEADINGS & COPY" },
];

export function ContentEditor({ settings, onSaveContent, busy, setConfirmDialog }) {
  const [draft, setDraft] = useState(() => mergeSiteContent(settings));
  const [subTab, setSubTab] = useState("hero");

  useEffect(() => {
    setDraft(mergeSiteContent(settings));
  }, [settings]);

  const setGroup = (group, key, value) => {
    setDraft((prev) => ({
      ...prev,
      [group]: { ...prev[group], [key]: value },
    }));
  };

  function handleReset() {
    setConfirmDialog({
      title: "Reset all text content?",
      message: "Restore default copy for Hero, Marquee, and Section Headings? Click Save after resetting to publish.",
      confirmLabel: "RESET TO DEFAULTS",
      onConfirm: () => setDraft(mergeSiteContent({})),
    });
  }

  return (
    <form
      className="editor-card"
      onSubmit={(e) => {
        e.preventDefault();
        onSaveContent(draft);
      }}
    >
      <div className="editor-heading">
        <div>
          <span className="eyebrow">FULL WEBSITE CMS</span>
          <h2>EDIT ALL WEBSITE CONTENT</h2>
        </div>
        <div className="admin-filter-row">
          <button type="button" className="text-button" onClick={handleReset}>
            <RotateCcw size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
            RESET DEFAULTS
          </button>
          <button className="gold-button" disabled={busy}>
            {busy ? "SAVING…" : "SAVE ALL CONTENT"} <ArrowUpRight size={15} />
          </button>
        </div>
      </div>

      <div className="photo-filters" role="tablist" style={{ marginBottom: 24 }}>
        {SUB_TABS.map((t) => (
          <button
            type="button"
            key={t.id}
            role="tab"
            aria-selected={subTab === t.id}
            className={`filter-pill${subTab === t.id ? " active" : ""}`}
            onClick={() => setSubTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === "hero" && (
        <div className="form-grid">
          <label>
            Nav link 1 (Photography)
            <input value={draft.nav.photography} onChange={(e) => setGroup("nav", "photography", e.target.value)} />
          </label>
          <label>
            Nav link 2 (Videography)
            <input value={draft.nav.videography} onChange={(e) => setGroup("nav", "videography", e.target.value)} />
          </label>
          <label>
            Nav link 3 (Contact)
            <input value={draft.nav.contact} onChange={(e) => setGroup("nav", "contact", e.target.value)} />
          </label>
          <label>
            Header CTA button
            <input value={draft.nav.cta} onChange={(e) => setGroup("nav", "cta", e.target.value)} />
          </label>
          <label>
            Hero eyebrow
            <input value={draft.hero.eyebrow} onChange={(e) => setGroup("hero", "eyebrow", e.target.value)} />
          </label>
          <label>
            Location tag (vertical right)
            <input value={draft.hero.locationLabel} onChange={(e) => setGroup("hero", "locationLabel", e.target.value)} />
          </label>
          <label>
            Discipline badge 1
            <input value={draft.hero.badgeLeft} onChange={(e) => setGroup("hero", "badgeLeft", e.target.value)} />
          </label>
          <label>
            Discipline badge 2
            <input value={draft.hero.badgeRight} onChange={(e) => setGroup("hero", "badgeRight", e.target.value)} />
          </label>
          <label>
            Hero headline prefix
            <input value={draft.hero.titlePrefix} onChange={(e) => setGroup("hero", "titlePrefix", e.target.value)} />
          </label>
          <label>
            Hero headline italic gold word
            <input value={draft.hero.titleAccent} onChange={(e) => setGroup("hero", "titleAccent", e.target.value)} />
          </label>
          <label className="wide">
            Hero headline line 2
            <input value={draft.hero.titleLine2} onChange={(e) => setGroup("hero", "titleLine2", e.target.value)} />
          </label>
          <label className="wide">
            Hero subtitle line 1
            <input value={draft.hero.subtitleLine1} onChange={(e) => setGroup("hero", "subtitleLine1", e.target.value)} />
          </label>
          <label className="wide">
            Hero subtitle line 2
            <input value={draft.hero.subtitleLine2} onChange={(e) => setGroup("hero", "subtitleLine2", e.target.value)} />
          </label>
          <label>
            Primary CTA button
            <input value={draft.hero.primaryCta} onChange={(e) => setGroup("hero", "primaryCta", e.target.value)} />
          </label>
          <label>
            Secondary CTA button
            <input value={draft.hero.secondaryCta} onChange={(e) => setGroup("hero", "secondaryCta", e.target.value)} />
          </label>
          <label className="wide">
            Scrolling marquee items (one per line)
            <textarea
              rows="4"
              value={(draft.marqueeItems || []).join("\n")}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  marqueeItems: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                }))
              }
            />
          </label>
        </div>
      )}

      {subTab === "sections" && (
        <div className="cms-stack">
          <h3 className="cms-subheading">Section Headings &amp; Footer</h3>
          <div className="form-grid">
            <label>
              Photography heading
              <input value={draft.photography.headingPrefix} onChange={(e) => setGroup("photography", "headingPrefix", e.target.value)} />
            </label>
            <label>
              Photography italic word
              <input value={draft.photography.headingAccent} onChange={(e) => setGroup("photography", "headingAccent", e.target.value)} />
            </label>
            <label className="wide">
              Photography description
              <input value={draft.photography.description} onChange={(e) => setGroup("photography", "description", e.target.value)} />
            </label>
            <label>
              Videography heading
              <input value={draft.videography.headingPrefix} onChange={(e) => setGroup("videography", "headingPrefix", e.target.value)} />
            </label>
            <label>
              Videography italic word
              <input value={draft.videography.headingAccent} onChange={(e) => setGroup("videography", "headingAccent", e.target.value)} />
            </label>
            <label>
              Statement line 1
              <input value={draft.statement.line1} onChange={(e) => setGroup("statement", "line1", e.target.value)} />
            </label>
            <label>
              Statement italic word
              <input value={draft.statement.line2Accent} onChange={(e) => setGroup("statement", "line2Accent", e.target.value)} />
            </label>
            <label>
              Contact heading line 1
              <input value={draft.contact.headingLine1} onChange={(e) => setGroup("contact", "headingLine1", e.target.value)} />
            </label>
            <label>
              Contact italic word
              <input value={draft.contact.headingAccent} onChange={(e) => setGroup("contact", "headingAccent", e.target.value)} />
            </label>
            <label className="wide">
              Contact form intro
              <input value={draft.contact.formIntro} onChange={(e) => setGroup("contact", "formIntro", e.target.value)} />
            </label>
            <label>
              Contact submit button
              <input value={draft.contact.submitLabel} onChange={(e) => setGroup("contact", "submitLabel", e.target.value)} />
            </label>
            <label className="wide">
              Footer copyright text
              <input value={draft.footer.copyright} onChange={(e) => setGroup("footer", "copyright", e.target.value)} />
            </label>
          </div>
        </div>
      )}

      <div style={{ marginTop: 24 }}>
        <button className="gold-button" disabled={busy}>
          {busy ? "SAVING…" : "SAVE ALL CONTENT"} <ArrowUpRight size={16} />
        </button>
      </div>
    </form>
  );
}
