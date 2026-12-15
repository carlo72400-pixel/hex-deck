/* HEX DECK v3: Data-Driven Crystal-Clear RAW | FX Before/After Visual Preview Engine
 * Zero new images needed when adding future spells: every spell's `previewSpec` in spells.json
 * composes live filters, before-problem states, occlusion cutouts, and shader overlays automatically.
 */

window.HexPreview = (() => {
  const BASE_PLATE = "./art/plate-base.webp";
  const SUBJECT_CUTOUT = "./art/plate-subject.webp";

  function buildAudioBars(modeClass) {
    let bars = "";
    for (let i = 0; i < 14; i++) {
      bars += `<div class="vp-audio-bar" style="animation-delay:${(i * 0.08).toFixed(2)}s"></div>`;
    }
    return `<div class="vp-audio-viz ${modeClass}">${bars}</div>`;
  }

  function buildOverlay(name, label, useSubject) {
    switch (name) {
      case "halation":
        return `<div class="vp-fx-halation"></div>`;
      case "grain":
        return `<div class="vp-fx-grain"></div>`;
      case "crt":
        return `<div class="vp-fx-crt"></div>`;
      case "starglow":
        return `
          <svg class="vp-fx-starglow" viewBox="0 0 200 150" preserveAspectRatio="none">
            <g stroke="#fff5d6" stroke-linecap="round">
              <line x1="20" y1="6" x2="20" y2="38" stroke-width="1.3" opacity="0.92"/>
              <line x1="4" y1="22" x2="36" y2="22" stroke-width="1.3" opacity="0.92"/>
              <line x1="39" y1="26" x2="39" y2="54" stroke-width="1.1" opacity="0.88"/>
              <line x1="25" y1="40" x2="53" y2="40" stroke-width="1.1" opacity="0.88"/>
              <line x1="96" y1="54" x2="96" y2="74" stroke-width="1" opacity="0.72" stroke="#85e9ff"/>
              <line x1="86" y1="64" x2="106" y2="64" stroke-width="1" opacity="0.72" stroke="#85e9ff"/>
            </g>
          </svg>`;
      case "anamorphic":
        return `<div class="vp-fx-anamorphic"></div>`;
      case "prism":
        return `<div class="vp-fx-prism"></div>`;
      case "pixelsort":
        return `<div class="vp-fx-pixelsort"></div>`;
      case "cassette":
        return `<div class="vp-fx-cassette"></div>`;
      case "text-behind":
        return `<div class="vp-fx-text-behind">${label || "VAMP"}</div>`;
      case "tarantino":
        return `<div class="vp-fx-tarantino">${label || "CHAPTER I"}</div>`;
      case "ransom":
        return `<div class="vp-fx-ransom"><span>H</span><span>E</span><span>X</span><span>!</span></div>`;
      case "yolo":
        return `<div class="vp-fx-yolo"><div class="vp-fx-yolo-tag">${label || "PERSON 0.97"}</div></div>`;
      case "planar-decal":
        return `<div class="vp-fx-planar">${label || "WALL LOCK"}</div>`;
      case "world-3d-title":
        return `<div class="vp-fx-3d-title">${label || "3D TRACK"}</div>`;
      case "clean-vanish":
        return `<div class="vp-fx-vanish-bg"></div>`;
      case "depth-fog":
        return `<div class="vp-fx-depth-fog"></div>`;
      case "clone-split":
        return `<img class="vp-fx-clone" src="${SUBJECT_CUTOUT}" alt="" />`;
      case "cleanup":
        return `<div class="vp-fx-cleanup-patch"></div>`;
      case "halo":
        return `<img class="vp-subject-cutout vp-fx-halo" src="${SUBJECT_CUTOUT}" alt="" />`;
      case "lightwrap":
        return `<img class="vp-subject-cutout vp-fx-lightwrap" src="${SUBJECT_CUTOUT}" alt="" />`;
      case "shutter-ghost":
        return `<img class="vp-fx-ghost" src="${SUBJECT_CUTOUT}" alt="" /><img class="vp-fx-ghost g2" src="${SUBJECT_CUTOUT}" alt="" />`;
      case "whimsy":
        return `<div class="vp-fx-whimsy"></div>`;
      case "shrink-wrap":
        return `<div class="vp-fx-shrink"></div>`;
      case "riso":
        return `<div class="vp-fx-riso"></div>`;
      case "engravings":
        return `<div class="vp-fx-engravings"></div>`;
      case "blend-if":
        return `<div class="vp-fx-blendif">VAMP</div>`;
      case "dodge-burn":
        return `<div class="vp-fx-dodgeburn"></div>`;
      case "freq-sep":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><circle cx="126" cy="64" r="22" fill="none" stroke="#44e8a6" stroke-dasharray="3 2" stroke-width="1.2"/><text x="102" y="96" fill="#44e8a6" font-family="monospace" font-size="7.5">PORES KEPT</text></svg>`;
      case "stacked-hero":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="14" y="18" width="46" height="96" rx="2" fill="rgba(149,72,255,0.22)" stroke="#f3c45f"/><rect x="144" y="28" width="42" height="86" rx="2" fill="rgba(207,35,69,0.25)" stroke="#cf2345"/><rect x="66" y="10" width="72" height="122" rx="2" fill="none" stroke="#f7d27a" stroke-width="1.6"/></svg>`;
      case "rembrandt":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><polygon points="18,16 128,58 98,118" fill="rgba(243,196,95,0.2)"/><circle cx="20" cy="20" r="6" fill="#f7d27a"/><text x="30" y="23" fill="#fff6e6" font-family="monospace" font-size="7.5">45° FAR KEY</text></svg>`;
      case "practical":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><circle cx="22" cy="24" r="16" fill="rgba(255,168,68,0.28)"/><line x1="34" y1="32" x2="115" y2="68" stroke="#ffd58c" stroke-dasharray="3 3" stroke-width="1.4"/></svg>`;
      case "flash":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><circle cx="122" cy="68" r="46" fill="rgba(255,255,255,0.16)"/><path d="M118 14 L128 14 L122 28 L130 28 L116 46 L120 31 L113 31 Z" fill="#fff6e6"/></svg>`;
      case "lens-compress":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="52" y="14" width="118" height="122" fill="none" stroke="#f7d27a" stroke-dasharray="4 3" stroke-width="1.3"/><text x="58" y="26" fill="#f7d27a" font-family="monospace" font-size="8">60MM+ TIGHT</text></svg>`;
      case "ohkubo-cel":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect width="200" height="150" fill="#0d0a16" fill-opacity="0.72"/><circle cx="100" cy="74" r="38" fill="#f4ece0" stroke="#06040b" stroke-width="3.5"/><path d="M100 36 A 38 38 0 0 1 100 112 C 122 92, 122 56, 100 36 Z" fill="#2c1c45"/></svg>`;
      case "pen-ink":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><defs><pattern id="vpH3" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="6" stroke="#cf2345" stroke-width="1.3"/></pattern></defs><rect width="200" height="150" fill="#0d0a16" fill-opacity="0.72"/><circle cx="100" cy="74" r="38" fill="#f4ece0" stroke="#06040b" stroke-width="3"/><path d="M100 36 A 38 38 0 0 1 100 112 C 120 92, 120 56, 100 36 Z" fill="url(#vpH3)"/></svg>`;
      case "inverted-hull":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect width="200" height="150" fill="#0d0a16" fill-opacity="0.72"/><polygon points="100,26 142,114 58,114" fill="#181024" stroke="#f4ece0" stroke-width="7"/><polygon points="100,26 142,114 58,114" fill="#57dcff" fill-opacity="0.32" stroke="#06040b" stroke-width="2.5"/></svg>`;
      case "paper-rip":
        return `<div class="vp-paper-tear"></div>`;
      case "object-wipe":
        return `<div class="vp-object-scene-b"></div><div class="vp-object-pole"></div>`;
      case "film-burn":
        return `<div class="vp-film-burn"></div>`;
      case "xerox":
        return `<div class="vp-xerox"></div>`;
      case "split-panels":
        return `<div style="position:absolute;inset:0;z-index:8;display:grid;grid-template-columns:1fr 1fr 1fr;gap:3px;pointer-events:none;"><div style="border-right:2px solid #06040b;"></div><div style="border-right:2px solid #06040b;"></div><div></div></div>`;
      case "burst-hold":
        return `<div class="vp-timeline-hud"><div class="vp-tl-row"><div class="vp-tl-clip vid" style="flex:1"></div><div class="vp-tl-clip red" style="flex:1"></div><div class="vp-tl-clip vid" style="flex:1"></div><div class="vp-tl-clip gold" style="flex:2.6"></div></div></div>`;
      case "lj-cut":
        return `<div class="vp-timeline-hud"><div class="vp-tl-row"><div class="vp-tl-clip vid" style="flex:1.4"></div><div class="vp-tl-clip gold" style="flex:1.6"></div></div><div class="vp-tl-row"><div class="vp-tl-clip aud" style="flex:1"></div><div class="vp-tl-clip red" style="flex:2"></div></div></div>`;
      case "cold-hook":
        return `<div class="vp-timeline-hud"><div class="vp-tl-row"><div class="vp-tl-clip" style="flex:0.7;background:rgba(255,255,255,0.12);border:1px dashed #cf2345"></div><div class="vp-tl-clip gold" style="flex:2.5"></div></div></div>`;
      case "match-action":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><path d="M24 75 Q 100 35 176 75" fill="none" stroke="#f7d27a" stroke-width="2" stroke-dasharray="5 3"/><circle cx="100" cy="55" r="5" fill="#cf2345"/></svg>`;
      case "beat-switch":
        return `<div class="vp-timeline-hud"><div class="vp-tl-row"><div class="vp-tl-clip vid" style="flex:1.5"></div><div class="vp-tl-clip" style="flex:0.35;background:#000"></div><div class="vp-tl-clip red" style="flex:1.8"></div></div></div>`;
      case "velocity":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150" preserveAspectRatio="none"><path d="M12 118 C 56 118, 68 24, 98 24 C 122 24, 128 96, 188 96" stroke="#f3c45f" stroke-width="2.4" fill="none"/><circle cx="98" cy="24" r="4.5" fill="#cf2345"/><text x="108" y="28" fill="#fff6e6" font-family="monospace" font-size="8">BEAT 40%</text></svg>`;
      case "club-muffle":
        return buildAudioBars("muffle");
      case "bass-stop":
        return buildAudioBars("stopdown");
      case "stem-duck":
        return buildAudioBars("duck");
      case "vortex":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><ellipse cx="100" cy="75" rx="68" ry="38" fill="none" stroke="#57dcff" stroke-dasharray="6 4" transform="rotate(-14 100 75)"/><ellipse cx="100" cy="75" rx="40" ry="22" fill="none" stroke="#f3c45f" transform="rotate(14 100 75)"/></svg>`;
      case "chrome-orbit":
        return `<div class="vp-chrome-ring"></div>`;
      case "card-tunnel":
        return `<div class="vp-tunnel-rings"><div class="vp-tunnel-rect"></div><div class="vp-tunnel-rect"></div><div class="vp-tunnel-rect"></div></div>`;
      case "serif-cinema":
        return `<div class="vp-fx-serif">${label || "VAMPPSYCH"}</div>`;
      case "film-grotesk":
        return `<div class="vp-fx-grotesk"><span>${label || "01 // SAN ANTONIO"}</span><small>35MM · REC</small></div>`;
      case "chrome-type":
        return `<div class="vp-fx-chrome-type">${label || "METAL"}</div>`;
      case "curved-warp":
        return `
          <svg class="vp-svg-overlay" style="z-index:5;" viewBox="0 0 200 150">
            <defs><path id="vpHaloArc" d="M 38,94 A 62,56 0 1,1 168,94" /></defs>
            <text fill="#f7d27a" font-family="Cinzel, serif" font-size="11.5" font-weight="800" letter-spacing="3.5">
              <textPath href="#vpHaloArc" startOffset="50%" text-anchor="middle">${label || "NIGHT SHIFT · VAMPPSYCH"}</textPath>
            </text>
          </svg>`;
      case "env-morph":
        return `<div class="vp-fx-envmorph">${label || "VAMP"}</div>`;
      case "kinetic-lyric":
        return `<div class="vp-fx-kinetic"><span>NO</span><span>PAUSE</span></div>`;
      case "video-text":
        return `<div class="vp-fx-videotext"><span>${label || "0TP"}</span></div>`;
      case "smoke-dissolve":
        return `<div class="vp-fx-smoketext">${label || "MEMORY"}</div>`;
      default:
        return "";
    }
  }

  function renderStage(spells, options = {}) {
    const list = (Array.isArray(spells) ? spells : [spells]).filter(Boolean);
    const interactive = Boolean(options.interactive);
    const splitPct = typeof options.split === "number" ? options.split : 50;

    if (!list.length) {
      return `
        <div class="vp-stage">
          <img class="vp-plate-img" src="${BASE_PLATE}" alt="" loading="lazy" />
        </div>
      `;
    }

    // Aggregate data-driven previewSpecs across 1..3 fused cards!
    const beforeFilters = [];
    const afterFilters = [];
    const tints = [];
    const overlays = [];
    const motionClasses = [];
    let isWipe = false;
    let needsSubject = false;
    let hasDefringeBefore = false;

    for (const sp of list) {
      const spec = sp.previewSpec || { mode: "wipe", overlay: sp.previewType };
      if (spec.mode === "wipe") isWipe = true;
      if (spec.beforeFilter) beforeFilters.push(spec.beforeFilter);
      if (spec.afterFilter) afterFilters.push(spec.afterFilter);
      if (spec.tint) tints.push(spec.tint);
      if (spec.useSubjectCutout) needsSubject = true;
      if (spec.overlay === "defringe") hasDefringeBefore = true;
      if (spec.overlay === "whip") motionClasses.push("fx-whip");
      if (spec.overlay === "zoom-punch") motionClasses.push("fx-zoompunch");
      if (spec.overlay === "luma-burn") motionClasses.push("fx-lumaburn");
      if (spec.overlay === "parallax") motionClasses.push("fx-parallax");
      if (spec.overlay === "dabo-freeze") motionClasses.push("fx-dabo");
      if (spec.overlay) {
        overlays.push(buildOverlay(spec.overlay, spec.label, spec.useSubjectCutout));
      }
    }

    const beforeFilterCSS = beforeFilters.length ? `filter:${beforeFilters.join(" ")};` : "";
    const afterFilterCSS = afterFilters.length ? `filter:${afterFilters.join(" ")};` : "";
    const tintHTML = tints.map((t) => `<div class="vp-tint" style="background:${t};"></div>`).join("");
    const subjectHTML = needsSubject ? `<img class="vp-subject-cutout" src="${SUBJECT_CUTOUT}" alt="" loading="lazy" />` : "";

    // Pure Motion Demo (transitions, pacing, audio, 3D)
    if (!isWipe || list.length === 1 && (list[0].previewSpec?.mode === "motion")) {
      return `
        <div class="vp-stage mode-motion ${motionClasses.join(" ")}">
          <img class="vp-plate-img" src="${BASE_PLATE}" style="${afterFilterCSS}" alt="" loading="lazy" />
          ${tintHTML}
          ${overlays.join("")}
          ${subjectHTML}
          <span class="vp-corner-tag fx">LIVE FX</span>
        </div>
      `;
    }

    // Crystal-Clear RAW | FX Before/After Split-Wipe (with optional interactive drag slider!)
    const modeClass = interactive ? "mode-wipe manual-split" : "mode-wipe auto-sweep";
    return `
      <div class="vp-stage ${modeClass} ${motionClasses.join(" ")}" style="--split:${splitPct}%;">
        <!-- BEFORE / RAW PANE -->
        <div class="vp-pane vp-before-pane">
          <img class="vp-plate-img" src="${BASE_PLATE}" style="${beforeFilterCSS}" alt="" loading="lazy" />
          ${hasDefringeBefore ? `<img class="vp-subject-cutout vp-fx-defringe-before" src="${SUBJECT_CUTOUT}" alt="" />` : ""}
        </div>

        <!-- AFTER / FX PANE -->
        <div class="vp-pane vp-after-pane">
          <img class="vp-plate-img" src="${BASE_PLATE}" style="${afterFilterCSS}" alt="" loading="lazy" />
          ${tintHTML}
          ${overlays.join("")}
          ${subjectHTML}
        </div>

        <span class="vp-corner-tag raw">RAW</span>
        <span class="vp-corner-tag fx">FX</span>
        <div class="vp-wipe-line"><div class="vp-wipe-knob">↔</div></div>
        ${interactive ? `<input class="vp-range-slider" type="range" min="8" max="92" value="${splitPct}" aria-label="Drag to compare Before and After" />` : ""}
      </div>
    `;
  }

  return { renderStage };
})();
