/* HEX DECK v2: Live Interactive FX Preview & Multi-Card Fusion Stacker Over Higgsfield HOLIC Art */

window.HexPreview = (() => {
  const ART_BY_SCHOOL = {
    "Transitions": "./art/art-transitions.webp",
    "VFX & Textures": "./art/art-vfx.webp",
    "Text & Titles": "./art/art-titles.webp",
    "Pacing & Cuts": "./art/art-titles.webp",
    "Color & Looks": "./art/art-color-audio.webp",
    "Audio & Sound": "./art/art-color-audio.webp",
    "Compositing": "./art/art-photo.webp",
    "Print & Zine": "./art/art-photo.webp",
    "Lighting": "./art/art-camera-3d.webp",
    "Lens & Motion": "./art/art-camera-3d.webp",
    "Shaders & NPR": "./art/art-camera-3d.webp",
    "3D Motion": "./art/art-camera-3d.webp"
  };

  function pickArt(spells) {
    if (!spells || !spells.length) return "./art/art-vfx.webp";
    const lead = spells[spells.length - 1] || spells[0];
    return ART_BY_SCHOOL[lead.school] || "./art/art-vfx.webp";
  }

  function buildAudioBars(modeClass) {
    let bars = "";
    for (let i = 0; i < 14; i++) {
      const delay = (i * 0.08).toFixed(2);
      bars += `<div class="vp-audio-bar" style="animation-delay:${delay}s"></div>`;
    }
    return `<div class="vp-audio-viz ${modeClass}">${bars}</div>`;
  }

  function buildLayerHTML(type, artUrl) {
    switch (type) {
      case "paper-rip":
        return `<div class="vp-paper-tear"></div>`;
      case "object-wipe":
        return `<div class="vp-object-scene-b"></div><div class="vp-object-pole"></div>`;
      case "film-burn":
        return `<div class="vp-film-burn"></div>`;
      case "shutter-ghost":
        return `
          <img class="vp-ghost-img" src="${artUrl}" alt="" aria-hidden="true" />
          <img class="vp-ghost-img g2" src="${artUrl}" alt="" aria-hidden="true" />
        `;
      case "remjet-halation":
        return `<div class="vp-halation"></div>`;
      case "crt-phosphor":
        return `<div class="vp-crt"></div>`;
      case "xerox-flash":
        return `<div class="vp-xerox"></div>`;
      case "subject-halo":
        return `<div class="vp-halo-aura"></div>`;
      case "text-behind":
        return `<div class="vp-text-behind">VAMP</div>`;
      case "tarantino-type":
        return `<div class="vp-tarantino-title">CHAPTER I</div>`;
      case "ransom-type":
        return `<div class="vp-ransom"><span>H</span><span>E</span><span>X</span><span>!</span></div>`;
      case "yolo-box":
        return `<div class="vp-yolo-box"><div class="vp-yolo-tag">PERSON 0.97</div></div>`;
      case "burst-hold":
        return `<div class="vp-beat-bar"><div class="vp-beat-seg"></div><div class="vp-beat-seg"></div><div class="vp-beat-seg"></div><div class="vp-beat-seg"></div></div>`;
      case "split-panels":
        return `<div class="vp-split-lines"><div class="vp-split-pane"></div><div class="vp-split-pane"></div><div class="vp-split-pane"></div></div>`;
      case "velocity-hit":
        return `
          <svg class="vp-velocity-svg" viewBox="0 0 200 120" preserveAspectRatio="none">
            <path d="M14 90 C 56 90, 68 20, 98 20 C 122 20, 128 76, 186 76" stroke="#f3c45f" stroke-width="2.4" fill="none" />
            <circle cx="98" cy="20" r="4.5" fill="#cf2345" />
            <text x="108" y="24" fill="#fff6e6" font-family="monospace" font-size="8">BEAT HIT 40%</text>
          </svg>`;
      case "club-muffle":
        return buildAudioBars("muffle");
      case "bass-stop":
        return buildAudioBars("stopdown");
      case "stem-duck":
        return buildAudioBars("duck");
      case "env-whimsy":
        return `<div class="vp-whimsy-dust"></div>`;
      case "shrink-wrap":
        return `<div class="vp-shrink-wrap"></div>`;
      case "riso-halftone":
        return `<div class="vp-riso-dots"></div>`;
      case "ink-engravings":
        return `<div class="vp-engravings"></div>`;
      case "stacked-hero":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <rect x="18" y="16" width="50" height="68" rx="2" fill="rgba(149,72,255,0.16)" stroke="#f3c45f" stroke-opacity="0.55" />
            <rect x="132" y="22" width="48" height="62" rx="2" fill="rgba(207,35,69,0.2)" stroke="#cf2345" stroke-opacity="0.65" />
            <rect x="66" y="10" width="68" height="82" rx="2" fill="rgba(12,8,20,0.3)" stroke="#f7d27a" stroke-width="1.5" />
          </svg>`;
      case "edge-lightwrap":
        return `<div class="vp-lightwrap-rim"></div>`;
      case "rembrandt-light":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <polygon points="18,14 130,48 92,98" fill="rgba(243,196,95,0.24)" />
            <circle cx="22" cy="18" r="6" fill="#f7d27a" />
            <text x="34" y="22" fill="#fff6e6" font-family="monospace" font-size="8">45° FAR KEY</text>
          </svg>`;
      case "motivated-practical":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <circle cx="34" cy="34" r="18" fill="rgba(255,156,56,0.36)" />
            <circle cx="34" cy="34" r="5" fill="#ffe1a8" />
            <line x1="40" y1="38" x2="100" y2="62" stroke="#ffe1a8" stroke-dasharray="3 3" stroke-width="1.3" />
          </svg>`;
      case "direct-flash":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <circle cx="100" cy="48" r="40" fill="rgba(255,255,255,0.14)" />
            <path d="M96 14 L106 14 L100 28 L108 28 L94 46 L98 31 L91 31 Z" fill="#fff6e6" />
          </svg>`;
      case "lens-compress":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <rect x="28" y="16" width="144" height="72" fill="none" stroke="rgba(243,196,95,0.68)" stroke-dasharray="4 3" />
            <text x="34" y="28" fill="#f7d27a" font-family="monospace" font-size="8">60MM-105MM COMPRESS</text>
          </svg>`;
      case "vortex-dive":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <ellipse cx="100" cy="52" rx="64" ry="34" fill="none" stroke="#57dcff" stroke-opacity="0.65" stroke-dasharray="6 4" transform="rotate(-14 100 52)" />
            <ellipse cx="100" cy="52" rx="38" ry="20" fill="none" stroke="#f3c45f" stroke-opacity="0.72" transform="rotate(14 100 52)" />
          </svg>`;
      case "ohkubo-cel":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <circle cx="100" cy="48" r="28" fill="#f4ece0" stroke="#06040b" stroke-width="3.5" />
            <path d="M100 20 A 28 28 0 0 1 100 76 C 115 62, 115 34, 100 20 Z" fill="#2c1c45" />
          </svg>`;
      case "pen-ink":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <defs>
              <pattern id="vpHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
                <line x1="0" y1="0" x2="0" y2="6" stroke="#cf2345" stroke-width="1.3" />
              </pattern>
            </defs>
            <circle cx="100" cy="48" r="28" fill="#f4ece0" stroke="#06040b" stroke-width="3" />
            <path d="M100 20 A 28 28 0 0 1 100 76 C 114 62, 114 34, 100 20 Z" fill="url(#vpHatch)" />
          </svg>`;
      case "inverted-hull":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <polygon points="100,16 132,76 68,76" fill="#181024" stroke="#f4ece0" stroke-width="6" />
            <polygon points="100,16 132,76 68,76" fill="#57dcff" fill-opacity="0.28" stroke="#06040b" stroke-width="2.5" />
          </svg>`;
      case "chrome-orbit":
        return `<div class="vp-chrome-ring"></div>`;
      case "card-tunnel":
        return `<div class="vp-tunnel-rings"><div class="vp-tunnel-rect"></div><div class="vp-tunnel-rect"></div><div class="vp-tunnel-rect"></div></div>`;
      default:
        return "";
    }
  }

  function renderStage(spells, options = {}) {
    const list = (Array.isArray(spells) ? spells : [spells]).filter(Boolean);
    const intensity = options.intensity || "standard";
    const stageClasses = ["vp-stage"];
    const artUrl = pickArt(list);
    const layers = [];

    for (const sp of list) {
      if (sp.stackLayer) stageClasses.push(sp.stackLayer);
      layers.push(buildLayerHTML(sp.previewType, artUrl));
    }

    const intensityScale = intensity === "subtle" ? "0.62" : intensity === "harder" ? "1.18" : "1";

    return `
      <div class="${stageClasses.join(" ")}" style="--fx-strength:${intensityScale}">
        <img class="vp-holic-art" src="${artUrl}" alt="" loading="lazy" />
        <div class="vp-vignette"></div>
        ${layers.join("")}
      </div>
    `;
  }

  return { renderStage, pickArt };
})();
