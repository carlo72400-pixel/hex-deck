/* HEX DECK v4: xxxHOLiC Anime-Layered, Order-Sensitive Sequential Preview Engine
 * - 100% cohesive xxxHOLiC anime plates + pixel-exact Vision foreground cutouts (+ 3D Gothic Relic plate for 3D tab)
 * - True Sequential Node Wrapping (1 · BASE -> 2 · MUTATE -> 3 · FINISH): swapping pedestal order genuinely changes the live render!
 * - Zero new image generations needed when adding future spells via scripts/forge_spell.py.
 */

window.HexPreview = (() => {
  let customPlate = null; // { url, label, source, forceAll }

  function setCustomPlate(plate) {
    if (!plate || !plate.url) {
      customPlate = null;
      return null;
    }
    customPlate = {
      url: String(plate.url),
      label: String(plate.label || "MY SHOT"),
      source: String(plate.source || "board"),
      forceAll: Boolean(plate.forceAll)
    };
    return customPlate;
  }

  function getCustomPlate() {
    return customPlate;
  }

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
      base: "./art/plate-holic-3dstage.webp",
      subject: "",
      pos: "center 40%"
    },
    stage3d: {
      base: "./art/plate-holic-3dstage.webp",
      subject: "",
      pos: "center 40%"
    },
    words: {
      base: "./art/plate-holic-words.webp",
      subject: "",
      pos: "center 45%"
    },
    music: {
      base: "./art/plate-holic-music.webp",
      subject: "",
      pos: "center 42%"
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
    "clean-vanish",
    "type-blackletter",
    "type-y2k-tribal",
    "type-anamorphic-credits",
    "type-curtain-reveal",
    "type-terminal",
    "type-floor-decal",
    "type-cylinder-wrap",
    "type-glass-refract",
    "type-foil-emboss",
    "type-riso-headline",
    "type-zine-tape",
    "type-mask-wipe",
    "type-fog-fade",
    "type-chapter-num",
    "type-swiss-grid",
    "type-neon-sign",
    "type-halftone-dot",
    "type-katakana-bar",
    "type-ribbon-wave",
    "type-slice-glitch",
    "type-stamp-ink",
    "type-diff-invert",
    "type-countdown",
    "type-polaroid-scribble",
    "type-metal-sigil",
    "type-quiet-slate",
    "type-melting-liquify",
    "type-gothic-orbital",
    "type-relic-cross",
    "type-perspective-recede",
    "type-acid-outline",
    "type-kinetic-mask",
    "type-ascii-block",
    "type-wing-backing"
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
    "ultranr",
    "fisheye-vignette",
    "wide-glow",
    "strobe-beat",
    "multicam-quad",
    "split-duel",
    "demo-disc",
    "vhs-osd",
    "rewind-hud",
    "telop-punch",
    "hard-title-card",
    "evidence-board",
    "type-karaoke-bounce",
    "type-crt-sub"
  ]);

  function choosePlate(list) {
    if (!list || !list.length) {
      return customPlate ? { base: customPlate.url, subject: "", pos: "center center", isLive: true } : PLATES.hero;
    }
    const primary = list[0];
    const allRealms = list.map((s) => s.realm);
    const allOverlays = list.map((s) => s.previewSpec?.overlay || s.previewType || "");

    if (primary.realm === "words" || allOverlays.includes("words-diff")) {
      return customPlate && customPlate.forceAll
        ? { base: customPlate.url, subject: "", pos: "center center", isLive: true }
        : PLATES.words;
    }
    if (primary.realm === "music" || allOverlays.includes("music-wave")) {
      return customPlate && customPlate.forceAll
        ? { base: customPlate.url, subject: "", pos: "center center", isLive: true }
        : PLATES.music;
    }
    if (customPlate && customPlate.url) {
      return { base: customPlate.url, subject: "", pos: "center center", isLive: true };
    }
    if (primary.realm === "3d" || allOverlays.includes("usd-hydra")) {
      return PLATES.stage3d;
    }
    if (primary.previewSpec?.plate && PLATES[primary.previewSpec.plate]) {
      return PLATES[primary.previewSpec.plate];
    }
    if (allOverlays.some((o) => WALL_OVERLAYS.has(o))) {
      return PLATES.wall;
    }
    if (allRealms.includes("text") && !allOverlays.includes("text-behind") && !allOverlays.includes("curved-warp") && !allOverlays.includes("type-char-card") && !allOverlays.includes("type-prop-callout")) {
      return PLATES.wall;
    }
    if (allOverlays.some((o) => STAGE_OVERLAYS.has(o))) {
      return PLATES.stage;
    }
    if (primary.school && /transition|pacing|audio|story|cut|music video|tv|internet/i.test(primary.school)) {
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

  function escapePreviewText(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildWordsPane(spec, isAfter) {
    const tag = escapePreviewText(isAfter ? (spec.afterTag || "CAST") : (spec.beforeTag || "RAW DRAFT"));
    const body = escapePreviewText(isAfter ? (spec.afterText || "") : (spec.beforeText || ""));
    const styleCls = isAfter ? `style-${spec.afterStyle || "minimal"}` : "";
    return `
      <div class="vp-words-card ${isAfter ? "is-after" : "is-before"} ${styleCls}">
        <span class="vp-words-pill">${tag}</span>
        <div class="vp-words-body">${body}</div>
      </div>
    `;
  }

  function buildMusicPane(spec, isAfter) {
    const tag = escapePreviewText(isAfter ? (spec.afterTag || "MIX") : (spec.beforeTag || "RAW AUDIO"));
    const cue = escapePreviewText(isAfter ? (spec.afterCue || "") : (spec.beforeCue || ""));
    const bpm = escapePreviewText(isAfter ? (spec.bpm || "SYNC") : "FLAT");
    const waveCls = isAfter ? `wave-${spec.waveStyle || "mix"}` : "";
    const bars = isAfter
      ? (Array.isArray(spec.eqBars) && spec.eqBars.length ? spec.eqBars : [50, 75, 90, 62, 84, 96, 70, 58, 88, 76, 64, 48])
      : [32, 36, 30, 34, 32, 38, 30, 34, 32, 36, 30, 28];
    const eqHTML = bars.slice(0, 12).map((h) => `<span class="vp-music-eq-bar" style="height:${Math.max(8, Math.min(100, Number(h) || 20))}%"></span>`).join("");
    return `
      <div class="vp-music-card ${isAfter ? "is-after" : "is-before"} ${waveCls}">
        <div class="vp-music-top">
          <span class="vp-music-pill">${tag}</span>
          <span class="vp-music-bpm">${bpm}</span>
        </div>
        <div class="vp-music-eq">${eqHTML}</div>
        <div class="vp-music-cue">${cue}</div>
      </div>
    `;
  }

  function buildOverlay(name, label, plate, spec) {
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
      /* === EDIT STYLES & GRAMMARS === */
      case "fisheye-vignette":
        return `<div class="vp-fx-fisheye"></div><div class="vp-fx-badge-br">${label || "VX1000 FISHEYE"}</div>`;
      case "wide-glow":
        return `<div class="vp-fx-wideglow"></div><div class="vp-fx-badge-br">${label || "90s WIDE GLOW"}</div>`;
      case "symmetry-guides":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><line x1="100" y1="8" x2="100" y2="142" stroke="#f7d27a" stroke-dasharray="4 3" stroke-width="1.1"/><line x1="20" y1="75" x2="180" y2="75" stroke="rgba(247,210,122,0.45)" stroke-width="0.8"/><circle cx="100" cy="75" r="8" fill="none" stroke="#f7d27a" stroke-width="1.1"/><text x="10" y="140" fill="#f7d27a" font-family="monospace" font-size="7.5">${label || "CENTER SYMMETRY"}</text></svg>`;
      case "strobe-beat":
        return `<div class="vp-fx-strobe"></div><div class="vp-fx-badge-br">${label || "BEAT PULSE"}</div>`;
      case "frame-thirds":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><g stroke="rgba(247,210,122,0.55)" stroke-width="0.8"><line x1="66.6" y1="0" x2="66.6" y2="150"/><line x1="133.3" y1="0" x2="133.3" y2="150"/><line x1="0" y1="50" x2="200" y2="50"/><line x1="0" y1="100" x2="200" y2="100"/></g><circle cx="133.3" cy="50" r="4" fill="#cf2345"/><text x="8" y="142" fill="#f7d27a" font-family="monospace" font-size="7.5">${label || "RULE OF THIRDS"}</text></svg>`;
      case "telop-punch":
        return `<div class="vp-fx-telop">${label || "衝撃 // PUNCH!"}</div>`;
      case "hard-title-card":
        return `<div class="vp-fx-eva-card">${label || "EPISODE 01 : VAMP"}</div>`;
      case "multicam-quad":
        return `<div class="vp-fx-quad"><span>CAM A</span><span>CAM B</span><span>CROWD</span><span>TIGHT</span></div>`;
      case "split-duel":
        return `<div class="vp-fx-duel"><span>A</span><span>B</span></div>`;
      case "evidence-board":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><line x1="22" y1="26" x2="112" y2="54" stroke="#cf2345" stroke-width="1.4"/><line x1="112" y1="54" x2="174" y2="30" stroke="#cf2345" stroke-width="1.4"/><circle cx="22" cy="26" r="3.5" fill="#f7d27a"/><circle cx="174" cy="30" r="3.5" fill="#f7d27a"/><rect x="8" y="124" width="76" height="16" rx="2" fill="rgba(8,6,14,0.88)" stroke="#cf2345"/><text x="14" y="135" fill="#fff6e6" font-family="monospace" font-size="7">${label || "EXHIBIT 04"}</text></svg>`;
      case "demo-disc":
        return `<div class="vp-fx-demodisc"><span>${label || "DISC 01 // DEMO"}</span><small>60HZ</small></div>`;
      case "vhs-osd":
        return `<div class="vp-fx-vhs-osd"><span>PLAY ►</span><small>${label || "DEC 14 2006  SP"}</small></div>`;
      case "rewind-hud":
        return `<div class="vp-fx-rewind">◄◄ REW 4X · ${label || "COLD OPEN"}</div>`;
      case "stinger-tag":
        return `<div class="vp-fx-stinger">${label || "AFTER CREDITS"}</div>`;
      /* === TEXT & TYPE PREVIEWS === */
      case "type-blackletter":
        return `<div class="vp-fx-blackletter">${label || "SANCTUARY"}</div>`;
      case "type-y2k-tribal":
        return `<div class="vp-fx-y2ktribal"><span>✦</span>${label || "CYBER"}<span>✦</span></div>`;
      case "type-crt-sub":
        return `<div class="vp-fx-crtsub">${label || "no turning back tonight."}</div>`;
      case "type-anamorphic-credits":
        return `<div class="vp-fx-anacredits"><small>A FILM BY</small><b>${label || "VAMPPSYCH"}</b></div>`;
      case "type-curtain-reveal":
        return `<div class="vp-fx-curtain"><span>${label || "REVEAL"}</span></div>`;
      case "type-terminal":
        return `<div class="vp-fx-terminal">&gt; ${label || "EXEC_VAMP"}<span class="vp-cursor">_</span></div>`;
      case "type-floor-decal":
        return `<div class="vp-fx-floordecal">${label || "STREET LEVEL"}</div>`;
      case "type-cylinder-wrap":
        return `<div class="vp-fx-cylwrap">${label || "WRAPPED"}</div>`;
      case "type-glass-refract":
        return `<div class="vp-fx-glassrefract">${label || "GLASS"}</div>`;
      case "type-foil-emboss":
        return `<div class="vp-fx-foilemboss">${label || "RELIQUARY"}</div>`;
      case "type-riso-headline":
        return `<div class="vp-fx-risohead" data-txt="${label || "0FF PRINT"}">${label || "0FF PRINT"}</div>`;
      case "type-zine-tape":
        return `<div class="vp-fx-zinetape"><span>${label || "ISSUE 04"}</span></div>`;
      case "type-mask-wipe":
        return `<div class="vp-fx-maskwipe"><span>${label || "PASS-BY"}</span></div>`;
      case "type-fog-fade":
        return `<div class="vp-fx-fogfade">${label || "DISTANT"}</div>`;
      case "type-prop-callout":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><circle cx="52" cy="96" r="4" fill="#44e8a6"/><polyline points="52,96 28,124 88,124" fill="none" stroke="#44e8a6" stroke-width="1.2"/><text x="30" y="120" fill="#88f7ca" font-family="monospace" font-size="7.5">${label || "PROP LOCK"}</text></svg>`;
      case "type-char-card":
        return `<div class="vp-fx-charcard"><b>${label || "CAST 01"}</b><small>PROTAGONIST</small></div>`;
      case "type-chapter-num":
        return `<div class="vp-fx-chapnum">${label || "CHAPTER IV"}</div>`;
      case "type-swiss-grid":
        return `<div class="vp-fx-swiss"><b>${label || "SAN ANTONIO"}</b><span>29.42° N // 0TP</span></div>`;
      case "type-neon-sign":
        return `<div class="vp-fx-neonsign">${label || "OPEN LATE"}</div>`;
      case "type-halftone-dot":
        return `<div class="vp-fx-halftonetype">${label || "PRESS"}</div>`;
      case "type-katakana-bar":
        return `<div class="vp-fx-katakana">${label || "ヴァンプ 01"}</div>`;
      case "type-ribbon-wave":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><defs><path id="vpWavePath" d="M 14,34 Q 58,14 100,32 T 186,28" /></defs><text fill="#f7d27a" font-family="Cinzel, serif" font-size="10.5" font-weight="800" letter-spacing="2.4"><textPath href="#vpWavePath" startOffset="50%" text-anchor="middle">${label || "RIBBON FLOW TYPE"}</textPath></text></svg>`;
      case "type-slice-glitch":
        return `<div class="vp-fx-sliceglitch"><span>${label || "SLICED"}</span><span>${label || "SLICED"}</span></div>`;
      case "type-stamp-ink":
        return `<div class="vp-fx-stampink">${label || "APPROVED"}</div>`;
      case "type-diff-invert":
        return `<div class="vp-fx-diffinvert">${label || "INVERT"}</div>`;
      case "type-countdown":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><circle cx="34" cy="34" r="18" fill="none" stroke="#f7d27a" stroke-width="1.3"/><line x1="16" y1="34" x2="52" y2="34" stroke="rgba(247,210,122,0.55)"/><line x1="34" y1="16" x2="34" y2="52" stroke="rgba(247,210,122,0.55)"/><text x="29" y="39" fill="#fff6e6" font-family="monospace" font-size="14" font-weight="800">3</text></svg>`;
      case "type-polaroid-scribble":
        return `<div class="vp-fx-polaroid-txt">${label || "dec 14 · late night"}</div>`;
      case "type-metal-sigil":
        return `<div class="vp-fx-metalsigil">⟐ ${label || "VAMPPSYCH"} ⟐</div>`;
      case "type-karaoke-bounce":
        return `<div class="vp-fx-karaoke"><b>DROP</b> <span>THE BASS</span></div>`;
      case "type-quiet-slate":
        return `<div class="vp-fx-quietslate">${label || "FIN."}</div>`;
      /* === PHOTO & PS PREVIEWS === */
      case "photo-sprocket":
        return `<div class="vp-fx-sprocket"></div><div class="vp-fx-badge-br">${label || "35MM SHEET"}</div>`;
      case "photo-polaroid":
        return `<div class="vp-fx-polaroid-frame"><span>${label || "POLAROID LIFT"}</span></div>`;
      case "photo-torn-collage":
        return `<div class="vp-fx-torn"></div>`;
      case "photo-mylar-wrap":
        return `<div class="vp-fx-mylar"></div>`;
      case "photo-scanner-smear":
        return `<div class="vp-fx-scanner"></div>`;
      case "photo-cmyk-plate":
        return `<div class="vp-fx-cmyk"></div><div class="vp-fx-badge-br">${label || "CMYK OFFSET"}</div>`;
      case "photo-halftone-duotone":
        return `<div class="vp-fx-duotone"></div>`;
      case "photo-vignette-tunnel":
        return `<div class="vp-fx-vigtunnel"></div>`;
      case "photo-carousel-split":
        return `<div class="vp-fx-carousel3"><span>1</span><span>2</span><span>3</span></div>`;
      case "photo-contact-shadow":
        return `<div class="vp-fx-contactshadow"></div><div class="vp-fx-badge-br">${label || "CONTACT SHADOW"}</div>`;
      case "photo-ring-catch":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><circle cx="100" cy="64" r="34" fill="none" stroke="rgba(255,255,255,0.62)" stroke-width="2" stroke-dasharray="6 3"/><text x="10" y="140" fill="#fff6e6" font-family="monospace" font-size="7.5">${label || "RING FLASH"}</text></svg>`;
      case "photo-relight-rim":
        return sub ? `<img class="vp-subject-cutout vp-fx-rimlight" src="${sub}" style="object-position:${pos};" alt="" />` : `<div class="vp-fx-badge-br">${label || "RIM RELIGHT"}</div>`;
      case "photo-glare-fix":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="76" y="34" width="48" height="22" rx="3" fill="none" stroke="#44e8a6" stroke-dasharray="3 2" stroke-width="1.2"/><text x="74" y="68" fill="#44e8a6" font-family="monospace" font-size="7">${label || "GLARE CLEAN"}</text></svg>`;
      /* === CAMERA, FRAMING, OPTICS & LIGHTING === */
      case "cam-move-push":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="44" y="30" width="112" height="84" fill="none" stroke="#f7d27a" stroke-dasharray="4 3" stroke-width="1.2"/><path d="M16 16 L40 32 M184 16 L160 32 M16 134 L40 118 M184 134 L160 118" stroke="#57dcff" stroke-width="1.5"/><text x="10" y="142" fill="#57dcff" font-family="monospace" font-size="7.5">${label || "PUSH IN"}</text></svg>`;
      case "cam-move-pull":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="58" y="42" width="84" height="62" fill="none" stroke="rgba(255,255,255,0.5)" stroke-dasharray="3 2"/><path d="M48 34 L18 16 M152 34 L182 16 M48 116 L18 134 M152 116 L182 134" stroke="#f7d27a" stroke-width="1.5"/><text x="10" y="142" fill="#f7d27a" font-family="monospace" font-size="7.5">${label || "PULL REVEAL"}</text></svg>`;
      case "cam-dolly-zoom":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="28" y="18" width="144" height="108" fill="none" stroke="#cf2345" stroke-width="1.2"/><rect x="52" y="36" width="96" height="72" fill="none" stroke="#57dcff" stroke-dasharray="4 2" stroke-width="1.2"/><text x="10" y="142" fill="#ff9ab5" font-family="monospace" font-size="7.5">${label || "DOLLY ZOOM"}</text></svg>`;
      case "cam-angle-low":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><polygon points="48,14 152,14 184,136 16,136" fill="none" stroke="#f7d27a" stroke-dasharray="5 3" stroke-width="1.2"/><text x="12" y="144" fill="#f7d27a" font-family="monospace" font-size="7.5">${label || "LOW HERO ANGLE"}</text></svg>`;
      case "cam-angle-high":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><polygon points="16,14 184,14 152,136 48,136" fill="none" stroke="#57dcff" stroke-dasharray="5 3" stroke-width="1.2"/><text x="12" y="144" fill="#57dcff" font-family="monospace" font-size="7.5">${label || "HIGH OVERHEAD"}</text></svg>`;
      case "cam-dutch":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><line x1="10" y1="98" x2="190" y2="54" stroke="#cf2345" stroke-dasharray="5 3" stroke-width="1.4"/><text x="10" y="142" fill="#ff9ab5" font-family="monospace" font-size="7.5">${label || "15° DUTCH CANT"}</text></svg>`;
      case "cam-ots":
        return `<div class="vp-fx-ots"></div><div class="vp-fx-badge-br">${label || "OTS ANCHOR"}</div>`;
      case "cam-frame-in-frame":
        return `<div class="vp-fx-frameinframe"></div><div class="vp-fx-badge-br">${label || "FRAME IN FRAME"}</div>`;
      case "cam-orbit":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><path d="M 26,106 A 84,36 0 0,0 174,106" fill="none" stroke="#57dcff" stroke-width="1.8" stroke-dasharray="5 3"/><polygon points="174,106 164,100 167,112" fill="#57dcff"/><text x="10" y="142" fill="#57dcff" font-family="monospace" font-size="7.5">${label || "180° ORBIT ARC"}</text></svg>`;
      case "cam-leading-lines":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><g stroke="#f7d27a" stroke-width="1.1" opacity="0.82"><line x1="0" y1="14" x2="100" y2="62"/><line x1="200" y1="14" x2="100" y2="62"/><line x1="0" y1="140" x2="100" y2="62"/><line x1="200" y1="140" x2="100" y2="62"/></g><circle cx="100" cy="62" r="4" fill="#cf2345"/></svg>`;
      case "cam-neg-space":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="12" y="16" width="96" height="114" fill="rgba(8,6,14,0.32)" stroke="rgba(247,210,122,0.65)" stroke-dasharray="4 3"/><text x="20" y="32" fill="#f7d27a" font-family="monospace" font-size="7.5">${label || "OPEN NEGATIVE SPACE"}</text></svg>`;
      case "cam-ecu":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><path d="M54 38 H72 M54 38 V56 M146 38 H128 M146 38 V56 M54 112 H72 M54 112 V94 M146 112 H128 M146 112 V94" fill="none" stroke="#f7d27a" stroke-width="1.8"/><text x="64" y="130" fill="#f7d27a" font-family="monospace" font-size="7.5">${label || "ECU INSERT"}</text></svg>`;
      case "cam-cowboy":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><line x1="12" y1="118" x2="188" y2="118" stroke="#f7d27a" stroke-dasharray="4 3" stroke-width="1.3"/><text x="12" y="112" fill="#f7d27a" font-family="monospace" font-size="7.5">${label || "MID-THIGH COWBOY"}</text></svg>`;
      case "cam-wide":
        return `<div class="vp-fx-letterbox"></div><div class="vp-fx-badge-br">${label || "2.39 WIDE"}</div>`;
      case "cam-mirror":
        return `<div class="vp-fx-mirrorline"></div><div class="vp-fx-badge-br">${label || "MIRROR FRAME"}</div>`;
      case "cam-silhouette":
        return `<div class="vp-fx-silhouette"></div><div class="vp-fx-badge-br">${label || "BACKLIGHT SILHOUETTE"}</div>`;
      case "cam-shutter-bar":
        return `<div class="vp-fx-badge-br" style="border-color:#57dcff;color:#9cebff;">${label || "180° SHUTTER"}</div>`;
      case "cam-rack-focus":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="14" y="20" width="54" height="106" fill="none" stroke="rgba(255,255,255,0.45)" stroke-dasharray="3 2"/><rect x="108" y="20" width="76" height="106" fill="none" stroke="#44e8a6" stroke-width="1.4"/><text x="14" y="140" fill="#44e8a6" font-family="monospace" font-size="7.5">${label || "FG → BG RACK"}</text></svg>`;
      case "cam-diopter":
        return `<div class="vp-fx-diopter"></div><div class="vp-fx-badge-br">${label || "SPLIT DIOPTER"}</div>`;
      case "cam-tiny-planet":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><circle cx="100" cy="75" r="46" fill="none" stroke="#57dcff" stroke-dasharray="5 3" stroke-width="1.4"/><circle cx="100" cy="75" r="24" fill="none" stroke="#f7d27a" stroke-width="1.2"/><text x="10" y="142" fill="#57dcff" font-family="monospace" font-size="7.5">${label || "360 TINY PLANET"}</text></svg>`;
      case "cam-crane":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><path d="M 32,126 Q 48,46 156,22" fill="none" stroke="#f7d27a" stroke-width="1.8" stroke-dasharray="5 3"/><polygon points="156,22 145,20 149,30" fill="#f7d27a"/><text x="10" y="142" fill="#f7d27a" font-family="monospace" font-size="7.5">${label || "CRANE ARC"}</text></svg>`;
      case "cam-gobo":
        return `<div class="vp-fx-gobo"></div>`;
      case "cam-volumetric":
        return `<div class="vp-fx-volumetric"></div>`;
      case "cam-color-contrast":
        return `<div class="vp-fx-colorcontrast"></div>`;
      case "cam-underlight":
        return `<div class="vp-fx-underlight"></div>`;
      case "cam-topdown":
        return `<div class="vp-fx-topdown"></div>`;
      /* === 3D, BLENDER, UE5 & FUSION 3D === */
      case "td-wireframe":
        return `<div class="vp-fx-wireframe"></div><div class="vp-fx-3d-tag" style="border-color:#57dcff;color:#9cebff;">${label || "3D WIREFRAME"}</div>`;
      case "td-ps1-snap":
        return `<div class="vp-fx-ps1"></div><div class="vp-fx-3d-tag" style="border-color:#f7d27a;color:#f7d27a;">${label || "PS1 VERTEX SNAP"}</div>`;
      case "td-holo-foil":
        return `<div class="vp-fx-holofoil"></div><div class="vp-fx-3d-tag" style="border-color:#d8b8ff;color:#f4e6ff;">${label || "HOLO IRIDESCENT"}</div>`;
      case "td-frosted-glass":
        return `<div class="vp-fx-frosted"></div><div class="vp-fx-3d-tag" style="border-color:#85e9ff;color:#c9f5ff;">${label || "GLASS TRANSMISSION"}</div>`;
      case "td-velvet-rim":
        return `<div class="vp-fx-velvet"></div><div class="vp-fx-3d-tag" style="border-color:#ff7aa8;color:#ffb8d0;">${label || "FRESNEL RIM"}</div>`;
      case "td-emissive-neon":
        return `<div class="vp-fx-emissive"></div><div class="vp-fx-3d-tag" style="border-color:#ff52b8;color:#ffb5e1;">${label || "EMISSIVE BLOOM"}</div>`;
      case "td-screentone":
        return `<div class="vp-fx-screentone"></div><div class="vp-fx-3d-tag" style="border-color:#f4ece0;color:#fff6e6;">${label || "MANGA SCREENTONE"}</div>`;
      case "td-xray":
        return `<div class="vp-fx-xray"></div><div class="vp-fx-3d-tag" style="border-color:#57dcff;color:#9cebff;">${label || "X-RAY SHELL"}</div>`;
      case "td-matcap":
        return `<div class="vp-fx-3d-tag" style="border-color:#d6c8b4;color:#f4ece0;">${label || "MATCAP CLAY"}</div>`;
      case "td-cam-solve":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><g stroke="#44e8a6" stroke-width="1"><line x1="42" y1="48" x2="50" y2="48"/><line x1="46" y1="44" x2="46" y2="52"/><line x1="144" y1="66" x2="152" y2="66"/><line x1="148" y1="62" x2="148" y2="70"/><line x1="88" y1="106" x2="96" y2="106"/><line x1="92" y1="102" x2="92" y2="110"/></g><line x1="20" y1="130" x2="42" y2="130" stroke="#cf2345" stroke-width="1.6"/><line x1="20" y1="130" x2="20" y2="108" stroke="#44e8a6" stroke-width="1.6"/><line x1="20" y1="130" x2="34" y2="118" stroke="#57dcff" stroke-width="1.6"/><text x="48" y="134" fill="#88f7ca" font-family="monospace" font-size="7.5">${label || "3D CAM SOLVE"}</text></svg>`;
      case "td-shadow-catch":
        return `<div class="vp-fx-shadowcatch"></div><div class="vp-fx-3d-tag" style="border-color:#d6c8b4;color:#f4ece0;">${label || "SHADOW CATCHER"}</div>`;
      case "td-particles":
        return `<div class="vp-fx-particles"></div><div class="vp-fx-3d-tag" style="border-color:#f7d27a;color:#ffe6a8;">${label || "3D PARTICLES"}</div>`;
      case "td-cloth-flow":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><path d="M 18,52 Q 70,28 118,56 T 186,42" fill="none" stroke="#d8b8ff" stroke-width="1.4" stroke-dasharray="4 3"/><path d="M 18,74 Q 72,52 122,78 T 186,66" fill="none" stroke="rgba(216,184,255,0.6)" stroke-width="1.1"/><text x="10" y="140" fill="#d8b8ff" font-family="monospace" font-size="7.5">${label || "CLOTH SIM"}</text></svg>`;
      case "td-stepped-12":
        return `<div class="vp-fx-3d-tag" style="border-color:#f7d27a;color:#f7d27a;">${label || "12 FPS STEPPED"}</div>`;
      case "td-spring-bone":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><polyline points="154,24 162,56 172,88 180,118" fill="none" stroke="#f7d27a" stroke-width="1.5"/><circle cx="154" cy="24" r="3" fill="#cf2345"/><circle cx="162" cy="56" r="3" fill="#f7d27a"/><circle cx="172" cy="88" r="3" fill="#f7d27a"/><circle cx="180" cy="118" r="3" fill="#44e8a6"/><text x="10" y="140" fill="#f7d27a" font-family="monospace" font-size="7.5">${label || "SPRING BONES"}</text></svg>`;
      case "td-arkit-mesh":
        return `<div class="vp-fx-3d-tag" style="border-color:#44e8a6;color:#88f7ca;">${label || "ARKIT 52 SHAPES"}</div>`;
      case "td-isometric":
        return `<div class="vp-fx-iso"></div><div class="vp-fx-3d-tag" style="border-color:#57dcff;color:#9cebff;">${label || "ISO CUTAWAY"}</div>`;
      case "td-wire-wipe":
        return `<div class="vp-fx-wirewipe"></div><div class="vp-fx-3d-tag" style="border-color:#57dcff;color:#9cebff;">${label || "WIRE -> SHADED"}</div>`;
      case "words-diff":
        return buildWordsPane(spec || {}, true);
      case "music-wave":
        return buildMusicPane(spec || {}, true);
      case "td-turntable":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><ellipse cx="100" cy="122" rx="68" ry="14" fill="none" stroke="#f7d27a" stroke-dasharray="5 3" stroke-width="1.4"/><text x="10" y="142" fill="#f7d27a" font-family="monospace" font-size="7.5">${label || "360° TURNTABLE"}</text></svg>`;
      case "type-melting-liquify":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><defs><linearGradient id="mltG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff2e97"/><stop offset="48%" stop-color="#38f3ff"/><stop offset="100%" stop-color="#ff6fd8"/></linearGradient></defs><g transform="skewX(-12) translate(16,8)"><text x="100" y="72" text-anchor="middle" fill="#09070d" stroke="url(#mltG)" stroke-width="2.4" font-family="Cinzel,serif" font-weight="800" font-size="28" letter-spacing="2">MELTED</text><path d="M52 75 C52 104, 57 112, 57 124 M76 74 C76 96, 81 108, 81 116 M112 75 C112 108, 118 118, 118 130 M144 74 C144 98, 148 104, 148 114" stroke="url(#mltG)" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.88"/></g></svg>`;
      case "type-gothic-orbital":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><defs><linearGradient id="orbG" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ff6b2b"/><stop offset="50%" stop-color="#ffd27a"/><stop offset="100%" stop-color="#ff3b5c"/></linearGradient></defs><path d="M24 88 Q62 46 100 72 Q138 46 176 88 Q138 104 100 84 Q62 104 24 88 Z" fill="#c42b48" opacity="0.34"/><ellipse cx="96" cy="76" rx="56" ry="18" transform="rotate(-14 96 76)" fill="none" stroke="url(#orbG)" stroke-width="2.6"/><text x="100" y="83" text-anchor="middle" fill="#e6edf7" stroke="#1b1824" stroke-width="1" font-family="Cinzel,serif" font-weight="800" font-size="22" letter-spacing="3">VAMPED</text></svg>`;
      case "type-relic-cross":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><path d="M100 18 L100 132 M64 56 L136 56" stroke="#c42b48" stroke-width="5" opacity="0.55"/><path d="M100 22 L100 128 M68 56 L132 56" stroke="#f7d27a" stroke-width="1.6"/><text x="100" y="84" text-anchor="middle" fill="#ffd98a" stroke="#1a0b12" stroke-width="1.2" font-family="Cinzel,serif" font-weight="800" font-size="22" letter-spacing="2">RELIQUARY</text></svg>`;
      case "type-perspective-recede":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><g transform="matrix(1,-0.16,0.28,0.82,-12,26)"><text x="102" y="76" text-anchor="middle" fill="#f4efe6" font-family="Inter,sans-serif" font-weight="900" font-size="24" letter-spacing="3">DEPTH</text><line x1="28" y1="86" x2="176" y2="86" stroke="#e8b954" stroke-width="1.4" opacity="0.8"/></g></svg>`;
      case "type-acid-outline":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><text x="100" y="82" text-anchor="middle" fill="none" stroke="#ff2e97" stroke-width="4.2" opacity="0.55" font-family="Inter,sans-serif" font-weight="900" font-size="28" letter-spacing="2">ACID</text><text x="100" y="82" text-anchor="middle" fill="#08060d" stroke="#52f7ff" stroke-width="1.5" font-family="Inter,sans-serif" font-weight="900" font-size="28" letter-spacing="2">ACID</text></svg>`;
      case "type-kinetic-mask":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="24" y="48" width="152" height="22" fill="#0b0912" fill-opacity="0.72"/><text x="100" y="64" text-anchor="middle" fill="#f7d27a" font-family="Inter,sans-serif" font-weight="800" font-size="14" letter-spacing="3">SLAM ON BEAT</text><rect x="44" y="78" width="112" height="20" fill="#c42b5e" fill-opacity="0.82"/><text x="100" y="92" text-anchor="middle" fill="#ffffff" font-family="monospace" font-weight="700" font-size="11" letter-spacing="2">01 / MASK IN</text></svg>`;
      case "type-ascii-block":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="14" y="34" width="172" height="82" fill="#080a10" fill-opacity="0.55"/><text x="100" y="60" text-anchor="middle" fill="#56ecff" font-family="monospace" font-size="9">@@##%%**++==--::..++**%%##@@</text><text x="100" y="78" text-anchor="middle" fill="#f4efe6" font-family="monospace" font-weight="700" font-size="16" letter-spacing="3">[ VAMP // 0TP ]</text><text x="100" y="98" text-anchor="middle" fill="#ff5c9e" font-family="monospace" font-size="9">::==++**##@@%%**++==--::..==</text></svg>`;
      case "type-wing-backing":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><path d="M12 64 Q48 34 94 74 Q54 96 18 104 Z M188 64 Q152 34 106 74 Q146 96 182 104 Z" fill="#d83a52" opacity="0.48"/><text x="100" y="82" text-anchor="middle" fill="#f5f0e6" stroke="#120b14" stroke-width="1" font-family="Cinzel,serif" font-weight="800" font-size="19" letter-spacing="3">CREST</text></svg>`;
      case "fx-ascii-matrix":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><g fill="#e8f3ff" opacity="0.62" font-family="monospace" font-size="8" letter-spacing="1.5"><text x="6" y="18">@#%*+=-:.2=*+/#%@#*+=-:.2=</text><text x="6" y="34">2=*+/#%@#*+=-:.2=*+/#%@#*+</text><text x="6" y="50">.:-=+*#%@/=2*+=-:.2=*+/#%@</text><text x="6" y="66">#%@2=*+/#%@#%*+=-:.2=*+/#%</text><text x="6" y="82">*+=-:.2=*+/#%@#*+=-:.2=*+/</text><text x="6" y="98">@#%*+=-:.2=*+/#%@#*+=-:.2=</text><text x="6" y="114">2=*+/#%@#*+=-:.2=*+/#%@#*+</text><text x="6" y="130">.:-=+*#%@/=2*+=-:.2=*+/#%@</text></g></svg>`;
      case "fx-halftone-bust":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><defs><pattern id="htDot" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.7" fill="#08070c" opacity="0.68"/></pattern></defs><rect width="200" height="150" fill="url(#htDot)"/><text x="10" y="140" fill="#ffffff" font-family="monospace" font-size="8">HALFTONE DOT</text></svg>`;
      case "fx-bayer-dither":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><defs><pattern id="byDith" width="4" height="4" patternUnits="userSpaceOnUse"><rect x="0" y="0" width="2" height="2" fill="#090c0e" opacity="0.58"/><rect x="2" y="2" width="2" height="2" fill="#7be0c8" opacity="0.28"/></pattern></defs><rect width="200" height="150" fill="url(#byDith)"/><text x="10" y="140" fill="#a8f5e2" font-family="monospace" font-size="8">BAYER 4x4</text></svg>`;
      case "fx-motion-smear":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><defs><linearGradient id="mbG" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ff9d2e" stop-opacity="0"/><stop offset="50%" stop-color="#ffae34" stop-opacity="0.58"/><stop offset="100%" stop-color="#ff4d1c" stop-opacity="0"/></linearGradient></defs><rect x="0" y="28" width="200" height="16" fill="url(#mbG)"/><rect x="0" y="64" width="200" height="22" fill="url(#mbG)"/><rect x="0" y="102" width="200" height="14" fill="url(#mbG)"/></svg>`;
      case "fx-mesh-gradient":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><defs><radialGradient id="mg1" cx="28%" cy="30%" r="55%"><stop offset="0%" stop-color="#ff7a2f" stop-opacity="0.62"/><stop offset="100%" stop-color="#ff7a2f" stop-opacity="0"/></radialGradient><radialGradient id="mg2" cx="76%" cy="72%" r="55%"><stop offset="0%" stop-color="#c42b6e" stop-opacity="0.56"/><stop offset="100%" stop-color="#c42b6e" stop-opacity="0"/></radialGradient></defs><rect width="200" height="150" fill="url(#mg1)"/><rect width="200" height="150" fill="url(#mg2)"/></svg>`;
      case "fx-pixel-art":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><defs><pattern id="pxGrid" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="none" stroke="#180d29" stroke-width="0.8" opacity="0.45"/></pattern></defs><rect width="200" height="150" fill="url(#pxGrid)"/><rect x="18" y="22" width="24" height="16" fill="#ff7b4a" opacity="0.4"/><rect x="132" y="30" width="32" height="16" fill="#9c5cff" opacity="0.42"/><text x="10" y="140" fill="#ffd180" font-family="monospace" font-size="8">PIXEL 8-BIT</text></svg>`;
      case "fx-thermal-map":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><defs><linearGradient id="thG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#19052b" stop-opacity="0.48"/><stop offset="45%" stop-color="#e3228b" stop-opacity="0.42"/><stop offset="80%" stop-color="#2ef2ff" stop-opacity="0.38"/><stop offset="100%" stop-color="#fff4c4" stop-opacity="0.35"/></linearGradient></defs><rect width="200" height="150" fill="url(#thG)"/></svg>`;
      case "fx-pip-zoom":
        return `<svg class="vp-svg-overlay" viewBox="0 0 200 150"><rect x="18" y="14" width="164" height="122" fill="none" stroke="#f7d27a" stroke-width="1.4" opacity="0.55"/><rect x="40" y="30" width="120" height="90" fill="none" stroke="#f7d27a" stroke-width="1.6" opacity="0.78"/><rect x="64" y="48" width="72" height="54" fill="none" stroke="#ff4d79" stroke-width="2"/><text x="100" y="144" text-anchor="middle" fill="#f7d27a" font-family="monospace" font-size="7.5">PIP ZOOM CHAIN</text></svg>`;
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
      const overlayHTML = spec.overlay ? buildOverlay(spec.overlay, spec.label, plate, spec) : "";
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

    const wordsSpell = list.find((s) => s.previewSpec?.overlay === "words-diff");
    const musicSpell = list.find((s) => s.previewSpec?.overlay === "music-wave");
    const beforeWordsHTML = wordsSpell ? buildWordsPane(wordsSpell.previewSpec, false) : "";
    const beforeMusicHTML = (!wordsSpell && musicSpell) ? buildMusicPane(musicSpell.previewSpec, false) : "";

    // Always manual user-draggable RAW | FX comparison (starts clean at 50%, zero distracting auto-sweep!)
    return `
      <div class="vp-stage mode-wipe manual-split ${motionClasses.join(" ")}" style="--split:${splitPct}%;">
        <div class="vp-pane vp-before-pane">
          <img class="vp-plate-img" src="${plate.base}" style="object-position:${plate.pos};${beforeFilterCSS}" alt="" loading="lazy" />
          ${hasDefringeBefore && plate.subject ? `<img class="vp-subject-cutout vp-fx-defringe-before" src="${plate.subject}" style="object-position:${plate.pos};" alt="" />` : ""}
          ${beforeWordsHTML}
          ${beforeMusicHTML}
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

  return { renderStage, setCustomPlate, getCustomPlate };
})();
