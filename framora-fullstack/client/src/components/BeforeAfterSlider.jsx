import React, { useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";

const PRESETS = [
  {
    id: "wedding",
    label: "WEDDING FILM GRADE",
    image: "/showcase/wedding-stills.jpg",
    beforeLabel: "CAMERA RAW / LOG",
    afterLabel: "FRAMORA WARM FILM",
    rawFilter: "saturate(0.32) contrast(0.76) brightness(0.95) sepia(0.08)",
  },
  {
    id: "automotive",
    label: "AUTOMOTIVE STUDIO",
    image: "/showcase/automotive-stills.jpg",
    beforeLabel: "UNGRADED STROBE",
    afterLabel: "FRAMORA OBSIDIAN",
    rawFilter: "saturate(0.28) contrast(0.74) brightness(1.06)",
  },
  {
    id: "portrait",
    label: "EDITORIAL PORTRAIT",
    image: "/showcase/portrait-editorial.jpg",
    beforeLabel: "FLAT PROFILE",
    afterLabel: "CHIAROSCURO RETOUCH",
    rawFilter: "saturate(0.38) contrast(0.78) brightness(0.96)",
  },
];

export function BeforeAfterSlider({ copy }) {
  const [presetIdx, setPresetIdx] = useState(0);
  const [pos, setPos] = useState(52);
  const stageRef = useRef(null);
  const draggingRef = useRef(false);

  const customPresets = Array.isArray(copy?.presets) ? copy.presets : [];
  const mergedPresets = PRESETS.map((base, idx) => ({
    ...base,
    ...(customPresets[idx] || {}),
  }));
  const preset = mergedPresets[presetIdx] || mergedPresets[0];
  const eyebrow = copy?.eyebrow || "COLOR SCIENCE & RETOUCHING";
  const headingPrefix = copy?.headingPrefix || "DRAG TO COMPARE";
  const headingAccent = copy?.headingAccent || "RAW vs GRADED.";

  function updateFromClientX(clientX) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.min(96, Math.max(4, Math.round(pct * 10) / 10)));
  }

  return (
    <div className="grade-lab reveal" style={{ "--d": "120ms" }}>
      <div className="grade-lab-head">
        <div>
          <span className="eyebrow">
            <i /> {eyebrow}
          </span>
          <h3>
            {headingPrefix} <em>{headingAccent}</em>
          </h3>
        </div>
        <div className="grade-presets" role="tablist" aria-label="Color grading presets">
          {mergedPresets.map((p, idx) => (
            <button
              type="button"
              key={p.id}
              role="tab"
              aria-selected={presetIdx === idx}
              className={`grade-preset-btn${presetIdx === idx ? " active" : ""}`}
              onClick={() => setPresetIdx(idx)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={stageRef}
        className="grade-stage"
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        <img
          src={preset.image}
          alt={`${preset.label} graded`}
          className="grade-img grade-after"
          draggable={false}
        />

        <div className="grade-before-wrap" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img
            src={preset.image}
            alt={`${preset.label} ungraded`}
            className="grade-img grade-before"
            style={{ filter: preset.rawFilter }}
            draggable={false}
          />
        </div>

        <span className="grade-tag left">{preset.beforeLabel}</span>
        <span className="grade-tag right">{preset.afterLabel}</span>

        <div className="grade-divider" style={{ left: `${pos}%` }} aria-hidden="true">
          <span className="grade-knob">
            <SlidersHorizontal size={14} />
          </span>
        </div>

        <input
          type="range"
          min={4}
          max={96}
          value={pos}
          aria-label="Compare raw and color graded frame"
          className="grade-range-sr"
          onChange={(e) => setPos(Number(e.target.value))}
        />
      </div>
    </div>
  );
}
