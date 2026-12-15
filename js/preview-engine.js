/* HEX DECK: Live Interactive Visual Preview & Multi-Card Fusion Effect Stacker */

window.HexPreview = (() => {
  const SUBJECT_SVG = `
    <svg viewBox="0 0 120 140" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="vpBodyGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2c2442" />
          <stop offset="55%" stop-color="#141122" />
          <stop offset="100%" stop-color="#07060d" />
        </linearGradient>
        <linearGradient id="vpRim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#e03163" stop-opacity="0.7" />
          <stop offset="50%" stop-color="#f0eae0" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#4cd8ff" stop-opacity="0.7" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="36" rx="18" ry="22" fill="url(#vpBodyGrad)" stroke="url(#vpRim)" stroke-width="1.4" />
      <path d="M40 34 C41 12, 79 12, 80 34 C76 24, 68 20, 60 20 C52 20, 44 24, 40 34 Z" fill="#0b0914" />
      <path d="M22 140 C24 92, 34 68, 60 68 C86 68, 96 92, 98 140 Z" fill="url(#vpBodyGrad)" stroke="url(#vpRim)" stroke-width="1.4" />
      <path d="M44 74 L60 98 L76 74" stroke="#c2cadb" stroke-opacity="0.35" stroke-width="1.2" fill="none" />
    </svg>
  `;

  function buildAudioBars(modeClass) {
    let bars = "";
    for (let i = 0; i < 14; i++) {
      const delay = (i * 0.08).toFixed(2);
      bars += `<div class="vp-audio-bar" style="animation-delay:${delay}s"></div>`;
    }
    return `<div class="vp-audio-viz ${modeClass}">${bars}</div>`;
  }

  function buildLayerHTML(type) {
    switch (type) {
      case "paper-rip":
        return `<div class="vp-paper-tear"></div>`;
      case "object-wipe":
        return `<div class="vp-object-scene-b"></div><div class="vp-object-pole"></div>`;
      case "film-burn":
        return `<div class="vp-film-burn"></div>`;
      case "shutter-ghost":
        return `
          <div class="vp-ghost-clone">${SUBJECT_SVG}</div>
          <div class="vp-ghost-clone g2">${SUBJECT_SVG}</div>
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
            <path d="M12 96 C 55 96, 68 18, 98 18 C 120 18, 125 84, 188 84" stroke="#ebb954" stroke-width="2.2" fill="none" />
            <circle cx="98" cy="18" r="4.5" fill="#e03163" />
            <text x="108" y="22" fill="#f0eae0" font-family="monospace" font-size="8">BEAT HIT 40%</text>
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
        return `
          <div class="vp-engravings"></div>
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <path d="M14 14 L34 14 M14 14 L14 34 M186 14 L166 14 M186 14 L186 34 M14 106 L34 106 M14 106 L14 86 M186 106 L166 106 M186 106 L186 86" stroke="#f0eae0" stroke-opacity="0.55" stroke-width="1.2"/>
            <path d="M100 12 L100 28 M94 18 L106 18" stroke="#f0eae0" stroke-opacity="0.6" stroke-width="1.2"/>
          </svg>`;
      case "stacked-hero":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <rect x="16" y="16" width="52" height="74" rx="2" fill="rgba(149,72,255,0.18)" stroke="#c2cadb" stroke-opacity="0.45" />
            <rect x="134" y="24" width="48" height="66" rx="2" fill="rgba(224,49,99,0.22)" stroke="#e03163" stroke-opacity="0.55" />
            <rect x="66" y="10" width="68" height="96" rx="2" fill="rgba(16,13,28,0.45)" stroke="#ebb954" stroke-width="1.4" />
          </svg>`;
      case "edge-lightwrap":
        return `<div class="vp-lightwrap-rim"></div>`;
      case "rembrandt-light":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <polygon points="18,12 124,46 92,102" fill="rgba(235,185,84,0.22)" />
            <circle cx="22" cy="18" r="7" fill="#ebb954" />
            <text x="34" y="21" fill="#f0eae0" font-family="monospace" font-size="8">45° FAR KEY</text>
            <circle cx="152" cy="96" r="5" fill="none" stroke="#c2cadb" stroke-width="1.4" />
            <text x="128" y="112" fill="#8c94aa" font-family="monospace" font-size="7">CAM</text>
          </svg>`;
      case "motivated-practical":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <circle cx="34" cy="34" r="18" fill="rgba(255,156,56,0.34)" />
            <circle cx="34" cy="34" r="6" fill="#ffd28a" />
            <line x1="42" y1="38" x2="96" y2="62" stroke="#ffd28a" stroke-dasharray="3 3" stroke-width="1.2" />
            <text x="16" y="64" fill="#ffd28a" font-family="monospace" font-size="7">2800K LAMP</text>
          </svg>`;
      case "direct-flash":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <circle cx="100" cy="54" r="42" fill="rgba(255,255,255,0.14)" />
            <path d="M96 14 L106 14 L100 28 L108 28 L94 46 L98 31 L91 31 Z" fill="#f0eae0" />
          </svg>`;
      case "lens-compress":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <rect x="26" y="14" width="148" height="92" fill="none" stroke="rgba(235,185,84,0.55)" stroke-dasharray="4 3" />
            <text x="32" y="26" fill="#ebb954" font-family="monospace" font-size="8">60MM-105MM COMPRESS</text>
            <circle cx="160" cy="40" r="12" fill="rgba(76,216,255,0.22)" />
            <circle cx="42" cy="78" r="15" fill="rgba(224,49,99,0.22)" />
          </svg>`;
      case "vortex-dive":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <ellipse cx="100" cy="60" rx="68" ry="38" fill="none" stroke="#4cd8ff" stroke-opacity="0.55" stroke-dasharray="6 4" transform="rotate(-14 100 60)" />
            <ellipse cx="100" cy="60" rx="42" ry="22" fill="none" stroke="#9548ff" stroke-opacity="0.7" transform="rotate(14 100 60)" />
            <text x="12" y="18" fill="#4cd8ff" font-family="monospace" font-size="7.5">X6 360 LOCK</text>
          </svg>`;
      case "ohkubo-cel":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <circle cx="100" cy="58" r="34" fill="#e8e2d6" stroke="#06050b" stroke-width="3.5" />
            <path d="M100 24 A 34 34 0 0 1 100 92 C 118 76, 118 40, 100 24 Z" fill="#2d204a" />
            <ellipse cx="84" cy="44" rx="7" ry="4" fill="#ffffff" transform="rotate(-24 84 44)" />
          </svg>`;
      case "pen-ink":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <defs>
              <pattern id="vpHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
                <line x1="0" y1="0" x2="0" y2="6" stroke="#e03163" stroke-width="1.2" />
              </pattern>
            </defs>
            <circle cx="100" cy="58" r="34" fill="#f0eae0" stroke="#06050b" stroke-width="3" />
            <path d="M100 24 A 34 34 0 0 1 100 92 C 115 76, 115 40, 100 24 Z" fill="url(#vpHatch)" />
          </svg>`;
      case "inverted-hull":
        return `
          <svg class="vp-svg-overlay" viewBox="0 0 200 120">
            <polygon points="100,18 136,88 64,88" fill="#181326" stroke="#f0eae0" stroke-width="6" />
            <polygon points="100,18 136,88 64,88" fill="#4cd8ff" fill-opacity="0.28" stroke="#06050b" stroke-width="2.5" />
            <text x="12" y="18" fill="#c2cadb" font-family="monospace" font-size="7.5">BACKFACE HULL</text>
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
    const list = Array.isArray(spells) ? spells : [spells];
    const intensity = options.intensity || "standard";
    const stageClasses = ["vp-stage"];
    const layers = [];
    let hideDefaultSubject = false;

    for (const sp of list) {
      if (!sp) continue;
      if (sp.stackLayer) stageClasses.push(sp.stackLayer);
      if (sp.previewType === "ohkubo-cel" || sp.previewType === "pen-ink" || sp.previewType === "inverted-hull") {
        if (list.length === 1) hideDefaultSubject = true;
      }
      layers.push(buildLayerHTML(sp.previewType));
    }

    const intensityScale = intensity === "subtle" ? "0.62" : intensity === "harder" ? "1.18" : "1";

    return `
      <div class="${stageClasses.join(" ")}" style="--fx-strength:${intensityScale}">
        <div class="vp-backdrop"></div>
        <div class="vp-horizon"></div>
        ${hideDefaultSubject ? "" : `<div class="vp-subject">${SUBJECT_SVG}</div>`}
        ${layers.join("")}
      </div>
    `;
  }

  return { renderStage };
})();
