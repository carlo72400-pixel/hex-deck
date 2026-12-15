/* HEX DECK v4: xxxHOLiC Anime-Layered, Order-Sensitive Sequential Preview Engine
 * - 100% cohesive xxxHOLiC anime plates + pixel-exact Vision foreground cutouts (+ 3D Gothic Relic plate for 3D tab)
 * - True Sequential Node Wrapping (1 · BASE -> 2 · MUTATE -> 3 · FINISH): swapping pedestal order genuinely changes the live render!
 * - Zero new image generations needed when adding future spells via scripts/forge_spell.py.
 */

window.HexPreview = (() => {
  const PLATES = {
    hero: {
      base: "./art/plate-holic-hero.webp",
      subject: "./art/plate-holic-hero-subject.webp",
      pos: "center 24%"
    },
    wall: {
      base: "./art/plate-holic-wall.webp",
      subject: "./art/plate-holic-wall-subject.webp",
      pos: "center 30%"
    },
    stage: {
      base: "./art/plate-holic-stage.webp",
      subject: "./art/plate-holic-stage-subject.webp",
      pos: "center 24%"
    },
    relic3d: {
      base: "./art/plate-3d-relic.webp",
      subject: "",
      pos: "center 38%"
    }
  };

  const WALL_OVERLAYS = new Set([
    "planar-decal",
    "env-morph",
    "world-3d-title",
    "ransom",
    "tarantino",
    "serif-cinema",
    "film-grotesk",
    "kinetic-lyric",
    "smoke-dissolve",
    "video-text",
    "blend-if",
    "cleanup",
    "clean-vanish"
  ]);

  const STAGE_OVERLAYS = new Set([
    "whip",
    "zoom-punch",
    "luma-burn",
    "paper-rip",
    "object-wipe",
    "film-burn",
    "xerox",
    "split-panels",
    "burst-hold",
    "lj-cut",
    "cold-hook",
    "match-action",
    "beat-switch",
    "velocity",
    "club-muffle",
    "bass-stop",
    "stem-duck",
    "dabo-freeze",
    "shutter-ghost",
    "starglow",
    "anamorphic",
    "prism",
    "yolo",
    "vortex",
    "card-tunnel",
    "krokodove",
    "ultranr"
  ]);

  function choosePlate(list) {
    if (!list || !list.length) return PLATES.hero;
    const primary = list[0];
    const allRealms = list.map((s) => s.realm);
    const allOverlays = list.map((s) => s.previewSpec?.overlay || s.previewType || "");

    if (primary.realm === "3d" || allOverlays.includes("usd-hydra")) {
      return PLATES.relic3d;
    }
    if (allOverlays.some((o) => WALL_OVERLAYS.has(o))) {
      return PLATES.wall;
    }
    if (allRealms.includes("text") && !allOverlays.includes("text-behind") && !allOverlays.includes("curved-warp")) {
      return PLATES.wall;
    }
    if (allOverlays.some((o) => STAGE_OVERLAYS.has(o))) {
      return PLATES.stage;
    }
    if (primary.school && /transition|pacing|audio|story|cut/i.test(primary.school)) {
      return PLATES.stage;
    }
    return PLATES.hero;
  }

  function buildAudioBars(modeClass) {
    let bars = "";
    for (let i = 0; i < 14; i++) {
      bars += `<div class="vp-audio-bar" style="animation-delay:${(i * 0.08).toFixed(2)}s"></div>`;
    }
    return `<div class="vp-audio-viz ${modeClass}">${bars}</div>`;
  }

  function buildOverlay(name, label, plate) {
    const sub = plate.subject || PLATES.hero.subject;
    const pos = plate.pos || "center 24%";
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
              <line x1="28" y1="6" x2="28" y2="38" stroke-width="1.3" opacity="0.92"/>
              <line x1="12" y1="22" x2="44" y2="22" stroke-width="1.3" opacity="0.92"/>
              <line x1="68" y1="16" x2="68" y2="44" stroke-width="1.1" opacity="0.88"/>
              <line x1="54" y1="30" x2="82" y2="30" stroke-width="1.1" opacity="0.88"/>
              <line x1="118" y1="48" x2="118" y2="68" stroke-width="1" opacity="0.78" stroke="#85e9ff"/>
              <line x1="108" y1="58" x2="128" y2="58" stroke-width="1" opacity="0.78" stroke="#85e9ff"/>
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
        return `<div class="vp-fx-yolo"><div class="vp-fx-yolo-tag">${label || "SUBJECT 0.98"}</div></div>`;
      case "planar-decal":
        return `<div class="vp-fx-planar">${label || "WALL LOCK"}</div>`;
      case "world-3d-title":
        return `<div class="vp-fx-3d-title">${label || "3D TRACK"}</div>`;
      case "clean-vanish":
        return `<div class="vp-fx-vanish-bg"></div>`;
      case "depth-fog":
        return `<div class="vp-fx-depth-fog"></div>`;
      case "clone-split":
        return sub ? `<img class="vp-fx-clone" src="${sub}" style="object-position:${pos};" alt="" />` : "";
      case "cleanup":
        return `<div class="vp-fx-cleanup-patch"></div>`;
      case "halo":
        return sub ? `<img class="vp-subject-cutout vp-fx-halo" src="${sub}" style="object-position:${pos};" alt="" />` : "";
      case "lightwrap":
        return sub ? `<img class="vp-subject-cutout vp-fx-lightwrap" src="${sub}" style="object-position:${pos};" alt="" />` : "";
      case "shutter-ghost":
        return sub
          ? `<img class="vp-fx-ghost" src="${sub}" style="object-position:${pos};" alt="" /><img class="vp-fx-ghost g2" src="${sub}" style="object-position:${pos};" alt="" />`
          : "";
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
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><circle cx="114" cy="54" r="22" fill="none" stroke="#44e8a6" stroke-dasharray="3 2" stroke-width="1.2"/><text x="90" y="88" fill="#44e8a6" font-family="monospace" font-size="7.5">DETAIL KEPT</text></svg>`;
      case "stacked-hero":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="14" y="18" width="46" height="96" rx="2" fill="rgba(149,72,255,0.22)" stroke="#f3c45f"/><rect x="144" y="28" width="42" height="86" rx="2" fill="rgba(207,35,69,0.25)" stroke="#cf2345"/><rect x="66" y="10" width="72" height="122" rx="2" fill="none" stroke="#f7d27a" stroke-width="1.6"/></svg>`;
      case "rembrandt":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><polygon points="18,16 116,52 92,116" fill="rgba(243,196,95,0.2)"/><circle cx="20" cy="20" r="6" fill="#f7d27a"/><text x="30" y="23" fill="#fff6e6" font-family="monospace" font-size="7.5">45° FAR KEY</text></svg>`;
      case "practical":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><circle cx="28" cy="22" r="16" fill="rgba(255,168,68,0.28)"/><line x1="40" y1="30" x2="112" y2="64" stroke="#ffd58c" stroke-dasharray="3 3" stroke-width="1.4"/></svg>`;
      case "flash":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><circle cx="116" cy="60" r="46" fill="rgba(255,255,255,0.16)"/><path d="M114 12 L124 12 L118 26 L126 26 L112 44 L116 29 L109 29 Z" fill="#fff6e6"/></svg>`;
      case "lens-compress":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="52" y="14" width="118" height="122" fill="none" stroke="#f7d27a" stroke-dasharray="4 3" stroke-width="1.3"/><text x="58" y="26" fill="#f7d27a" font-family="monospace" font-size="8">60MM+ TIGHT</text></svg>`;
      case "ohkubo-cel":
        return `<div class="vp-fx-3d-tag" style="border-color:#f7d27a;color:#f7d27a;">2-TONE CEL · INK</div>`;
      case "pen-ink":
        return `<div class="vp-fx-hatch"></div><div class="vp-fx-3d-tag" style="border-color:#cf2345;color:#ff9ab5;">PEN &amp; INK HATCH</div>`;
      case "inverted-hull":
        return `<div class="vp-fx-3d-tag" style="border-color:#57dcff;color:#9cebff;">OUTLINE HULL · CLEAN</div>`;
      case "krokodove":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 150">
            <g stroke="#57dcff" fill="none" opacity="0.88">
              <circle cx="100" cy="74" r="46" stroke-dasharray="6 4" stroke-width="1.4"/>
              <circle cx="100" cy="74" r="30" stroke="#f7d27a" stroke-width="1.2"/>
              <polygon points="100,22 146,102 54,102" stroke="#cf2345" stroke-width="1.2"/>
            </g>
            <text x="10" y="140" fill="#57dcff" font-family="monospace" font-size="7.5">R21.2 KROKODOVE</text>
          </svg>`;
      case "gen6-colorslice":
        return `<div class="vp-fx-colorslice"><span>R21.2 GEN 6 SLICE</span></div>`;
      case "usd-hydra":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 150">
            <g stroke="rgba(149,72,255,0.62)" stroke-width="0.9">
              <line x1="12" y1="126" x2="188" y2="126"/>
              <line x1="28" y1="112" x2="172" y2="112"/>
              <line x1="48" y1="100" x2="152" y2="100"/>
              <line x1="100" y1="100" x2="100" y2="146"/>
              <line x1="72" y1="100" x2="36" y2="146"/>
              <line x1="128" y1="100" x2="164" y2="146"/>
            </g>
            <text x="10" y="140" fill="#d8b8ff" font-family="monospace" font-size="7.5">USD 25.11 · HYDRA 2</text>
          </svg>`;
      case "ultranr":
        return `<div class="vp-fx-ultranr"><span>ULTRANR · ZERO NOISE</span></div>`;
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

  /* Builds true sequential nested signal-chain layers (Node 1 -> Node 2 -> Node 3)
   * so putting SILVER-GELATIN before REMJET HALATION keeps halation glowing red on B&W,
   * whereas REMJET HALATION before SILVER-GELATIN turns the halation monochrome white-silver!
   */
  function buildSequentialChain(list, plate) {
    let html = `<img class="vp-plate-img" src="${plate.base}" style="object-position:${plate.pos};" alt="" loading="lazy" />`;

    for (const sp of list) {
      const spec = sp.previewSpec || { mode: "wipe", overlay: sp.previewType };
      const filterCSS = spec.afterFilter ? `filter:${spec.afterFilter};` : "";
      const tintHTML = spec.tint ? `<div class="vp-tint" style="background:${spec.tint};"></div>` : "";
      const overlayHTML = spec.overlay ? buildOverlay(spec.overlay, spec.label, plate) : "";
      const subjectHTML = spec.useSubjectCutout && plate.subject
        ? `<img class="vp-subject-cutout" src="${plate.subject}" style="object-position:${plate.pos};" alt="" loading="lazy" />`
        : "";

      html = `
        <div class="vp-node-stage" style="${filterCSS}">
          ${html}
        </div>
        ${tintHTML}
        ${overlayHTML}
        ${subjectHTML}
      `;
    }
    return html;
  }

  function renderStage(spells, options = {}) {
    const list = (Array.isArray(spells) ? spells : [spells]).filter(Boolean);
    const interactive = Boolean(options.interactive);
    const splitPct = typeof options.split === "number" ? options.split : 50;
    const plate = choosePlate(list);

    if (!list.length) {
      return `
        <div class="vp-stage">
          <img class="vp-plate-img" src="${PLATES.hero.base}" style="object-position:${PLATES.hero.pos};" alt="" loading="lazy" />
        </div>
      `;
    }

    const beforeFilters = [];
    const motionClasses = [];
    let isWipe = false;
    let hasDefringeBefore = false;

    for (const sp of list) {
      const spec = sp.previewSpec || { mode: "wipe", overlay: sp.previewType };
      if (spec.mode === "wipe") isWipe = true;
      if (spec.beforeFilter) beforeFilters.push(spec.beforeFilter);
      if (spec.overlay === "defringe") hasDefringeBefore = true;
      if (spec.overlay === "whip") motionClasses.push("fx-whip");
      if (spec.overlay === "zoom-punch") motionClasses.push("fx-zoompunch");
      if (spec.overlay === "luma-burn") motionClasses.push("fx-lumaburn");
      if (spec.overlay === "parallax") motionClasses.push("fx-parallax");
      if (spec.overlay === "dabo-freeze") motionClasses.push("fx-dabo");
    }

    const beforeFilterCSS = beforeFilters.length ? `filter:${beforeFilters.join(" ")};` : "";
    const afterChainHTML = buildSequentialChain(list, plate);

    if (!isWipe || (list.length === 1 && list[0].previewSpec?.mode === "motion")) {
      return `
        <div class="vp-stage mode-motion ${motionClasses.join(" ")}">
          ${afterChainHTML}
          <span class="vp-corner-tag fx">LIVE FX</span>
        </div>
      `;
    }

    // Always manual user-draggable RAW | FX comparison (starts clean at 50%, zero distracting auto-sweep!)
    return `
      <div class="vp-stage mode-wipe manual-split ${motionClasses.join(" ")}" style="--split:${splitPct}%;">
        <div class="vp-pane vp-before-pane">
          <img class="vp-plate-img" src="${plate.base}" style="object-position:${plate.pos};${beforeFilterCSS}" alt="" loading="lazy" />
          ${hasDefringeBefore && plate.subject ? `<img class="vp-subject-cutout vp-fx-defringe-before" src="${plate.subject}" style="object-position:${plate.pos};" alt="" />` : ""}
        </div>

        <div class="vp-pane vp-after-pane">
          ${afterChainHTML}
        </div>

        <span class="vp-corner-tag raw">RAW</span>
        <span class="vp-corner-tag fx">FX</span>
        <div class="vp-wipe-line"><div class="vp-wipe-knob">↔</div></div>
        <input class="vp-range-slider" type="range" min="6" max="94" value="${splitPct}" aria-label="Drag left or right to compare RAW and FX" />
      </div>
    `;
  }

  return { renderStage };
})();
