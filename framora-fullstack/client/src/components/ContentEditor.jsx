import React, { useEffect, useState } from "react";
import { ArrowUpRight, Plus, RotateCcw, Trash2 } from "lucide-react";
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from "../data/siteContent";
import { ENQUIRY_CATEGORIES } from "../data/catalog";

const SUB_TABS = [
  { id: "hero", label: "HERO & MARQUEE" },
  { id: "sections", label: "CRAFT, STATS & HEADINGS" },
  { id: "packages", label: "PACKAGES" },
  { id: "social", label: "TESTIMONIALS & FAQ" },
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

  const updateArrayItem = (arrayKey, idx, field, value) => {
    setDraft((prev) => ({
      ...prev,
      [arrayKey]: prev[arrayKey].map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    }));
  };

  const removeArrayItem = (arrayKey, idx) => {
    setDraft((prev) => ({
      ...prev,
      [arrayKey]: prev[arrayKey].filter((_, i) => i !== idx),
    }));
  };

  function handleReset() {
    setConfirmDialog({
      title: "Reset all text content?",
      message: "Restore default copy for Hero, Packages, Testimonials, FAQs, and Headings? Click Save after resetting to publish.",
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
            Nav link 3 (Packages)
            <input value={draft.nav.packages} onChange={(e) => setGroup("nav", "packages", e.target.value)} />
          </label>
          <label>
            Nav link 4 (FAQ)
            <input value={draft.nav.faq} onChange={(e) => setGroup("nav", "faq", e.target.value)} />
          </label>
          <label>
            Nav link 5 (Contact)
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
          <h3 className="cms-subheading">Studio Craft Cards (3 Pillars)</h3>
          {draft.capabilities.map((cap, idx) => (
            <div className="cms-block" key={`${cap.code}-${idx}`}>
              <div className="form-grid">
                <label>
                  Label
                  <input value={cap.label} onChange={(e) => updateArrayItem("capabilities", idx, "label", e.target.value)} />
                </label>
                <label>
                  Title
                  <input value={cap.title} onChange={(e) => updateArrayItem("capabilities", idx, "title", e.target.value)} />
                </label>
                <label className="wide">
                  Description
                  <input value={cap.detail} onChange={(e) => updateArrayItem("capabilities", idx, "detail", e.target.value)} />
                </label>
              </div>
            </div>
          ))}

          <h3 className="cms-subheading">Studio Track Record Stats (4 Metrics)</h3>
          <div className="form-grid">
            {draft.stats.map((st, idx) => (
              <React.Fragment key={idx}>
                <label>
                  Stat {idx + 1} Value
                  <input value={st.value} onChange={(e) => updateArrayItem("stats", idx, "value", e.target.value)} />
                </label>
                <label>
                  Stat {idx + 1} Label
                  <input value={st.label} onChange={(e) => updateArrayItem("stats", idx, "label", e.target.value)} />
                </label>
              </React.Fragment>
            ))}
          </div>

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
            <label>
              Grading slider heading
              <input value={draft.grading.headingPrefix} onChange={(e) => setGroup("grading", "headingPrefix", e.target.value)} />
            </label>
            <label>
              Grading slider italic word
              <input value={draft.grading.headingAccent} onChange={(e) => setGroup("grading", "headingAccent", e.target.value)} />
            </label>
            <label className="wide">
              Footer copyright text
              <input value={draft.footer.copyright} onChange={(e) => setGroup("footer", "copyright", e.target.value)} />
            </label>
          </div>
        </div>
      )}

      {subTab === "packages" && (
        <div className="cms-stack">
          <div className="form-grid">
            <label>
              Packages heading
              <input value={draft.packagesSection.headingPrefix} onChange={(e) => setGroup("packagesSection", "headingPrefix", e.target.value)} />
            </label>
            <label>
              Packages italic word
              <input value={draft.packagesSection.headingAccent} onChange={(e) => setGroup("packagesSection", "headingAccent", e.target.value)} />
            </label>
            <label>
              Package button label
              <input value={draft.packagesSection.ctaLabel} onChange={(e) => setGroup("packagesSection", "ctaLabel", e.target.value)} />
            </label>
            <label className="wide">
              Packages description
              <input value={draft.packagesSection.description} onChange={(e) => setGroup("packagesSection", "description", e.target.value)} />
            </label>
          </div>

          {draft.packages.map((pkg, idx) => (
            <div className="cms-block" key={`${pkg.code}-${idx}`}>
              <div className="cms-block-head">
                <b>PACKAGE {String(idx + 1).padStart(2, "0")}</b>
                <button type="button" className="text-button" onClick={() => removeArrayItem("packages", idx)}>
                  <Trash2 size={13} style={{ verticalAlign: "middle", marginRight: 4 }} /> REMOVE
                </button>
              </div>
              <div className="form-grid">
                <label>
                  Name
                  <input value={pkg.name} onChange={(e) => updateArrayItem("packages", idx, "name", e.target.value)} />
                </label>
                <label>
                  Tag
                  <input value={pkg.tag} onChange={(e) => updateArrayItem("packages", idx, "tag", e.target.value)} />
                </label>
                <label>
                  Turnaround / Price badge
                  <input value={pkg.turnaround} onChange={(e) => updateArrayItem("packages", idx, "turnaround", e.target.value)} />
                </label>
                <label>
                  Pre-selected enquiry service
                  <select
                    value={pkg.enquiryCategory}
                    onChange={(e) => updateArrayItem("packages", idx, "enquiryCategory", e.target.value)}
                  >
                    {ENQUIRY_CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="wide">
                  Summary
                  <input value={pkg.summary} onChange={(e) => updateArrayItem("packages", idx, "summary", e.target.value)} />
                </label>
                <label className="wide">
                  Highlights (one per line)
                  <textarea
                    rows="3"
                    value={(pkg.highlights || []).join("\n")}
                    onChange={(e) =>
                      updateArrayItem(
                        "packages",
                        idx,
                        "highlights",
                        e.target.value.split("\n").map((s) => s.trim()).filter(Boolean)
                      )
                    }
                  />
                </label>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={!!pkg.featured}
                    onChange={(e) => updateArrayItem("packages", idx, "featured", e.target.checked)}
                  />
                  Highlight as featured package
                </label>
              </div>
            </div>
          ))}

          <button
            type="button"
            className="text-button"
            onClick={() =>
              setDraft((prev) => ({
                ...prev,
                packages: [
                  ...prev.packages,
                  {
                    code: String(prev.packages.length + 1).padStart(2, "0"),
                    name: "New Custom Package",
                    tag: "CUSTOM",
                    turnaround: "7 DAYS DELIVERY",
                    summary: "Describe what is included in this shoot tier.",
                    enquiryCategory: ENQUIRY_CATEGORIES[0],
                    highlights: ["Full-day coverage", "Color-graded delivery"],
                    featured: false,
                  },
                ],
              }))
            }
          >
            <Plus size={14} style={{ verticalAlign: "middle", marginRight: 4 }} /> ADD PACKAGE
          </button>
        </div>
      )}

      {subTab === "social" && (
        <div className="cms-stack">
          <h3 className="cms-subheading">Client Testimonials</h3>
          {draft.testimonials.map((t, idx) => (
            <div className="cms-block" key={idx}>
              <div className="cms-block-head">
                <b>TESTIMONIAL {idx + 1}</b>
                <button type="button" className="text-button" onClick={() => removeArrayItem("testimonials", idx)}>
                  <Trash2 size={13} style={{ verticalAlign: "middle", marginRight: 4 }} /> REMOVE
                </button>
              </div>
              <div className="form-grid">
                <label>
                  Client name
                  <input value={t.author} onChange={(e) => updateArrayItem("testimonials", idx, "author", e.target.value)} />
                </label>
                <label>
                  Shoot context / city
                  <input value={t.context} onChange={(e) => updateArrayItem("testimonials", idx, "context", e.target.value)} />
                </label>
                <label className="wide">
                  Quote
                  <textarea rows="2" value={t.quote} onChange={(e) => updateArrayItem("testimonials", idx, "quote", e.target.value)} />
                </label>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="text-button"
            onClick={() =>
              setDraft((prev) => ({
                ...prev,
                testimonials: [
                  ...prev.testimonials,
                  { quote: "Amazing experience!", author: "Client Name", context: "Shoot Type · City" },
                ],
              }))
            }
          >
            <Plus size={14} style={{ verticalAlign: "middle", marginRight: 4 }} /> ADD TESTIMONIAL
          </button>

          <h3 className="cms-subheading" style={{ marginTop: 26 }}>Frequently Asked Questions</h3>
          {draft.faqs.map((f, idx) => (
            <div className="cms-block" key={idx}>
              <div className="cms-block-head">
                <b>FAQ {idx + 1}</b>
                <button type="button" className="text-button" onClick={() => removeArrayItem("faqs", idx)}>
                  <Trash2 size={13} style={{ verticalAlign: "middle", marginRight: 4 }} /> REMOVE
                </button>
              </div>
              <div className="form-grid">
                <label className="wide">
                  Question
                  <input value={f.q} onChange={(e) => updateArrayItem("faqs", idx, "q", e.target.value)} />
                </label>
                <label className="wide">
                  Answer
                  <textarea rows="2" value={f.a} onChange={(e) => updateArrayItem("faqs", idx, "a", e.target.value)} />
                </label>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="text-button"
            onClick={() =>
              setDraft((prev) => ({
                ...prev,
                faqs: [...prev.faqs, { q: "New question?", a: "Answer goes here." }],
              }))
            }
          >
            <Plus size={14} style={{ verticalAlign: "middle", marginRight: 4 }} /> ADD FAQ
          </button>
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
