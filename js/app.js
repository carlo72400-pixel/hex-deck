/* HEX DECK v3: HOLIC x HEARTHSTONE x MARVEL SNAP Pro Controller (Clear RAW | FX + Intent Filter + Interactive Slider) */

const HexApp = (() => {
  let spells = [];
  let rituals = [];
  let spellMap = new Map();

  let activeRealm = "all";
  let activeIntent = "all";
  let activeSchool = "all";
  let active3DEngine = "all"; // all | blender | unreal | both
  let searchQuery = "";
  let showBanned = false;
  let fusionSlots = [null, null, null];
  let currentFusionResult = null;
  let activeDrawerIntensity = "standard";
  let cardObserver = null;
  let sentinelObserver = null;
  let scrollResumeTimer = null;
  let searchDebounceTimer = null;
  let renderedList = [];
  let renderedCount = 0;
  const BATCH_SIZE = 30;

  const PEDESTAL_TITLES = ["1 · BASE", "2 · MUTATE", "3 · FINISH"];

  const VIBE_PACKS = [
    {
      id: "trending-2026",
      name: "🔥 TRENDING 2026 FX",
      desc: "ASCII matrix + Bayer dither + Mesh aura + PiP zoom-out",
      altar: ["pho-ascii-matrix", "pho-bayer-dither", "pho-mesh-gradient-aura"],
      stack: ["pho-ascii-matrix", "pho-bayer-dither", "pho-mesh-gradient-aura", "vid-pip-zoom-chain", "txt-melting-liquify"]
    },
    {
      id: "melted-gothic-type",
      name: "🩸 MELTED GOTHIC TYPE",
      desc: "Melting Liquify + Gothic Orbital Logo + Thermal Map + Wing Crest",
      altar: ["txt-melting-liquify", "txt-gothic-orbital", "pho-thermal-gradient-map"],
      stack: ["txt-melting-liquify", "txt-gothic-orbital", "txt-distressed-wing-tag", "pho-thermal-gradient-map"]
    },
    {
      id: "opium-night",
      name: "🖤 OPIUM NIGHT DROP",
      desc: "Dark club glow + rage beat + chrome 3D + cold hook",
      altar: ["vid-remjet-halation", "sty-opium-sleek", "mus-carti-rage"],
      stack: ["vid-remjet-halation", "sty-opium-sleek", "wrd-cold-open-hook", "mus-carti-rage", "3d-chrome-orbit"]
    },
    {
      id: "whimsi-goth",
      name: "🎀 WHIMSI CUTE-GOTH",
      desc: "Dreamy whimsy + soft aura + 2hollis synth + anime cel",
      altar: ["pho-env-whimsy", "vid-subject-halo", "3d-ohkubo-cel"],
      stack: ["pho-env-whimsy", "vid-subject-halo", "wrd-rule-of-three", "mus-2hollis-flex", "3d-ohkubo-cel"]
    },
    {
      id: "afs-35mm",
      name: "🎞 AFS 35MM STORY",
      desc: "35mm film burn + dreamy smear + moody key light + night drive",
      altar: ["vid-film-burn", "sty-wkw-stepprint", "cam-rembrandt"],
      stack: ["vid-film-burn", "sty-wkw-stepprint", "cam-rembrandt", "wrd-kuleshov-subtext", "mus-0way-radio"]
    },
    {
      id: "reliquary-pilot",
      name: "⚔️ RELIQUARY ANIME PILOT",
      desc: "2-tone cel + thick ink outline + heist beat + beat switch",
      altar: ["3d-ohkubo-cel", "3d-inverted-hull", "vid-text-behind"],
      stack: ["3d-ohkubo-cel", "3d-inverted-hull", "wrd-reliquary-heist", "mus-beat-switch-arc", "vid-text-behind"]
    },
    {
      id: "cursed-2008",
      name: "📼 2008 CURSED AMV",
      desc: "Old CRT scanlines + goth rock cuts + haunted grit + ink hatch",
      altar: ["vid-crt-phosphor", "sty-evanescence-mv", "mus-sematary-mound"],
      stack: ["vid-crt-phosphor", "sty-evanescence-mv", "wrd-csm-quiet-chaos", "mus-sematary-mound", "3d-pen-ink"]
    },
    {
      id: "0tp-dispatch",
      name: "🗞 0TP NIGHT DISPATCH",
      desc: "Zine print texture + ransom type + dry punchline + 3D tunnel",
      altar: ["pho-riso-halftone", "vid-ransom-type", "3d-card-tunnel"],
      stack: ["pho-riso-halftone", "vid-ransom-type", "wrd-deadpan-escalation", "mus-vampworld-crate", "3d-card-tunnel"]
    }
  ];
  let activeVibePackId = null;
  const CUSTOM_PACKS_KEY = "hexdeck_custom_vibe_packs_v1";
  let customVibePacks = [];
  let liveFramesCache = [];
  let livePlateOpen = false;
  let storyboardScope = "all";

  function loadLocalCustomPacks() {
    try {
      const raw = localStorage.getItem(CUSTOM_PACKS_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) customVibePacks = arr;
      }
    } catch (_) {}
  }

  function saveLocalCustomPacks() {
    try {
      localStorage.setItem(CUSTOM_PACKS_KEY, JSON.stringify(customVibePacks));
    } catch (_) {}
  }

  function allVibePacks() {
    return [...customVibePacks, ...VIBE_PACKS];
  }

  const FRAME_BY_RARITY = {
    common: "./art/frame-common.webp",
    rare: "./art/frame-rare.webp",
    mythic: "./art/frame-mythic.webp"
  };

  const INTENT_LABELS = {
    fix: "FIX",
    cut: "CUT",
    vfx: "VFX",
    vibe: "VIBE",
    grade: "GRADE"
  };

  const IS_EMBEDDED = (window.self !== window.top) || window.location.search.includes("embedded=1");

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function costGems(n) {
    return "◆".repeat(Math.max(1, Math.min(3, n || 1)));
  }

  function realmDotClass(realm) {
    return realm === "3d" ? "d3" : realm;
  }

  function pickFrameBreakOverlay(sp) {
    // Keep outer corners ornate ONLY on Rare/Mythic (center 74% masked clear via CSS so RAW | FX stays razor readable!)
    if (sp.rarity === "common") return "";
    return "./art/popout-lilies.webp";
  }

  function spawnIncensePuffs(count = 4) {
    const layer = $("incense-puff-layer");
    if (!layer) return;
    for (let i = 0; i < count; i++) {
      const wisp = document.createElement("div");
      wisp.className = "incense-wisp";
      wisp.style.left = `${12 + Math.random() * 76}%`;
      wisp.style.animationDelay = `${i * 0.08}s`;
      layer.appendChild(wisp);
      setTimeout(() => wisp.remove(), 1900);
    }
  }

  function syncFixedOffsets() {
    const tb = $("standalone-topbar");
    const tbh = (tb && !IS_EMBEDDED) ? Math.ceil(tb.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty("--topbar-h", `${tbh}px`);
  }

  function closeAllHeaderPanels(exceptId = "") {
    if (exceptId !== "vibe-packs-panel") {
      $("vibe-packs-panel")?.classList.add("hidden");
      $("btn-toggle-vibes")?.setAttribute("aria-expanded", "false");
    }
    if (exceptId !== "filters-panel") {
      $("filters-panel")?.classList.add("hidden");
      $("btn-toggle-filters")?.setAttribute("aria-expanded", "false");
    }
    if (exceptId !== "live-plate-bar") {
      livePlateOpen = false;
      $("live-plate-bar")?.classList.add("hidden");
      $("btn-live-plate")?.setAttribute("aria-expanded", "false");
    }
    if (exceptId !== "hex-more-menu") {
      $("hex-more-menu")?.classList.add("hidden");
      $("btn-hex-more")?.setAttribute("aria-expanded", "false");
    }
  }

  function openAltarDrawer() {
    closeAllHeaderPanels();
    $("altar-drawer")?.classList.remove("hidden");
    $("altar-backdrop")?.classList.remove("hidden");
    $("btn-toggle-altar")?.setAttribute("aria-expanded", "true");
    $("fusion-section")?.classList.remove("collapsed");
    postAltarSyncToParent();
  }

  function closeAltarDrawer() {
    $("altar-drawer")?.classList.add("hidden");
    $("altar-backdrop")?.classList.add("hidden");
    $("btn-toggle-altar")?.setAttribute("aria-expanded", "false");
    postAltarSyncToParent();
  }

  function postAltarSyncToParent() {
    if (!IS_EMBEDDED || !window.parent || window.parent === window) return;
    const slotObjs = fusionSlots.map((id) => {
      const sp = id ? spellMap.get(id) : null;
      if (!sp) return null;
      return {
        id: sp.id,
        code: sp.code || "HEX",
        name: sp.name,
        realm: sp.realm || "",
        school: sp.school || "",
        proTerm: sp.proTerm || "",
        teachBack: sp.teachBack || "",
        recipe: sp.recipe || sp.teachBack || sp.proTerm || sp.name,
        apps: sp.apps || ["Resolve"],
      };
    });
    const drawerOpen = !$("altar-drawer")?.classList.contains("hidden");
    window.parent.postMessage({
      type: "hexdeck_altar_sync",
      slots: slotObjs,
      fusion: currentFusionResult ? {
        id: currentFusionResult.ritualId || currentFusionResult.code || "custom",
        code: currentFusionResult.code || "CHAIN",
        name: currentFusionResult.name || "",
        isSecretRitual: Boolean(currentFusionResult.isSecretRitual),
        signalChain: currentFusionResult.signalChain || "",
        vibe: currentFusionResult.vibe || "",
      } : null,
      drawerOpen,
    }, "*");
  }

  function toggleAltarDrawer() {
    const isHidden = $("altar-drawer")?.classList.contains("hidden");
    if (isHidden) openAltarDrawer();
    else closeAltarDrawer();
  }

  function syncFilterIndicator() {
    const hasFilter = activeIntent !== "all" || activeSchool !== "all" || active3DEngine !== "all" || showBanned;
    $("filter-active-dot")?.classList.toggle("hidden", !hasFilter);
    $("btn-quick-trending")?.classList.toggle("active", activeIntent === "trending");
    const summaryEl = $("active-filter-summary");
    if (summaryEl) {
      const parts = [];
      if (activeIntent !== "all") parts.push(activeIntent === "trending" ? "Trending" : activeIntent.toUpperCase());
      if (activeSchool !== "all") parts.push(activeSchool);
      if (activeRealm === "3d" && active3DEngine !== "all") parts.push(active3DEngine.toUpperCase());
      if (showBanned) parts.push("+ Banned");
      if (parts.length) {
        summaryEl.textContent = parts.join(" · ");
        summaryEl.classList.remove("hidden");
      } else {
        summaryEl.textContent = "";
        summaryEl.classList.add("hidden");
      }
    }
  }

  function initScrollAndViewportPerf() {
    // 60fps Zero-Lag Scroll Freezer: immediately pause all animations while scrolling
    window.addEventListener("scroll", () => {
      if (!document.body.classList.contains("is-scrolling")) {
        document.body.classList.add("is-scrolling");
      }
      clearTimeout(scrollResumeTimer);
      scrollResumeTimer = setTimeout(() => {
        document.body.classList.remove("is-scrolling");
      }, 160);
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      cardObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          entry.target.dataset.inview = entry.isIntersecting ? "1" : "0";
        }
      }, { rootMargin: "120px 0px" });
    }
  }

  async function stampOnWarRoomBoard() {
    if (window.HexCast) {
      await HexCast.syncPocketAltar(currentFusionResult, fusionSlots);
    }
    if (IS_EMBEDDED && window.parent) {
      window.parent.postMessage({ type: "hexdeck_stamp_on_board" }, "*");
    } else {
      showToast("Synced to WarRoom OS! Press X (SPELL) on your board to stamp.");
    }
  }

  /* === DATA INIT === */
  async function init() {
    if (IS_EMBEDDED) {
      document.body.classList.add("is-embedded-warroom");
    }
    syncFixedOffsets();
    window.addEventListener("resize", syncFixedOffsets);
    initScrollAndViewportPerf();
    try {
      const [sRes, rRes] = await Promise.all([
        fetch("./data/spells.json"),
        fetch("./data/rituals.json")
      ]);
      spells = await sRes.json();
      rituals = await rRes.json();
      spells.forEach((s) => {
        s._search = `${s.name} ${s.proTerm} ${s.teachBack} ${s.visualDemo || ""} ${s.school} ${s.code} ${s.recipe} ${(s.apps || []).join(" ")}`.toLowerCase();
      });
      spellMap = new Map(spells.map((s) => [s.id, s]));
      const searchEl = $("spell-search");
      if (searchEl) searchEl.placeholder = `Search ${spells.length} spells (whip, matte, ASCII, 35mm, glow)...`;
    } catch (err) {
      $("grid-status").textContent = "Failed to load Spell Vault JSON.";
      console.error("HEX DECK load error:", err);
      return;
    }

    loadLocalCustomPacks();
    if (window.HexCast) {
      HexCast.init(spellMap, updateAllUI);
      if (window.location.pathname.startsWith("/hex-deck") || window.location.port === "8970" || window.location.port === "8971") {
        HexCast.pingWarRoom().then((online) => {
          updateWarRoomHUD(online);
          if (online) {
            HexCast.fetchCustomVibePacks().then((remotePacks) => {
              if (remotePacks && remotePacks.length) {
                const seen = new Set(remotePacks.map((p) => p.id));
                customVibePacks = [...remotePacks, ...customVibePacks.filter((p) => !seen.has(p.id))];
                saveLocalCustomPacks();
                renderVibePacksBar();
              }
            });
          }
        });
      }
    }

    bindStaticControls();
    bindVibeAndLivePlateTools();
    renderVibePacksBar();
    renderRitualQuickStrip();
    updateAllUI();
    registerPWA();
  }

  function bindVibeAndLivePlateTools() {
    const saveBtn = $("btn-save-vibe-pack");
    if (saveBtn && !saveBtn._bound) {
      saveBtn._bound = true;
      saveBtn.addEventListener("click", async () => {
        const altarIds = fusionSlots.filter(Boolean);
        const trayIds = (window.HexCast ? HexCast.getTray() : [])
          .flatMap((t) => (t.isFusion && Array.isArray(t.spellIds) ? t.spellIds : [t.id]))
          .filter((id) => spellMap.has(id));
        const stackIds = [...new Set([...altarIds, ...trayIds])];
        if (!stackIds.length) {
          showToast("Slot 1-3 cards on the Altar or add cards to the Cast Tray first!");
          return;
        }
        const defaultName = currentFusionResult?.name || "MY CUSTOM PACK";
        const name = window.prompt("Name your Custom Vibe Pack (e.g. RELIQUARY Ep 1, BLOODBATH Night):", defaultName);
        if (!name || !name.trim()) return;
        const desc = window.prompt("Short 1-line note (what this pack does):", stackIds.slice(0, 4).map((id) => spellMap.get(id)?.name || id).join(" + ")) || "Custom saved stack";
        const pack = {
          id: `custom_${Date.now().toString(36)}`,
          name: `✦ ${name.trim().slice(0, 38)}`,
          desc: desc.trim().slice(0, 96),
          altar: (altarIds.length ? altarIds : stackIds).slice(0, 3),
          stack: stackIds.slice(0, 12),
          custom: true
        };
        customVibePacks.unshift(pack);
        saveLocalCustomPacks();
        activeVibePackId = pack.id;
        renderVibePacksBar();
        HexSFX.fusionCustom();
        if (window.HexCast) {
          await HexCast.saveCustomVibePack(pack);
        }
        showToast(`Saved Custom Vibe Pack "${pack.name}"!`);
      });
    }

    const plateBtn = $("btn-live-plate");
    const fileInp = $("input-live-plate-file");
    if (plateBtn && !plateBtn._bound) {
      plateBtn._bound = true;
      plateBtn.addEventListener("click", async () => {
        const nextOpen = !livePlateOpen;
        closeAllHeaderPanels(nextOpen ? "live-plate-bar" : "");
        livePlateOpen = nextOpen;
        const bar = $("live-plate-bar");
        if (!bar) return;
        bar.classList.toggle("hidden", !livePlateOpen);
        plateBtn.setAttribute("aria-expanded", livePlateOpen ? "true" : "false");
        if (livePlateOpen) {
          bar.innerHTML = `<span class="lp-hint">Pulling frames from active WarRoom board...</span>`;
          if (window.HexCast) {
            const res = await HexCast.fetchLiveFrames();
            liveFramesCache = res.ok ? (res.frames || []) : [];
          }
          renderLivePlateBar();
        }
      });
    }
    if (fileInp && !fileInp._bound) {
      fileInp._bound = true;
      fileInp.addEventListener("change", (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          applyCustomPreviewPlate({ url: String(reader.result || ""), label: f.name.slice(0, 24), source: "upload" });
        };
        reader.readAsDataURL(f);
        e.target.value = "";
      });
    }
  }

  function applyCustomPreviewPlate(plateObj) {
    if (!window.HexPreview) return;
    HexPreview.setCustomPlate(plateObj);
    const btn = $("btn-live-plate");
    if (btn) {
      btn.classList.toggle("active", Boolean(plateObj));
      btn.innerHTML = plateObj
        ? `<span class="cmd-ico" aria-hidden="true">📸</span><span>${escapeHTML(plateObj.label.slice(0, 12))}</span>`
        : `<span class="cmd-ico" aria-hidden="true">📸</span><span>My Shot</span>`;
    }
    renderLivePlateBar();
    renderFusionMat(false);
    renderGrid();
    showToast(plateObj ? `Testing all spells live on "${plateObj.label}"!` : "Switched back to xxxHOLiC default plates.");
  }

  function renderLivePlateBar() {
    const bar = $("live-plate-bar");
    if (!bar) return;
    const cur = window.HexPreview ? HexPreview.getCustomPlate() : null;
    const thumbs = liveFramesCache.slice(0, 14).map((fr, i) => `
      <button type="button" class="lp-thumb-btn ${cur && cur.url === fr.url ? "active" : ""}" data-lp-idx="${i}" title="${escapeHTML(fr.label)} (${escapeHTML(fr.source)})">
        <img src="${escapeHTML(fr.url)}" alt="${escapeHTML(fr.label)}" loading="lazy" />
        <span>${escapeHTML(fr.label.slice(0, 14))}</span>
      </button>
    `).join("");

    bar.innerHTML = `
      <div class="lp-controls">
        <button type="button" class="hud-pill vp-mini-btn ${!cur ? "active" : ""}" data-lp-reset="1">✦ xxxHOLiC PLATES</button>
        <button type="button" class="hud-pill vp-mini-btn" data-lp-upload="1">📤 UPLOAD PHOTO</button>
        <button type="button" class="hud-pill vp-mini-btn" data-lp-refresh="1">↻ REFRESH BOARD</button>
        <span class="lp-hint">${liveFramesCache.length ? `${liveFramesCache.length} real shoot frames ready` : "Upload any photo or open a photo board in WarRoom"}</span>
      </div>
      ${thumbs ? `<div class="lp-strip">${thumbs}</div>` : ""}
    `;
    if (!bar._bound) {
      bar._bound = true;
      bar.addEventListener("click", async (e) => {
        if (e.target.closest("[data-lp-reset]")) {
          applyCustomPreviewPlate(null);
          return;
        }
        if (e.target.closest("[data-lp-upload]")) {
          $("input-live-plate-file")?.click();
          return;
        }
        if (e.target.closest("[data-lp-refresh]")) {
          if (window.HexCast) {
            const res = await HexCast.fetchLiveFrames();
            liveFramesCache = res.ok ? (res.frames || []) : [];
          }
          renderLivePlateBar();
          return;
        }
        const tbtn = e.target.closest("[data-lp-idx]");
        if (tbtn) {
          const fr = liveFramesCache[Number(tbtn.dataset.lpIdx)];
          if (fr) applyCustomPreviewPlate({ url: fr.url, label: fr.label, source: fr.source });
        }
      });
    }
  }

  function renderVibePacksBar() {
    const bar = $("vibe-packs-bar");
    if (!bar) return;
    bar.innerHTML = allVibePacks().map((pk) => `
      <div class="vibe-pack-wrap">
        <button type="button" class="vibe-pack-btn ${pk.custom ? "is-custom" : ""} ${activeVibePackId === pk.id ? "active" : ""}" data-vibe-pack="${escapeHTML(pk.id)}" title="${escapeHTML(pk.desc)}">
          <span class="vp-btn-name">${escapeHTML(pk.name)}</span>
          <span class="vp-btn-desc">${escapeHTML(pk.desc)}</span>
        </button>
        ${pk.custom ? `<button type="button" class="vibe-pack-del" data-del-pack="${escapeHTML(pk.id)}" title="Delete custom pack">×</button>` : ""}
      </div>
    `).join("");
    if (!bar._bound) {
      bar._bound = true;
      bar.addEventListener("click", async (e) => {
        const del = e.target.closest("[data-del-pack]");
        if (del) {
          e.stopPropagation();
          const pid = del.dataset.delPack;
          customVibePacks = customVibePacks.filter((p) => p.id !== pid);
          saveLocalCustomPacks();
          renderVibePacksBar();
          if (window.HexCast) await HexCast.deleteCustomVibePack(pid);
          showToast("Removed custom Vibe Pack.");
          return;
        }
        const btn = e.target.closest("[data-vibe-pack]");
        if (!btn) return;
        loadVibePack(btn.dataset.vibePack);
      });
    }
  }

  async function loadVibePack(packId) {
    const pk = allVibePacks().find((p) => p.id === packId);
    if (!pk) return;
    activeVibePackId = pk.id;
    renderVibePacksBar();

    const altarIds = pk.altar.filter((id) => spellMap.has(id));
    fusionSlots = [altarIds[0] || null, altarIds[1] || null, altarIds[2] || null];
    if (window.HexCast) {
      HexCast.clearTray();
      pk.stack.forEach((id) => {
        const sp = spellMap.get(id);
        if (sp) HexCast.addSpellToTray(sp, "standard");
      });
    }
    HexSFX.fusionMythic();
    spawnIncensePuffs(6);
    renderFusionMat(true);
    renderCastTray();
    renderGrid();
    openAltarDrawer();
    if (window.HexCast) {
      await HexCast.syncPocketAltar(currentFusionResult, fusionSlots);
    }
    showToast(`Loaded ${pk.name}: ${pk.stack.length} spells ready on Altar & WarRoom!`);
  }

  function registerPWA() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  function bindStaticControls() {
    const updateMuteLabel = () => {
      const muted = HexSFX.isMuted();
      if ($("btn-mute")) {
        $("btn-mute").textContent = muted ? "SFX: OFF" : "SFX: ON";
        $("btn-mute").classList.toggle("active", !muted);
      }
      if ($("more-sfx-state")) {
        $("more-sfx-state").textContent = muted ? "OFF" : "ON";
      }
    };
    updateMuteLabel();
    $("btn-mute")?.addEventListener("click", () => {
      HexSFX.toggleMute();
      updateMuteLabel();
    });

    // Clean Zen Header Collapsible Drawers & Quick Controls
    $("btn-quick-trending")?.addEventListener("click", () => {
      HexSFX.click();
      activeIntent = activeIntent === "trending" ? "all" : "trending";
      $("intent-chips")?.querySelectorAll("[data-intent]").forEach((b) => {
        b.classList.toggle("active", b.dataset.intent === activeIntent);
      });
      syncFilterIndicator();
      renderGrid();
    });

    $("btn-toggle-vibes")?.addEventListener("click", () => {
      HexSFX.click();
      const panel = $("vibe-packs-panel");
      if (!panel) return;
      const nextOpen = panel.classList.contains("hidden");
      closeAllHeaderPanels(nextOpen ? "vibe-packs-panel" : "");
      panel.classList.toggle("hidden", !nextOpen);
      $("btn-toggle-vibes")?.setAttribute("aria-expanded", nextOpen ? "true" : "false");
    });
    $("btn-close-vibes")?.addEventListener("click", () => {
      HexSFX.click();
      closeAllHeaderPanels();
    });

    $("btn-toggle-filters")?.addEventListener("click", () => {
      HexSFX.click();
      const panel = $("filters-panel");
      if (!panel) return;
      const nextOpen = panel.classList.contains("hidden");
      closeAllHeaderPanels(nextOpen ? "filters-panel" : "");
      panel.classList.toggle("hidden", !nextOpen);
      $("btn-toggle-filters")?.setAttribute("aria-expanded", nextOpen ? "true" : "false");
    });
    $("btn-close-filters")?.addEventListener("click", () => {
      HexSFX.click();
      closeAllHeaderPanels();
    });
    $("btn-reset-filters")?.addEventListener("click", () => {
      HexSFX.click();
      activeIntent = "all";
      activeSchool = "all";
      active3DEngine = "all";
      showBanned = false;
      if ($("toggle-show-banned")) $("toggle-show-banned").checked = false;
      $("intent-chips")?.querySelectorAll("[data-intent]").forEach((b) => {
        b.classList.toggle("active", b.dataset.intent === "all");
      });
      renderSchoolChips();
      syncFilterIndicator();
      renderGrid();
    });

    $("btn-toggle-altar")?.addEventListener("click", () => {
      HexSFX.click();
      toggleAltarDrawer();
    });
    $("altar-backdrop")?.addEventListener("click", () => {
      HexSFX.click();
      closeAltarDrawer();
    });
    $("btn-cmd-cast")?.addEventListener("click", () => {
      HexSFX.click();
      openCastSheetModal();
    });

    // More Tools Popover Menu
    $("btn-hex-more")?.addEventListener("click", (e) => {
      e.stopPropagation();
      HexSFX.click();
      const menu = $("hex-more-menu");
      if (!menu) return;
      const nextOpen = menu.classList.contains("hidden");
      closeAllHeaderPanels(nextOpen ? "hex-more-menu" : "");
      menu.classList.toggle("hidden", !nextOpen);
      $("btn-hex-more")?.setAttribute("aria-expanded", nextOpen ? "true" : "false");
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".more-menu-wrap")) {
        $("hex-more-menu")?.classList.add("hidden");
        $("btn-hex-more")?.setAttribute("aria-expanded", "false");
      }
    });
    $("more-btn-rituals")?.addEventListener("click", () => { closeAllHeaderPanels(); HexSFX.click(); openCompendiumModal(); });
    $("more-btn-decks")?.addEventListener("click", () => { closeAllHeaderPanels(); HexSFX.click(); openDecksModal(); });
    $("more-btn-cast")?.addEventListener("click", () => { closeAllHeaderPanels(); HexSFX.click(); openCastSheetModal(); });
    $("more-btn-save-pack")?.addEventListener("click", () => { closeAllHeaderPanels(); $("btn-save-vibe-pack")?.click(); });
    $("more-btn-sfx")?.addEventListener("click", () => { HexSFX.toggleMute(); updateMuteLabel(); });
    $("more-btn-warroom")?.addEventListener("click", () => { closeAllHeaderPanels(); HexSFX.click(); openWarRoomModal(); });

    const censerBtn = $("btn-censer");
    if (censerBtn) {
      censerBtn.addEventListener("click", () => {
        HexSFX.fusionCustom();
        spawnIncensePuffs(6);
      });
    }

    // Binder Divider Tabs (Realms)
    $("realm-tabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".binder-tab");
      if (!btn) return;
      HexSFX.click();
      activeRealm = btn.dataset.realm;
      activeSchool = "all";
      active3DEngine = "all";
      document.querySelectorAll(".binder-tab").forEach((t) => {
        t.setAttribute("aria-selected", t === btn ? "true" : "false");
      });
      renderSchoolChips();
      syncFilterIndicator();
      renderGrid();
    });

    const jumpBtn = $("btn-jump-altar");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => {
        HexSFX.click();
        openAltarDrawer();
      });
    }
    $("btn-strip-clear")?.addEventListener("click", () => {
      HexSFX.remove();
      fusionSlots = [null, null, null];
      renderFusionMat(false);
      renderGrid();
    });

    // 1-Tap Job Intent Chips
    const intentWrap = $("intent-chips");
    if (intentWrap) {
      intentWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-intent]");
        if (!btn) return;
        HexSFX.click();
        activeIntent = btn.dataset.intent;
        intentWrap.querySelectorAll("[data-intent]").forEach((b) => b.classList.toggle("active", b === btn));
        syncFilterIndicator();
        renderGrid();
      });
    }

    // Search (debounced 75ms for zero-stutter typing across 462 spells)
    const searchEl = $("spell-search");
    const clearEl = $("search-clear");
    searchEl.addEventListener("input", () => {
      searchQuery = searchEl.value.trim().toLowerCase();
      clearEl.classList.toggle("show", searchQuery.length > 0);
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => renderGrid(), 75);
    });
    clearEl.addEventListener("click", () => {
      HexSFX.click();
      clearTimeout(searchDebounceTimer);
      searchEl.value = "";
      searchQuery = "";
      clearEl.classList.remove("show");
      renderGrid();
    });

    bindDelegatedGridEvents();

    $("toggle-show-banned").addEventListener("change", (e) => {
      HexSFX.click();
      showBanned = e.target.checked;
      syncFilterIndicator();
      renderGrid();
    });

    // Fusion Altar Controls
    const swapBtn = $("btn-fusion-swap");
    if (swapBtn) {
      swapBtn.addEventListener("click", () => swapFusionPedestals(0, 1));
    }

    $("btn-fusion-clear").addEventListener("click", () => {
      HexSFX.remove();
      fusionSlots = [null, null, null];
      renderFusionMat(false);
      renderGrid();
    });
    $("btn-fusion-toggle").addEventListener("click", () => {
      HexSFX.click();
      closeAltarDrawer();
    });

    // Universal Pointer Drag-and-Drop Engine (iPad Touch / Apple Pencil / Desktop Mouse)
    if (window.HexDrag) {
      HexDrag.init({
        onDropSlot: (payload, targetIdx) => {
          if (!payload || !payload.id) return;
          if (payload.fromSlot != null) {
            swapFusionPedestals(payload.fromSlot, targetIdx);
          } else {
            placeInFusionSlot(payload.id, targetIdx);
            showToast(`Slotted ${payload.name} on ${PEDESTAL_TITLES[targetIdx]}`);
          }
        },
        onDropCast: (payload) => {
          if (!payload || !payload.id || !window.HexCast) return;
          const sp = spellMap.get(payload.id);
          if (!sp) return;
          HexCast.addSpellToTray(sp, "standard");
          HexSFX.cast();
          renderCastTray();
          renderGrid();
          showToast(`Charged Cast Orb with ${sp.name}`);
        }
      });
    }

    document.querySelectorAll(".fusion-slot").forEach((slotEl) => {
      slotEl.addEventListener("dragover", (e) => {
        e.preventDefault();
        slotEl.classList.add("drag-over");
      });
      slotEl.addEventListener("dragleave", () => slotEl.classList.remove("drag-over"));
      slotEl.addEventListener("drop", (e) => {
        e.preventDefault();
        slotEl.classList.remove("drag-over");
        const id = e.dataTransfer.getData("text/plain");
        const idx = Number(slotEl.dataset.slot);
        if (id && spellMap.has(id)) {
          placeInFusionSlot(id, idx);
        }
      });
    });

    $("btn-compendium").addEventListener("click", () => {
      HexSFX.click();
      openCompendiumModal();
    });
    $("btn-decks").addEventListener("click", () => {
      HexSFX.click();
      openDecksModal();
    });
    $("btn-warroom").addEventListener("click", () => {
      HexSFX.click();
      openWarRoomModal();
    });
    $("btn-open-cast").addEventListener("click", () => {
      HexSFX.click();
      openCastSheetModal();
    });

    $("modal-backdrop").addEventListener("click", (e) => {
      if (e.target === $("modal-backdrop")) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
        closeAltarDrawer();
        closeAllHeaderPanels();
      }
    });

    // Two-way control bridge from WarRoom OS unified bottom ALTAR Dock
    window.addEventListener("message", (ev) => {
      const d = ev && ev.data;
      if (!d || typeof d !== "object") return;
      if (d.type === "warroom_altar_open_fusion") {
        openAltarDrawer();
      } else if (d.type === "warroom_altar_close_fusion") {
        closeAltarDrawer();
      } else if (d.type === "warroom_altar_toggle_fusion") {
        toggleAltarDrawer();
      } else if (d.type === "warroom_altar_clear") {
        fusionSlots = [null, null, null];
        renderFusionMat(false);
        renderGrid();
      } else if (d.type === "warroom_altar_remove_slot" && typeof d.slotIdx === "number") {
        if (d.slotIdx >= 0 && d.slotIdx <= 2) {
          fusionSlots[d.slotIdx] = null;
          renderFusionMat(false);
          renderGrid();
        }
      } else if (d.type === "warroom_altar_swap") {
        swapFusionPedestals(0, 1);
      } else if (d.type === "warroom_altar_request_sync") {
        postAltarSyncToParent();
      }
    });
  }

  function updateAllUI() {
    updateTabCounts();
    renderSchoolChips();
    syncFilterIndicator();
    renderFusionMat(false);
    renderGrid();
    renderCastTray();
    updateCompendiumHUD();
    updateWarRoomHUD();
  }

  function updateWarRoomHUD() {
    if (!window.HexCast) return;
    const online = HexCast.isWarRoomOnline();
    $("warroom-dot")?.classList.toggle("online", online);
    $("btn-warroom")?.classList.toggle("warroom-online", online);
    if ($("warroom-label")) $("warroom-label").textContent = online ? "WARROOM LIVE" : "WARROOM";
    if ($("more-wr-state")) $("more-wr-state").textContent = online ? "LIVE" : "OFFLINE";
  }

  function updateCompendiumHUD() {
    const discovered = window.HexCast ? HexCast.getDiscoveredRituals().length : 0;
    if ($("compendium-count")) $("compendium-count").textContent = `RITUALS ${discovered}/${rituals.length}`;
    if ($("more-rituals-count")) $("more-rituals-count").textContent = `${discovered}/${rituals.length}`;
    const decks = window.HexCast ? HexCast.getSavedDecks().length : 0;
    if ($("deck-count")) $("deck-count").textContent = String(decks);
    if ($("more-decks-count")) $("more-decks-count").textContent = String(decks);
  }

  function updateTabCounts() {
    const favs = window.HexCast ? HexCast.getFavorites() : new Set();
    const bans = window.HexCast ? HexCast.getBanned() : new Set();
    const visiblePool = spells.filter((s) => showBanned || !bans.has(s.id));
    $("cnt-all").textContent = String(visiblePool.length);
    $("cnt-video").textContent = String(visiblePool.filter((s) => s.realm === "video").length);
    const cntMask = $("cnt-mask");
    if (cntMask) cntMask.textContent = String(visiblePool.filter((s) => s.realm === "mask").length);
    const cntStyle = $("cnt-style");
    if (cntStyle) cntStyle.textContent = String(visiblePool.filter((s) => s.realm === "style").length);
    $("cnt-text").textContent = String(visiblePool.filter((s) => s.realm === "text").length);
    $("cnt-photo").textContent = String(visiblePool.filter((s) => s.realm === "photo").length);
    $("cnt-camera").textContent = String(visiblePool.filter((s) => s.realm === "camera").length);
    $("cnt-3d").textContent = String(visiblePool.filter((s) => s.realm === "3d").length);
    const cntWords = $("cnt-words");
    if (cntWords) cntWords.textContent = String(visiblePool.filter((s) => s.realm === "words").length);
    const cntMusic = $("cnt-music");
    if (cntMusic) cntMusic.textContent = String(visiblePool.filter((s) => s.realm === "music").length);
    $("cnt-favs").textContent = String(visiblePool.filter((s) => favs.has(s.id)).length);
  }

  function renderSchoolChips() {
    const bans = window.HexCast ? HexCast.getBanned() : new Set();
    const favs = window.HexCast ? HexCast.getFavorites() : new Set();
    const pool = spells.filter((s) => {
      if (!showBanned && bans.has(s.id)) return false;
      if (activeRealm === "favs") return favs.has(s.id);
      if (activeRealm !== "all") return s.realm === activeRealm;
      return true;
    });
    const counts = new Map();
    for (const sp of pool) {
      counts.set(sp.school, (counts.get(sp.school) || 0) + 1);
    }
    const schools = ["all", ...counts.keys()];
    if (activeSchool !== "all" && !counts.has(activeSchool)) {
      activeSchool = "all";
    }
    const wrap = $("school-chips");
    let engHtml = "";
    if (activeRealm === "3d") {
      const engDefs = [
        ["all", "ALL 3D"],
        ["blender", "🧊 BLENDER 5.2/5.3"],
        ["unreal", "⚡ UNREAL 5.8"],
        ["both", "✦ BLENDER + UNREAL"]
      ];
      engHtml = engDefs.map(([k, lbl]) => `
        <button class="school-chip ${active3DEngine === k ? "active" : ""}" data-3d-engine="${k}" type="button">
          ${lbl}
        </button>
      `).join("");
    }
    wrap.innerHTML = engHtml + schools.map((sc) => {
      const n = sc === "all" ? pool.length : counts.get(sc);
      const label = sc === "all" ? `ALL SCHOOLS (${n})` : `${escapeHTML(sc.toUpperCase())} (${n})`;
      return `
        <button class="school-chip ${activeSchool === sc ? "active" : ""}" data-school="${escapeHTML(sc)}" type="button">
          ${label}
        </button>
      `;
    }).join("");

    wrap.querySelectorAll("[data-3d-engine]").forEach((btn) => {
      btn.addEventListener("click", () => {
        HexSFX.click();
        active3DEngine = btn.dataset["3dEngine"] || btn.getAttribute("data-3d-engine") || "all";
        renderSchoolChips();
        syncFilterIndicator();
        renderGrid();
      });
    });

    wrap.querySelectorAll("[data-school]").forEach((btn) => {
      btn.addEventListener("click", () => {
        HexSFX.click();
        activeSchool = btn.dataset.school;
        renderSchoolChips();
        syncFilterIndicator();
        renderGrid();
      });
    });
  }

  function getFilteredSpells() {
    const favs = window.HexCast ? HexCast.getFavorites() : new Set();
    const bans = window.HexCast ? HexCast.getBanned() : new Set();

    return spells.filter((s) => {
      if (!showBanned && bans.has(s.id)) return false;
      if (activeRealm === "favs" && !favs.has(s.id)) return false;
      if (activeRealm !== "all" && activeRealm !== "favs" && s.realm !== activeRealm) return false;
      if (activeIntent === "trending") {
        if (!s.trending) return false;
      } else if (activeIntent !== "all" && s.intent !== activeIntent) {
        return false;
      }
      if (activeSchool !== "all" && s.school !== activeSchool) return false;
      if (activeRealm === "3d" && active3DEngine !== "all") {
        const appsStr = (s.apps || []).join(" ").toLowerCase();
        const isBl = appsStr.includes("blender");
        const isUe = appsStr.includes("unreal") || appsStr.includes("vplab") || appsStr.includes("niagara") || appsStr.includes("mrq") || appsStr.includes("sequencer");
        if (active3DEngine === "blender" && !isBl) return false;
        if (active3DEngine === "unreal" && !isUe) return false;
        if (active3DEngine === "both" && !(isBl && isUe)) return false;
      }
      if (searchQuery && !(s._search || "").includes(searchQuery)) return false;
      return true;
    });
  }

  function bindWipeSliders(root) {
    if (!root) return;
    root.querySelectorAll(".vp-range-slider").forEach((slider) => {
      const stage = slider.closest(".vp-stage");
      if (!stage) return;
      const stop = (e) => e.stopPropagation();
      slider.addEventListener("pointerdown", stop);
      slider.addEventListener("mousedown", stop);
      slider.addEventListener("touchstart", stop, { passive: true });
      slider.addEventListener("click", stop);
      slider.addEventListener("input", (e) => {
        e.stopPropagation();
        stage.style.setProperty("--split", `${slider.value}%`);
      });
    });
  }

  function buildCardHTML(sp, ctx) {
    const inFusion = ctx.fusedIds.has(sp.id);
    const slot0 = fusionSlots[0] === sp.id;
    const slot1 = fusionSlots[1] === sp.id;
    const slot2 = fusionSlots[2] === sp.id;
    const inCast = ctx.trayIds.has(sp.id);
    const isFav = ctx.favs.has(sp.id);
    const isBanned = ctx.bans.has(sp.id);
    const appsShort = (sp.apps || []).slice(0, 2).join(" / ");

    return `
      <div class="spell-card-wrap" data-inview="0">
        <article class="spell-card ${inFusion ? "in-fusion" : ""} ${isBanned ? "banned" : ""}"
                 data-id="${sp.id}"
                 data-rarity="${sp.rarity}">
          <div class="card-visual-shell">
            <div class="card-art-window">
              ${HexPreview.renderStage([sp])}
            </div>
            <div class="card-foil-glint" aria-hidden="true"></div>
            <button class="card-fav-star ${isFav ? "active" : ""}" data-action="fav" data-id="${sp.id}" type="button" aria-label="Favorite spell" title="${isFav ? "Remove from Favorites" : "Save to Favorites"}">
              ${isFav ? "★" : "☆"}
            </button>
          </div>

          <div class="card-body">
            <div class="card-kicker-row">
              <div class="card-kicker">
                <span class="realm-dot ${realmDotClass(sp.realm)}"></span>
                <span>${escapeHTML(sp.school)}</span>
              </div>
              <div class="card-badges">
                ${sp.trending ? `<span class="card-mini-badge trending">Trending</span>` : ""}
                ${sp.rarity === "mythic" ? `<span class="card-mini-badge mythic">Mythic</span>` : ""}
              </div>
            </div>

            <h3 class="card-name" title="${escapeHTML(sp.name)}">${escapeHTML(sp.name)}</h3>
            <p class="card-plain-lead">${escapeHTML(sp.teachBack)}</p>
            <div class="card-meta-line" title="${escapeHTML(sp.proTerm)}${appsShort ? ` · ${escapeHTML(appsShort)}` : ""}">
              <b>${escapeHTML(sp.proTerm)}</b>${appsShort ? ` · ${escapeHTML(appsShort)}` : ""}
            </div>
          </div>

          <div class="card-footer">
            <div class="card-slot-group" role="group" aria-label="Slot card onto Fusion Altar">
              <button class="card-slot-num ${slot0 ? "active" : ""}" data-action="slot-num" data-slot-idx="0" data-id="${sp.id}" type="button" title="Slot into Altar 1 · BASE">1</button>
              <button class="card-slot-num ${slot1 ? "active" : ""}" data-action="slot-num" data-slot-idx="1" data-id="${sp.id}" type="button" title="Slot into Altar 2 · MUTATE">2</button>
              <button class="card-slot-num ${slot2 ? "active" : ""}" data-action="slot-num" data-slot-idx="2" data-id="${sp.id}" type="button" title="Slot into Altar 3 · FINISH">3</button>
            </div>

            <div class="card-quick-group" role="group" aria-label="Send Spell or Add to Cast">
              <button class="card-send-btn" data-action="send-timeline" data-id="${sp.id}" type="button" title="Send straight to WarRoom TIMELINE FX track">TL</button>
              <button class="card-send-btn" data-action="send-fusion" data-id="${sp.id}" type="button" title="Send as a live node to FUSION VFX LAB">FUS</button>
              <button class="card-send-btn" data-action="send-photo" data-id="${sp.id}" type="button" title="Apply live on active PHOTO STUDIO layer">PS</button>
              <button class="card-cast-mini ${inCast ? "cast-active" : ""}" data-action="cast" data-id="${sp.id}" type="button" title="${inCast ? "In Cast Loadout (click to remove)" : "Add to Cast Loadout"}">
                ${inCast ? "✓" : "+"}
              </button>
            </div>
          </div>
        </article>
      </div>
    `;
  }

  function makeRenderCtx() {
    return {
      favs: window.HexCast ? HexCast.getFavorites() : new Set(),
      bans: window.HexCast ? HexCast.getBanned() : new Set(),
      trayIds: new Set((window.HexCast ? HexCast.getTray() : []).map((t) => t.id)),
      fusedIds: new Set(fusionSlots.filter(Boolean))
    };
  }

  function appendNextBatch(count = BATCH_SIZE) {
    const grid = $("spell-grid");
    if (!grid || renderedCount >= renderedList.length) return;
    const oldSentinel = grid.querySelector(".grid-load-sentinel");
    if (oldSentinel) oldSentinel.remove();

    const ctx = makeRenderCtx();
    const slice = renderedList.slice(renderedCount, renderedCount + count);
    renderedCount += slice.length;

    const tpl = document.createElement("template");
    tpl.innerHTML = slice.map((sp) => buildCardHTML(sp, ctx)).join("");
    const wraps = [...tpl.content.querySelectorAll(".spell-card-wrap")];
    grid.appendChild(tpl.content);

    if (cardObserver) {
      wraps.forEach((w) => cardObserver.observe(w));
    } else {
      wraps.forEach((w) => { w.dataset.inview = "1"; });
    }

    if (renderedCount < renderedList.length) {
      const rem = renderedList.length - renderedCount;
      const sent = document.createElement("div");
      sent.className = "grid-load-sentinel";
      sent.style.cssText = "grid-column:1/-1;display:flex;justify-content:center;padding:12px 0;";
      sent.innerHTML = `<button class="hud-pill" data-action="load-more" type="button">LOAD MORE (${rem} REMAINING)</button>`;
      grid.appendChild(sent);
      if (sentinelObserver) sentinelObserver.observe(sent);
    }
  }

  function bindDelegatedGridEvents() {
    const grid = $("spell-grid");
    if (!grid || grid._delegatedBound) return;
    grid._delegatedBound = true;

    // Stop slider interactions from triggering card drawer click
    const stopSlider = (e) => {
      if (e.target && e.target.classList && e.target.classList.contains("vp-range-slider")) {
        e.stopPropagation();
      }
    };
    grid.addEventListener("pointerdown", stopSlider, true);
    grid.addEventListener("mousedown", stopSlider, true);
    grid.addEventListener("touchstart", stopSlider, { capture: true, passive: true });
    grid.addEventListener("input", (e) => {
      const slider = e.target.closest(".vp-range-slider");
      if (!slider) return;
      e.stopPropagation();
      const stage = slider.closest(".vp-stage");
      if (stage) stage.style.setProperty("--split", `${slider.value}%`);
    });

    // Lightweight delegated hover 3D tilt (desktop mouse only, paused while scrolling)
    let hoveredCard = null;
    grid.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || document.body.classList.contains("is-scrolling") || document.body.classList.contains("hex-dragging")) return;
      const card = e.target.closest(".spell-card");
      if (hoveredCard && hoveredCard !== card) {
        hoveredCard.style.setProperty("--rx", "0deg");
        hoveredCard.style.setProperty("--ry", "0deg");
        hoveredCard.style.setProperty("--px", "0px");
        hoveredCard.style.setProperty("--py", "0px");
      }
      hoveredCard = card;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      card.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`);
      card.style.setProperty("--rx", `${((0.5 - ny) * 6).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${((nx - 0.5) * 8).toFixed(2)}deg`);
      card.style.setProperty("--px", `${((nx - 0.5) * 7).toFixed(1)}px`);
      card.style.setProperty("--py", `${((ny - 0.5) * 5).toFixed(1)}px`);
    }, { passive: true });

    grid.addEventListener("pointerleave", () => {
      if (hoveredCard) {
        hoveredCard.style.setProperty("--rx", "0deg");
        hoveredCard.style.setProperty("--ry", "0deg");
        hoveredCard.style.setProperty("--px", "0px");
        hoveredCard.style.setProperty("--py", "0px");
        hoveredCard = null;
      }
    });

    grid.addEventListener("click", (e) => {
      if (e.target.closest(".vp-range-slider")) return;
      const loadMore = e.target.closest('[data-action="load-more"]');
      if (loadMore) {
        HexSFX.click();
        appendNextBatch(BATCH_SIZE * 2);
        return;
      }
      const card = e.target.closest(".spell-card");
      if (!card) return;
      const id = card.dataset.id;
      const actionBtn = e.target.closest("[data-action]");
      if (actionBtn) {
        e.stopPropagation();
        const act = actionBtn.dataset.action;
        if (act === "fav") {
          HexSFX.click();
          if (window.HexCast) HexCast.toggleFavorite(id);
          updateTabCounts();
          renderGrid();
        } else if (act === "slot-num") {
          const targetIdx = Number(actionBtn.dataset.slotIdx);
          if (fusionSlots[targetIdx] === id) {
            fusionSlots[targetIdx] = null;
            HexSFX.remove();
            renderFusionMat(false);
            renderGrid();
          } else {
            placeInFusionSlot(id, targetIdx);
            showToast(`Slotted ${spellMap.get(id)?.name || "Card"} -> ${PEDESTAL_TITLES[targetIdx]}`);
          }
        } else if (act === "send-timeline" || act === "send-fusion" || act === "send-photo") {
          const sp = spellMap.get(id);
          if (sp) {
            HexSFX.slot();
            const target = act === "send-timeline" ? "timeline" : act === "send-fusion" ? "fusion" : "photo";
            const payload = {
              id: sp.id,
              name: sp.name,
              proTerm: sp.proTerm || "",
              teachBack: sp.teachBack || "",
              recipe: sp.recipe || sp.teachBack || sp.proTerm || "",
              realm: sp.realm || "",
              school: sp.school || "",
              apps: sp.apps || [],
            };
            if (window.parent && window.parent !== window) {
              window.parent.postMessage({ type: "hexdeck_send_anywhere", target, spell: payload }, "*");
              showToast(`Sent "${sp.name}" -> ${target.toUpperCase()}!`);
            } else {
              showToast(`Open HEX DECK inside WarRoom OS to 1-click send "${sp.name}" -> ${target.toUpperCase()}`);
            }
          }
        } else if (act === "cast") {
          if (window.HexCast) {
            const added = HexCast.toggleSpellInTray(spellMap.get(id));
            added ? HexSFX.slot() : HexSFX.remove();
            showToast(added ? `Added ${spellMap.get(id).name} to Cast Orb` : `Removed from Cast Orb`);
            renderCastTray();
            renderGrid();
          }
        }
        return;
      }
      HexSFX.click();
      openSpellDrawer(id);
    });

    if ("IntersectionObserver" in window && !sentinelObserver) {
      sentinelObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            sentinelObserver.unobserve(entry.target);
            appendNextBatch(BATCH_SIZE);
          }
        }
      }, { rootMargin: "900px 0px" });
    }
  }

  function renderGrid() {
    const list = getFilteredSpells();
    const grid = $("spell-grid");

    $("grid-status").textContent = list.length === spells.length
      ? `${spells.length} spells`
      : `${list.length} of ${spells.length} spells`;

    if (cardObserver) cardObserver.disconnect();
    if (sentinelObserver) sentinelObserver.disconnect();

    if (!list.length) {
      renderedList = [];
      renderedCount = 0;
      grid.innerHTML = `<div class="empty-state">NO SPELLS MATCH THAT FILTER. CLEAR SEARCH OR SWITCH REALMS / INTENTS.</div>`;
      return;
    }

    grid.innerHTML = "";
    renderedList = list;
    renderedCount = 0;
    appendNextBatch(BATCH_SIZE);
  }

  /* === FUSION ALTAR === */
  function renderRitualQuickStrip() {
    const strip = $("ritual-quick-strip");
    if (!strip) return;
    const picks = [
      "rit-ord-blood-noir",
      "rit-ord-found-broadcast",
      "rit-ord-resolve21-cinema",
      "rit-midnight-memory",
      "rit-clean-club-portrait",
      "rit-graffiti-wall"
    ].map((id) => rituals.find((r) => r.id === id)).filter(Boolean);

    strip.innerHTML = `<span class="fusion-hint" style="margin-right:4px;white-space:nowrap;">TRY COMBO:</span>` +
      picks.map((r) => `
        <button class="ritual-pill" data-ritual="${r.id}" type="button">
          ✦ ${escapeHTML(r.name)}
        </button>
      `).join("");

    strip.querySelectorAll(".ritual-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rit = rituals.find((r) => r.id === btn.dataset.ritual);
        if (!rit) return;
        fusionSlots = [
          rit.ingredients[0] || null,
          rit.ingredients[1] || null,
          rit.ingredients[2] || null
        ];
        openAltarDrawer();
        renderFusionMat(true);
        renderGrid();
      });
    });
  }

  function toggleInFusion(spellId) {
    const existingIdx = fusionSlots.indexOf(spellId);
    if (existingIdx !== -1) {
      fusionSlots[existingIdx] = null;
      HexSFX.remove();
      renderFusionMat(false);
      renderGrid();
      return;
    }
    const emptyIdx = fusionSlots.indexOf(null);
    if (emptyIdx === -1) {
      fusionSlots[2] = spellId;
    } else {
      fusionSlots[emptyIdx] = spellId;
    }
    renderFusionMat(true);
    renderGrid();
  }

  function placeInFusionSlot(spellId, slotIndex) {
    fusionSlots = fusionSlots.map((id) => (id === spellId ? null : id));
    fusionSlots[slotIndex] = spellId;
    renderFusionMat(true);
    renderGrid();
  }

  function swapFusionPedestals(idxA, idxB) {
    if (idxA === idxB || idxA < 0 || idxB < 0 || idxA > 2 || idxB > 2) return;
    if (!fusionSlots[idxA] && !fusionSlots[idxB]) {
      showToast("Slot at least 2 cards first, then swap their order!");
      return;
    }
    const tmp = fusionSlots[idxA];
    fusionSlots[idxA] = fusionSlots[idxB];
    fusionSlots[idxB] = tmp;
    HexSFX.slot();
    renderFusionMat(true);
    renderGrid();
  }

  let autoSyncTimer = null;
  function scheduleLiveAutoSync() {
    if (!window.HexCast) return;
    const onWarRoomLAN = window.location.pathname.startsWith("/hex-deck") || window.location.port === "8970" || window.location.port === "8971" || HexCast.isWarRoomOnline();
    if (!onWarRoomLAN) return;
    clearTimeout(autoSyncTimer);
    autoSyncTimer = setTimeout(async () => {
      const res = await HexCast.syncPocketAltar(currentFusionResult, fusionSlots);
      if (res && res.ok) updateWarRoomHUD();
    }, 180);
  }

  async function syncAltarToWarRoom() {
    if (!window.HexCast) return;
    HexSFX.cast();
    const res = await HexCast.syncPocketAltar(currentFusionResult, fusionSlots);
    updateWarRoomHUD();
    if (res.ok) {
      showToast(`Synced ${res.count} Rituals/Favs to WarRoom OS Pocket Altar!`);
    } else {
      showToast(`WarRoom OS offline (${res.error}). Open WarRoom OS on Mac to sync Pocket Altar.`);
    }
  }

  function renderFusionMat(triggerFX) {
    const slotEls = document.querySelectorAll(".fusion-slot");
    slotEls.forEach((el, idx) => {
      const id = fusionSlots[idx];
      const sp = id ? spellMap.get(id) : null;
      el.classList.remove("slam-in");
      if (!sp) {
        el.classList.remove("filled");
        el.onpointerdown = null;
        el.innerHTML = `
          <span class="slot-empty-num">${PEDESTAL_TITLES[idx]}</span>
          <span class="slot-empty-plus">+</span>
          <span class="slot-empty-num">${idx === 2 ? "OPTIONAL" : `TAP ${idx + 1} ON CARD`}</span>
        `;
      } else {
        el.classList.add("filled");
        if (triggerFX) {
          void el.offsetWidth;
          el.classList.add("slam-in");
        }
        el.innerHTML = `
          <div class="slot-filled-top">
            <span class="slot-code">${PEDESTAL_TITLES[idx]}</span>
            <button class="slot-remove" data-remove-slot="${idx}" type="button" aria-label="Remove card">&times;</button>
          </div>
          <div class="slot-name">${escapeHTML(sp.name)}</div>
          <div class="slot-term">⋮⋮ Drag to reorder</div>
        `;
        if (window.HexDrag) {
          el.onpointerdown = (e) => {
            HexDrag.startCandidate(e, { id: sp.id, code: sp.code, name: sp.name, fromSlot: idx });
          };
        }
      }
    });

    document.querySelectorAll("[data-remove-slot]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.removeSlot);
        fusionSlots[idx] = null;
        HexSFX.remove();
        renderFusionMat(false);
        renderGrid();
      });
    });

    const activeSpells = fusionSlots.map((id) => spellMap.get(id)).filter(Boolean);

    // Sync topbar Altar pips + slim Active Altar Strip (stays hidden when 0 cards slotted!)
    const altarBtn = $("btn-toggle-altar");
    if (altarBtn) {
      altarBtn.classList.toggle("has-slots", activeSpells.length > 0);
      altarBtn.querySelectorAll(".altar-pip").forEach((pip, i) => {
        pip.classList.toggle("filled", Boolean(fusionSlots[i]));
      });
    }
    const activeStrip = $("altar-active-strip");
    if (activeStrip) {
      activeStrip.classList.toggle("hidden", activeSpells.length === 0);
    }

    const miniSlots = $("mini-altar-slots");
    if (miniSlots) {
      const labels = [0, 1, 2].map((i) => {
        const sp = fusionSlots[i] ? spellMap.get(fusionSlots[i]) : null;
        return sp
          ? `<span class="mini-slot-pill filled" data-slot="${i}">${i + 1}. ${escapeHTML(sp.name)}</span>`
          : `<span class="mini-slot-pill" data-slot="${i}">${PEDESTAL_TITLES[i]}</span>`;
      });
      miniSlots.innerHTML = labels.join("");
    }
    const previewEl = $("fusion-preview");
    const metaEl = $("fusion-outcome-meta");
    const matSection = $("fusion-section");
    const outcomeBox = $("fusion-outcome-box");
    const flipper = $("fusion-card-flipper");
    const outcomeFrame = $("fusion-outcome-frame");

    matSection.classList.remove("fusion-mythic", "fusion-conflict");

    if (activeSpells.length === 0) {
      currentFusionResult = null;
      if (flipper) flipper.classList.add("is-facedown");
      previewEl.innerHTML = HexPreview.renderStage([]);
      metaEl.innerHTML = `
        <div class="outcome-badge-row"><span class="outcome-badge">ALTAR IDLE</span></div>
        <h3 class="outcome-title">TAP 1, 2, OR 3 ON ANY CARD</h3>
        <p class="outcome-vibe">Order changes the spell! Slot Node 1 (BASE) -> Node 2 (MUTATE) -> Node 3 (FINISH), drag the RAW | FX divider left/right on any card, and unlock ${rituals.length} Secret Rituals.</p>
      `;
      scheduleLiveAutoSync();
      postAltarSyncToParent();
      return;
    }

    previewEl.innerHTML = HexPreview.renderStage(activeSpells);
    bindWipeSliders(previewEl);

    if (activeSpells.length === 1) {
      currentFusionResult = null;
      if (flipper) flipper.classList.add("is-facedown");
      if (triggerFX) HexSFX.slot();
      const s = activeSpells[0];
      metaEl.innerHTML = `
        <div class="outcome-badge-row"><span class="outcome-badge">1 OF 2 SLOTTED</span></div>
        <h3 class="outcome-title">${escapeHTML(s.name)} + ???</h3>
        <p class="outcome-vibe">Slam 1 or 2 more cards onto the pedestals to flip the outcome card. Try pairing with: ${(s.synergies || []).map((id) => spellMap.get(id)?.name).filter(Boolean).join(", ")}.</p>
        ${IS_EMBEDDED ? `<div class="outcome-actions" style="margin-top:8px;"><button id="btn-stamp-single" class="btn-rpg primary" type="button">🎯 STAMP THIS CARD ON BOARD</button></div>` : ""}
      `;
      const sBtn = $("btn-stamp-single");
      if (sBtn) sBtn.addEventListener("click", stampOnWarRoomBoard);
      scheduleLiveAutoSync();
      postAltarSyncToParent();
      return;
    }

    if (!window.HexFusion) return;
    const result = HexFusion.fuse(activeSpells, rituals);
    currentFusionResult = result;

    if (outcomeFrame) {
      outcomeFrame.src = result.isSecretRitual ? FRAME_BY_RARITY.mythic : FRAME_BY_RARITY.rare;
    }

    if (flipper) {
      if (triggerFX) {
        flipper.classList.add("is-facedown");
        void flipper.offsetWidth;
        setTimeout(() => flipper.classList.remove("is-facedown"), 140);
      } else {
        flipper.classList.remove("is-facedown");
      }
    }

    if (result.conflicts.length > 0) {
      matSection.classList.add("fusion-conflict");
      if (triggerFX) HexSFX.conflict();
    } else if (result.isSecretRitual) {
      matSection.classList.add("fusion-mythic");
      if (miniSlots) {
        miniSlots.innerHTML = `<span class="mini-slot-pill mythic">✦ ${escapeHTML(result.name)}</span>` + miniSlots.innerHTML;
      }
      if (triggerFX) {
        HexSFX.fusionMythic();
        spawnIncensePuffs(7);
        outcomeBox.classList.remove("flash-trigger");
        void outcomeBox.offsetWidth;
        outcomeBox.classList.add("flash-trigger");
      }
      if (window.HexCast && result.ritualId) {
        const newlyFound = HexCast.markRitualDiscovered(result.ritualId);
        updateCompendiumHUD();
        if (newlyFound && triggerFX) {
          showToast(`FUSION COMPLETE: Unlocked ${result.name}!`);
        }
      }
    } else if (triggerFX) {
      HexSFX.fusionCustom();
      spawnIncensePuffs(4);
      outcomeBox.classList.remove("flash-trigger");
      void outcomeBox.offsetWidth;
      outcomeBox.classList.add("flash-trigger");
    }

    const badgeHTML = result.isSecretRitual
      ? `<span class="outcome-badge mythic">✦ ${result.isOrderedRitual ? "ORDER-LOCKED RITUAL" : "SECRET RITUAL"} // ${escapeHTML(result.code)}</span>`
      : `<span class="outcome-badge custom">SIGNAL CHAIN // ${activeSpells.length} NODES</span>`;

    const swapHintHTML = result.swapHint
      ? `<button id="btn-swap-hint" class="swap-hint-pill" type="button">⇄ SWAP I ↔ II TO UNLOCK: ${escapeHTML(result.swapHint)}</button>`
      : "";

    const warningsHTML = `
      <div class="outcome-warnings">
        ${result.conflicts.map((c) => `<div class="conflict-alert">⚠ CONFLICT: ${escapeHTML(c)}</div>`).join("")}
        ${result.faceGuard ? `<div class="face-guard-alert">◉ FACE GUARD: Keep FX/overlays clear of eyes and mouth (mask around face).</div>` : ""}
      </div>
    `;

    metaEl.innerHTML = `
      <div class="outcome-badge-row">
        ${badgeHTML}
        <span class="outcome-badge">WEIGHT ${costGems(result.totalWeight)}</span>
      </div>
      <h3 class="outcome-title">${escapeHTML(result.name)}</h3>
      <div class="card-pro-term" style="font-size:0.64rem;">CHAIN: ${escapeHTML(result.signalChain || "")}</div>
      ${swapHintHTML}
      <p class="outcome-vibe">${escapeHTML(result.vibe)}</p>
      ${warningsHTML}
      <ol class="outcome-steps">
        ${result.executionPlan.map((step) => `<li>${escapeHTML(step)}</li>`).join("")}
      </ol>
      <div class="outcome-actions">
        ${IS_EMBEDDED ? `<button id="btn-stamp-board" class="btn-rpg primary" type="button">🎯 STAMP ON BOARD</button>` : ""}
        <button id="btn-execute-live" class="btn-rpg mythic" type="button">⚡ EXECUTE LIVE / QUEUE</button>
        <div class="sb-cast-inline">
          <select id="sel-sb-scope" class="sb-scope-select" aria-label="Storyboard beat range">
            <option value="all" ${storyboardScope === "all" ? "selected" : ""}>All Shots</option>
            <option value="opener" ${storyboardScope === "opener" ? "selected" : ""}>Act 1 (Opener)</option>
            <option value="middle" ${storyboardScope === "middle" ? "selected" : ""}>Middle / Drop</option>
            <option value="ending" ${storyboardScope === "ending" ? "selected" : ""}>Ending</option>
          </select>
          <button id="btn-cast-storyboard" class="btn-rpg" type="button">🎬 CAST TO STORYBOARD</button>
        </div>
        <button id="btn-cast-fusion" class="btn-rpg ${IS_EMBEDDED ? "" : "primary"}" type="button">+ ADD TO CAST</button>
        <button id="btn-sync-pocket" class="btn-rpg" type="button">✦ SYNC POCKET ALTAR</button>
        <button id="btn-save-fusion-deck" class="btn-rpg" type="button">SAVE DECK</button>
      </div>
    `;

    const stampBoardBtn = $("btn-stamp-board");
    if (stampBoardBtn) {
      stampBoardBtn.addEventListener("click", stampOnWarRoomBoard);
    }

    const swapHintBtn = $("btn-swap-hint");
    if (swapHintBtn) {
      swapHintBtn.addEventListener("click", () => swapFusionPedestals(0, 1));
    }

    $("btn-cast-fusion").addEventListener("click", () => {
      if (!window.HexCast || !currentFusionResult) return;
      HexSFX.cast();
      HexCast.addFusionToTray(currentFusionResult);
      renderCastTray();
      showToast(`Charged Cast Orb with ${currentFusionResult.name}`);
    });

    $("btn-execute-live").addEventListener("click", async () => {
      if (!window.HexCast || !currentFusionResult) return;
      HexSFX.cast();
      showToast(`Running ${currentFusionResult.name} across Resolve / Blender / UE5...`);
      const res = await HexCast.executeLiveBatch({
        spell_ids: (currentFusionResult.ingredients || []).map((s) => s.id),
        spell_name: currentFusionResult.name,
        signal_chain: currentFusionResult.signalChain || "",
        execution_plan: currentFusionResult.executionPlan || [],
        wrap_compound: false,
        queue_if_standby: true
      });
      updateWarRoomHUD();
      if (res.ok) {
        const d = res.data || {};
        if (d.executed_count > 0) {
          showToast(`✓ Executed ${d.executed_count} spell(s) live!${d.queued_count ? ` (${d.queued_count} parked in Standby Flush Queue)` : ""}`);
        } else if (d.queued_count > 0) {
          showToast(`Standby: parked ${d.queued_count} job(s) in WarRoom Flush Queue (total ${d.queue_total})!`);
        } else {
          showToast(`Logged ${currentFusionResult.name} to WarRoom LIVE BAY!`);
        }
      } else {
        showToast(`Execute: ${res.error}`);
      }
    });

    $("sel-sb-scope")?.addEventListener("change", (e) => {
      storyboardScope = e.target.value || "all";
    });

    $("btn-cast-storyboard")?.addEventListener("click", async () => {
      if (!window.HexCast || !currentFusionResult) return;
      HexSFX.cast();
      const res = await HexCast.castToStoryboardSequence(currentFusionResult.ingredients || [], storyboardScope);
      if (res.ok) {
        showToast(`🎬 Stamped ${currentFusionResult.name} onto ${res.data?.stamped_shots || 0} Storyboard shot(s) (${storyboardScope.toUpperCase()})!`);
      } else {
        showToast(`Storyboard cast: ${res.error}`);
      }
    });

    $("btn-save-fusion-deck").addEventListener("click", () => {
      if (!window.HexCast || !currentFusionResult) return;
      HexSFX.slot();
      const deckName = currentFusionResult.name;
      HexCast.saveDeck(deckName, currentFusionResult.ingredients.map((s) => s.id), currentFusionResult.vibe);
      updateCompendiumHUD();
      showToast(`Saved "${deckName}" to Saved Decks`);
    });

    $("btn-sync-pocket").addEventListener("click", syncAltarToWarRoom);
    scheduleLiveAutoSync();
    postAltarSyncToParent();
  }

  /* === DUAL-LAYER SPELL PAGE DRAWER (WITH INTERACTIVE DRAGGABLE RAW <-> FX SLIDER!) === */
  function bindDrawerSlider(container) {
    const slider = container.querySelector(".vp-range-slider");
    const stage = container.querySelector(".vp-stage");
    if (!slider || !stage) return;
    slider.addEventListener("input", () => {
      stage.style.setProperty("--split", `${slider.value}%`);
    });
  }

  function openSpellDrawer(spellId) {
    const sp = spellMap.get(spellId);
    if (!sp) return;
    activeDrawerIntensity = "standard";

    const favs = window.HexCast ? HexCast.getFavorites() : new Set();
    const bans = window.HexCast ? HexCast.getBanned() : new Set();
    const isFav = favs.has(sp.id);
    const isBanned = bans.has(sp.id);
    const isWipe = (sp.previewSpec?.mode || "wipe") === "wipe";

    const sheet = $("drawer-sheet");
    sheet.innerHTML = `
      <div class="drawer-header">
        <div>
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;font-family:var(--font-mono);font-size:0.65rem;color:var(--gold-bright);">
            <span class="realm-dot ${realmDotClass(sp.realm)}"></span>
            <span>${escapeHTML(sp.code)}</span>
            <span>·</span>
            <span>${escapeHTML(sp.realm.toUpperCase())} / ${escapeHTML(sp.school)}</span>
            <span>·</span>
            <span>${costGems(sp.cost)}</span>
          </div>
          <h2 class="outcome-title" style="font-size:1.25rem;">${escapeHTML(sp.name)}</h2>
          <p style="margin:5px 0 3px;color:#fff7ea;font-size:0.94rem;font-weight:600;line-height:1.4;">${escapeHTML(sp.teachBack)}</p>
          <div class="card-pro-tag" style="margin-top:2px;"><span class="card-pro-lbl">PRO TERM</span><span>${escapeHTML(sp.proTerm)}</span></div>
        </div>
        <button class="drawer-close" id="btn-close-modal" type="button" aria-label="Close">&times;</button>
      </div>

      <div id="drawer-preview-box" class="drawer-preview">
        ${HexPreview.renderStage([sp], { intensity: activeDrawerIntensity, interactive: true, split: 50 })}
      </div>
      ${sp.visualDemo ? `<div class="card-visual-cue" style="margin-top:8px;">${isWipe ? "DRAG LEFT / RIGHT TO COMPARE · " : ""}${escapeHTML(sp.visualDemo)}</div>` : ""}

      <div class="drawer-section">
        <div class="drawer-label">How Strong? (Intensity Dial)</div>
        <div class="intensity-tabs">
          <button class="intensity-btn" data-int="subtle" type="button">SUBTLE (25%)</button>
          <button class="intensity-btn active" data-int="standard" type="button">STANDARD</button>
          <button class="intensity-btn" data-int="harder" type="button">GO HARDER</button>
        </div>
        <p id="drawer-intensity-desc" style="margin:0;font-size:0.82rem;color:var(--silver);">${escapeHTML(sp.intensities.standard)}</p>
      </div>

      <div class="drawer-section" style="display:grid;gap:10px;">
        <div>
          <div class="drawer-label" style="color:var(--emerald);">When To Cast</div>
          <p style="margin:0;font-size:0.82rem;color:var(--silver);">${escapeHTML(sp.whenToUse)}</p>
        </div>
        <div>
          <div class="drawer-label" style="color:#ff93ad;">When To Skip (Your Hard Rules)</div>
          <p style="margin:0;font-size:0.82rem;color:var(--silver);">${escapeHTML(sp.whenToSkip)}</p>
        </div>
      </div>

      <div class="drawer-section">
        <div class="drawer-label">Exact Execution Recipe (What I Run When You Cast This)</div>
        <p style="margin:0;font-family:var(--font-mono);font-size:0.74rem;color:#e5d2ff;line-height:1.5;">${escapeHTML(sp.recipe)}</p>
        <div class="card-apps" style="margin-top:8px;">
          ${(sp.apps || []).map((a) => `<span class="app-tag">${escapeHTML(a)}</span>`).join("")}
        </div>
      </div>

      <div class="drawer-section">
        <div class="drawer-label">Combo Synergies (Tap To Fuse Together)</div>
        <div class="synergy-list">
          ${(sp.synergies || []).map((synId) => {
            const partner = spellMap.get(synId);
            if (!partner) return "";
            return `<button class="synergy-chip" data-fuse-pair="${partner.id}" type="button">✦ FUSE WITH ${escapeHTML(partner.name)}</button>`;
          }).join("")}
        </div>
      </div>

      <div class="outcome-actions" style="margin-top:16px;">
        <button id="drw-fuse" class="btn-rpg" type="button">+ SLOT ON ALTAR</button>
        <button id="drw-cast" class="btn-rpg primary" type="button">+ CHARGE CAST ORB</button>
        <button id="drw-fav" class="btn-rpg ${isFav ? "mythic" : ""}" type="button">${isFav ? "★ FAVORITED" : "☆ FAVORITE"}</button>
        <button id="drw-ban" class="btn-rpg danger" type="button">${isBanned ? "UNBAN SPELL" : "BAN SPELL"}</button>
      </div>
    `;

    openModal();
    bindDrawerSlider($("drawer-preview-box"));
    $("btn-close-modal").addEventListener("click", closeModal);

    sheet.querySelectorAll(".intensity-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        HexSFX.click();
        activeDrawerIntensity = btn.dataset.int;
        sheet.querySelectorAll(".intensity-btn").forEach((b) => b.classList.toggle("active", b === btn));
        $("drawer-intensity-desc").textContent = sp.intensities[activeDrawerIntensity];
      });
    });

    sheet.querySelectorAll("[data-fuse-pair]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const partnerId = btn.dataset.fusePair;
        fusionSlots = [sp.id, partnerId, null];
        closeModal();
        openAltarDrawer();
        renderFusionMat(true);
        renderGrid();
      });
    });

    $("drw-fuse").addEventListener("click", () => {
      toggleInFusion(sp.id);
      closeModal();
    });

    $("drw-cast").addEventListener("click", () => {
      if (window.HexCast) {
        HexSFX.slot();
        HexCast.addSpellToTray(sp, activeDrawerIntensity);
        renderCastTray();
        renderGrid();
        showToast(`Charged Cast Orb with ${sp.name} (${activeDrawerIntensity.toUpperCase()})`);
      }
      closeModal();
    });

    $("drw-fav").addEventListener("click", () => {
      HexSFX.click();
      if (window.HexCast) {
        const nowFav = HexCast.toggleFavorite(sp.id);
        $("drw-fav").textContent = nowFav ? "★ FAVORITED" : "☆ FAVORITE";
        $("drw-fav").classList.toggle("mythic", nowFav);
        updateTabCounts();
        renderGrid();
      }
    });

    $("drw-ban").addEventListener("click", () => {
      HexSFX.remove();
      if (window.HexCast) {
        const nowBanned = HexCast.toggleBanned(sp.id);
        showToast(nowBanned ? `Banned ${sp.name} (hidden from grid)` : `Restored ${sp.name}`);
        updateTabCounts();
        renderGrid();
        closeModal();
      }
    });
  }

  /* === CAST TRAY & DUAL CAST MODAL === */
  function renderCastTray() {
    const items = window.HexCast ? HexCast.getTray() : [];
    if ($("tray-count")) $("tray-count").textContent = String(items.length);
    if ($("cmd-cast-count")) $("cmd-cast-count").textContent = String(items.length);
    if ($("more-cast-count")) $("more-cast-count").textContent = String(items.length);
    if ($("btn-cmd-cast")) $("btn-cmd-cast").classList.toggle("hidden", items.length === 0);
    const orb = $("btn-open-cast");
    if (orb) orb.classList.toggle("charged", items.length > 0);
    const chips = $("tray-chips");
    if (!chips) return;

    if (!items.length) {
      chips.innerHTML = `<span class="tray-empty-msg">Tap + CAST on cards or fuse a ritual on the Altar</span>`;
      return;
    }

    chips.innerHTML = items.map((item, idx) => `
      <span class="tray-chip">
        ${item.isFusion ? "✦ " : ""}${escapeHTML(item.name)}
        <button data-tray-rm="${idx}" type="button" aria-label="Remove">&times;</button>
      </span>
    `).join("");

    chips.querySelectorAll("[data-tray-rm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        HexSFX.remove();
        HexCast.removeFromTray(Number(btn.dataset.trayRm));
        renderCastTray();
        renderGrid();
      });
    });
  }

  function openCastSheetModal() {
    if (!window.HexCast) return;
    const sheet = $("drawer-sheet");

    const renderBody = () => {
      const currentItems = HexCast.getTray();
      const castBlockText = HexCast.formatCastBlock();
      const online = HexCast.isWarRoomOnline();

      sheet.innerHTML = `
        <div class="drawer-header">
          <div>
            <h2 class="outcome-title" style="font-size:1.15rem;">CAST LOADOUT // DUAL BRIDGE</h2>
            <div class="card-pro-term" style="margin-top:2px;">Fire straight to WarRoom OS on Wi-Fi or copy your Cast Block anywhere</div>
          </div>
          <button class="drawer-close" id="btn-close-modal" type="button" aria-label="Close">&times;</button>
        </div>

        <div class="drawer-section">
          <div class="drawer-label">Project / Clip Context (Optional)</div>
          <input id="cast-project-note" class="cast-note-input" type="text" placeholder="e.g. AFS Reel v2, Intro 0:00 to 0:08, Chorus drop..." value="${escapeHTML(HexCast.getProjectNote())}" />
        </div>

        <div class="drawer-section">
          <div class="drawer-label">Slotted Spells &amp; Rituals (${currentItems.length})</div>
          ${currentItems.length === 0
            ? `<p style="margin:0;color:var(--slate);font-size:0.82rem;">Cast Orb is empty. Tap +CAST on any spell card or fuse a combo first.</p>`
            : currentItems.map((it, idx) => `
                <div class="cast-item-card">
                  <div class="cast-item-row">
                    <strong style="font-family:var(--font-display);font-size:0.86rem;letter-spacing:0.06em;">
                      ${it.isFusion ? "✦ " : ""}${escapeHTML(it.name)}
                    </strong>
                    <div style="display:flex;gap:5px;align-items:center;">
                      <select data-int-idx="${idx}" style="background:#191024;border:1px solid var(--border-chrome);border-radius:3px;font-family:var(--font-mono);font-size:0.66rem;padding:3px 6px;">
                        <option value="subtle" ${it.intensity === "subtle" ? "selected" : ""}>SUBTLE 25%</option>
                        <option value="standard" ${it.intensity === "standard" ? "selected" : ""}>STANDARD</option>
                        <option value="harder" ${it.intensity === "harder" ? "selected" : ""}>GO HARDER</option>
                      </select>
                      <button class="slot-remove" data-rm-idx="${idx}" type="button">&times;</button>
                    </div>
                  </div>
                  <input class="cast-note-input" data-note-idx="${idx}" type="text" placeholder="Note or timestamp (e.g. at 0:14 on snare hit, keep off face)" value="${escapeHTML(it.note || "")}" />
                </div>
              `).join("")
          }
        </div>

        <div class="drawer-section">
          <div class="drawer-label">Generated Cast Block (Ready For Antigravity Chat)</div>
          <pre id="cast-block-preview" class="cast-block-pre">${escapeHTML(castBlockText)}</pre>
        </div>

        <div class="outcome-actions" style="margin-top:14px;">
          <button id="btn-copy-cast" class="btn-rpg primary" type="button" ${currentItems.length ? "" : "disabled"}>COPY CAST BLOCK</button>
          <button id="btn-send-warroom" class="btn-rpg ${online ? "mythic" : ""}" type="button" ${currentItems.length ? "" : "disabled"}>
            ${online ? "SEND TO WARROOM OS LIVE" : "SEND TO WARROOM OS (LAN)"}
          </button>
          <button id="btn-clear-tray" class="btn-rpg danger" type="button" ${currentItems.length ? "" : "disabled"}>CLEAR TRAY</button>
        </div>
      `;

      $("btn-close-modal").addEventListener("click", closeModal);

      $("cast-project-note").addEventListener("input", (e) => {
        HexCast.setProjectNote(e.target.value);
        $("cast-block-preview").textContent = HexCast.formatCastBlock();
      });

      sheet.querySelectorAll("[data-int-idx]").forEach((sel) => {
        sel.addEventListener("change", (e) => {
          HexCast.updateTrayItem(Number(sel.dataset.intIdx), { intensity: e.target.value });
          $("cast-block-preview").textContent = HexCast.formatCastBlock();
        });
      });

      sheet.querySelectorAll("[data-note-idx]").forEach((inp) => {
        inp.addEventListener("input", (e) => {
          HexCast.updateTrayItem(Number(inp.dataset.noteIdx), { note: e.target.value });
          $("cast-block-preview").textContent = HexCast.formatCastBlock();
        });
      });

      sheet.querySelectorAll("[data-rm-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          HexSFX.remove();
          HexCast.removeFromTray(Number(btn.dataset.rmIdx));
          renderCastTray();
          renderGrid();
          renderBody();
        });
      });

      $("btn-copy-cast").addEventListener("click", async () => {
        HexSFX.cast();
        const ok = await HexCast.copyCastBlock();
        showToast(ok ? "Cast Block copied! Paste straight into Antigravity." : "Copy failed, select text above.");
      });

      $("btn-send-warroom").addEventListener("click", async () => {
        HexSFX.cast();
        const res = await HexCast.pushToWarRoom();
        updateWarRoomHUD();
        showToast(res.ok ? "Cast sent straight to WarRoom OS!" : `WarRoom unreachable (${res.error}). Cast Block copied instead.`);
        if (!res.ok) await HexCast.copyCastBlock();
      });

      $("btn-clear-tray").addEventListener("click", () => {
        HexSFX.remove();
        HexCast.clearTray();
        renderCastTray();
        renderGrid();
        renderBody();
      });
    };

    renderBody();
    openModal();
  }

  /* === SECRET RITUAL COMPENDIUM MODAL === */
  function openCompendiumModal() {
    const discovered = new Set(window.HexCast ? HexCast.getDiscoveredRituals() : []);
    const sheet = $("drawer-sheet");
    sheet.innerHTML = `
      <div class="drawer-header">
        <div>
          <h2 class="outcome-title" style="font-size:1.15rem;">SECRET RITUAL COMPENDIUM (${discovered.size}/${rituals.length})</h2>
          <div class="card-pro-term" style="margin-top:2px;">Tap any ritual to slam its cards onto the Fusion Altar</div>
        </div>
        <button class="drawer-close" id="btn-close-modal" type="button" aria-label="Close">&times;</button>
      </div>
      <div style="margin-top:10px;">
        <input id="compendium-search" class="cast-note-input" type="search" placeholder="Filter ${rituals.length} rituals by name, vibe, or spell..." autocomplete="off" />
      </div>
      <div id="compendium-list" style="display:grid;gap:8px;margin-top:10px;"></div>
    `;

    const renderCompList = (q = "") => {
      const needle = q.trim().toLowerCase();
      const filtered = rituals.filter((r) => {
        if (!needle) return true;
        const ingNames = r.ingredients.map((id) => spellMap.get(id)?.name || id).join(" ");
        return `${r.code} ${r.name} ${r.subtitle || ""} ${r.vibe} ${ingNames}`.toLowerCase().includes(needle);
      });
      const listEl = $("compendium-list");
      listEl.innerHTML = filtered.map((r) => {
        const isFound = discovered.has(r.id);
        const ingNames = r.ingredients.map((id) => spellMap.get(id)?.name || id).join(r.ordered ? " → " : " + ");
        return `
          <div class="cast-item-card" style="border-color:${isFound ? "rgba(243,196,95,0.6)" : "var(--border-subtle)"};">
            <div class="cast-item-row">
              <div>
                <span class="outcome-badge ${isFound ? "mythic" : ""}">${escapeHTML(r.code)} ${r.ordered ? "ORDER" : ""} ${isFound ? "✦ UNLOCKED" : "HINT"}</span>
                <strong style="margin-left:6px;font-family:var(--font-display);font-size:0.9rem;">${escapeHTML(r.name)}</strong>
              </div>
              <button class="btn-rpg" data-load-ritual="${r.id}" type="button" style="min-height:32px;padding:0 10px;font-size:0.65rem;">FUSE NOW</button>
            </div>
            <div style="font-size:0.78rem;color:var(--silver);">${escapeHTML(r.vibe)}</div>
            <div style="font-family:var(--font-mono);font-size:0.68rem;color:#e4c6ff;">${escapeHTML(ingNames)}</div>
          </div>
        `;
      }).join("") || `<div class="empty-state">NO RITUALS MATCH "${escapeHTML(q)}".</div>`;

      listEl.querySelectorAll("[data-load-ritual]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const rit = rituals.find((r) => r.id === btn.dataset.loadRitual);
          if (!rit) return;
          fusionSlots = [rit.ingredients[0] || null, rit.ingredients[1] || null, rit.ingredients[2] || null];
          closeModal();
          openAltarDrawer();
          renderFusionMat(true);
          renderGrid();
        });
      });
    };

    renderCompList("");
    openModal();
    $("btn-close-modal").addEventListener("click", closeModal);
    $("compendium-search").addEventListener("input", (e) => renderCompList(e.target.value));
  }

  /* === SAVED DECKS MODAL === */
  function openDecksModal() {
    if (!window.HexCast) return;
    const decks = HexCast.getSavedDecks();
    const sheet = $("drawer-sheet");
    sheet.innerHTML = `
      <div class="drawer-header">
        <div>
          <h2 class="outcome-title" style="font-size:1.15rem;">SAVED DECKS &amp; SYNC</h2>
          <div class="card-pro-term" style="margin-top:2px;">Your saved fusion combos, favorites, and bans</div>
        </div>
        <button class="drawer-close" id="btn-close-modal" type="button" aria-label="Close">&times;</button>
      </div>
      <div style="margin-top:14px;">
        ${decks.length === 0
          ? `<p style="color:var(--slate);font-size:0.84rem;">No saved decks yet. Fuse 2 or 3 cards on the Altar and hit SAVE DECK.</p>`
          : decks.map((d, idx) => `
              <div class="cast-item-card">
                <div class="cast-item-row">
                  <strong style="font-family:var(--font-display);font-size:0.9rem;">✦ ${escapeHTML(d.name)}</strong>
                  <div style="display:flex;gap:6px;">
                    <button class="btn-rpg primary" data-load-deck="${idx}" type="button" style="min-height:32px;padding:0 10px;font-size:0.65rem;">LOAD ALTAR</button>
                    <button class="slot-remove" data-del-deck="${idx}" type="button">&times;</button>
                  </div>
                </div>
                <div style="font-size:0.78rem;color:var(--silver);">${escapeHTML(d.note || "")}</div>
                <div style="font-family:var(--font-mono);font-size:0.68rem;color:#e4c6ff;">
                  ${d.spellIds.map((id) => spellMap.get(id)?.name || id).join(" + ")}
                </div>
              </div>
            `).join("")
        }
      </div>
      <div class="drawer-section">
        <div class="drawer-label">Backup / Transfer State (JSON)</div>
        <div class="outcome-actions">
          <button id="btn-export-state" class="btn-rpg" type="button">COPY SYNC JSON</button>
          <button id="btn-import-state" class="btn-rpg" type="button">IMPORT SYNC JSON</button>
        </div>
      </div>
    `;
    openModal();
    $("btn-close-modal").addEventListener("click", closeModal);

    sheet.querySelectorAll("[data-load-deck]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = decks[Number(btn.dataset.loadDeck)];
        if (!d) return;
        fusionSlots = [d.spellIds[0] || null, d.spellIds[1] || null, d.spellIds[2] || null];
        closeModal();
        openAltarDrawer();
        renderFusionMat(true);
        renderGrid();
      });
    });

    sheet.querySelectorAll("[data-del-deck]").forEach((btn) => {
      btn.addEventListener("click", () => {
        HexSFX.remove();
        HexCast.deleteDeck(Number(btn.dataset.delDeck));
        updateCompendiumHUD();
        openDecksModal();
      });
    });

    $("btn-export-state").addEventListener("click", async () => {
      HexSFX.click();
      await HexCast.exportStateToClipboard();
      showToast("Copied HEX DECK state JSON to clipboard");
    });

    $("btn-import-state").addEventListener("click", () => {
      const raw = prompt("Paste HEX DECK sync JSON:");
      if (!raw) return;
      const ok = HexCast.importStateJSON(raw);
      if (ok) {
        HexSFX.fusionCustom();
        updateAllUI();
        showToast("Imported saved decks, favs, and rituals!");
        closeModal();
      } else {
        HexSFX.conflict();
        showToast("Invalid sync JSON.");
      }
    });
  }

  /* === WARROOM OS LAN BRIDGE MODAL === */
  function openWarRoomModal() {
    if (!window.HexCast) return;
    const sheet = $("drawer-sheet");
    const url = HexCast.getWarRoomURL();
    const online = HexCast.isWarRoomOnline();
    sheet.innerHTML = `
      <div class="drawer-header">
        <div>
          <h2 class="outcome-title" style="font-size:1.15rem;">WARROOM OS BRIDGE (LAN)</h2>
          <div class="card-pro-term" style="margin-top:2px;">Direct Wi-Fi link to your Mac WarRoom OS server (CORS enabled)</div>
        </div>
        <button class="drawer-close" id="btn-close-modal" type="button" aria-label="Close">&times;</button>
      </div>
      <div class="drawer-section">
        <div class="drawer-label">WarRoom OS Endpoint</div>
        <input id="wr-url-input" class="cast-note-input" type="url" value="${escapeHTML(url)}" placeholder="http://127.0.0.1:8970 or http://192.168.x.x:8970" />
        <p style="margin:8px 0 0;font-size:0.76rem;color:var(--slate);">
          On Mac use <code>http://127.0.0.1:8970</code>. On your S25 Ultra or iPad at home, enter your Mac's LAN IP (shown in Studio HUD v2.1 QR). Away from home, HEX DECK automatically falls back to 1-tap Cast Block copy.
        </p>
        <div class="outcome-actions" style="margin-top:10px;">
          <button id="btn-wr-save" class="btn-rpg primary" type="button">SAVE &amp; TEST CONNECTION</button>
          <button id="btn-wr-sync-pocket" class="btn-rpg mythic" type="button">✦ SYNC POCKET ALTAR NOW</button>
          <span class="outcome-badge ${online ? "mythic" : ""}" id="wr-test-status">${online ? "CONNECTED" : "OFFLINE / STANDALONE"}</span>
        </div>
      </div>
    `;
    openModal();
    $("btn-close-modal").addEventListener("click", closeModal);
    $("btn-wr-save").addEventListener("click", async () => {
      HexSFX.click();
      HexCast.setWarRoomURL($("wr-url-input").value.trim());
      $("wr-test-status").textContent = "PINGING...";
      const ok = await HexCast.pingWarRoom();
      updateWarRoomHUD();
      $("wr-test-status").textContent = ok ? "CONNECTED LIVE" : "UNREACHABLE (STANDALONE MODE)";
      showToast(ok ? "Connected to WarRoom OS!" : "WarRoom OS offline. Standalone Cast Block ready.");
    });
    const wrSyncBtn = $("btn-wr-sync-pocket");
    if (wrSyncBtn) {
      wrSyncBtn.addEventListener("click", async () => {
        HexCast.setWarRoomURL($("wr-url-input").value.trim());
        await syncAltarToWarRoom();
      });
    }
  }

  function openModal() {
    const bd = $("modal-backdrop");
    bd.classList.add("open");
    bd.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    const bd = $("modal-backdrop");
    bd.classList.remove("open");
    bd.setAttribute("aria-hidden", "true");
  }

  document.addEventListener("DOMContentLoaded", init);
  return { showToast };
})();
