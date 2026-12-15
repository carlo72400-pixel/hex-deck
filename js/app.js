/* HEX DECK: Main UI Controller (Compendium Grid, Filters, Spell Drawer, Fusion Mat, Cast Tray) */

const HexApp = (() => {
  let spells = [];
  let rituals = [];
  let spellMap = new Map();

  let activeRealm = "all";
  let activeSchool = "all";
  let searchQuery = "";
  let showBanned = false;
  let fusionSlots = [null, null, null];
  let currentFusionResult = null;
  let activeDrawerIntensity = "standard";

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

  /* === DATA INIT === */
  async function init() {
    try {
      const [sRes, rRes] = await Promise.all([
        fetch("./data/spells.json"),
        fetch("./data/rituals.json")
      ]);
      spells = await sRes.json();
      rituals = await rRes.json();
      spellMap = new Map(spells.map((s) => [s.id, s]));
    } catch (err) {
      $("grid-status").textContent = "Failed to load Spell Vault JSON.";
      console.error("HEX DECK load error:", err);
      return;
    }

    if (window.HexCast) {
      HexCast.init(spellMap, updateAllUI);
      if (window.location.port === "8970") {
        HexCast.pingWarRoom().then(updateWarRoomHUD);
      }
    }

    bindStaticControls();
    renderRitualQuickStrip();
    updateAllUI();
    registerPWA();
  }

  function registerPWA() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  function bindStaticControls() {
    // Mute toggle
    const updateMuteLabel = () => {
      $("btn-mute").textContent = HexSFX.isMuted() ? "SFX: OFF" : "SFX: ON";
      $("btn-mute").classList.toggle("active", !HexSFX.isMuted());
    };
    updateMuteLabel();
    $("btn-mute").addEventListener("click", () => {
      HexSFX.toggleMute();
      updateMuteLabel();
    });

    // Realm tabs
    $("realm-tabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".realm-tab");
      if (!btn) return;
      HexSFX.click();
      activeRealm = btn.dataset.realm;
      activeSchool = "all";
      document.querySelectorAll(".realm-tab").forEach((t) => {
        t.setAttribute("aria-selected", t === btn ? "true" : "false");
      });
      renderSchoolChips();
      renderGrid();
    });

    // Search
    const searchEl = $("spell-search");
    const clearEl = $("search-clear");
    searchEl.addEventListener("input", () => {
      searchQuery = searchEl.value.trim().toLowerCase();
      clearEl.classList.toggle("show", searchQuery.length > 0);
      renderGrid();
    });
    clearEl.addEventListener("click", () => {
      HexSFX.click();
      searchEl.value = "";
      searchQuery = "";
      clearEl.classList.remove("show");
      renderGrid();
    });

    $("toggle-show-banned").addEventListener("change", (e) => {
      HexSFX.click();
      showBanned = e.target.checked;
      renderGrid();
    });

    // Fusion Mat Header Actions
    $("btn-fusion-clear").addEventListener("click", () => {
      HexSFX.remove();
      fusionSlots = [null, null, null];
      renderFusionMat(false);
      renderGrid();
    });
    $("btn-fusion-toggle").addEventListener("click", () => {
      HexSFX.click();
      const sec = $("fusion-section");
      const collapsed = sec.classList.toggle("collapsed");
      $("btn-fusion-toggle").textContent = collapsed ? "SHOW MAT" : "HIDE";
    });

    // Fusion slot drop zones (drag & drop for iPad/Mac)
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

    // Topbar modals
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

    // Modal close on backdrop or ESC
    $("modal-backdrop").addEventListener("click", (e) => {
      if (e.target === $("modal-backdrop")) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }

  function updateAllUI() {
    updateTabCounts();
    renderSchoolChips();
    renderFusionMat(false);
    renderGrid();
    renderCastTray();
    updateCompendiumHUD();
    updateWarRoomHUD();
  }

  function updateWarRoomHUD() {
    if (!window.HexCast) return;
    const online = HexCast.isWarRoomOnline();
    $("warroom-dot").classList.toggle("online", online);
    $("btn-warroom").classList.toggle("warroom-online", online);
    $("warroom-label").textContent = online ? "WARROOM LIVE" : "WARROOM";
  }

  function updateCompendiumHUD() {
    const discovered = window.HexCast ? HexCast.getDiscoveredRituals().length : 0;
    $("compendium-count").textContent = `RITUALS ${discovered}/${rituals.length}`;
    const decks = window.HexCast ? HexCast.getSavedDecks().length : 0;
    $("deck-count").textContent = String(decks);
  }

  function updateTabCounts() {
    const favs = window.HexCast ? HexCast.getFavorites() : new Set();
    const bans = window.HexCast ? HexCast.getBanned() : new Set();
    const visiblePool = spells.filter((s) => showBanned || !bans.has(s.id));
    $("cnt-all").textContent = String(visiblePool.length);
    $("cnt-video").textContent = String(visiblePool.filter((s) => s.realm === "video").length);
    $("cnt-photo").textContent = String(visiblePool.filter((s) => s.realm === "photo").length);
    $("cnt-camera").textContent = String(visiblePool.filter((s) => s.realm === "camera").length);
    $("cnt-3d").textContent = String(visiblePool.filter((s) => s.realm === "3d").length);
    $("cnt-favs").textContent = String(visiblePool.filter((s) => favs.has(s.id)).length);
  }

  function renderSchoolChips() {
    const pool = activeRealm === "all" || activeRealm === "favs"
      ? spells
      : spells.filter((s) => s.realm === activeRealm);
    const schools = ["all", ...new Set(pool.map((s) => s.school))];
    const wrap = $("school-chips");
    wrap.innerHTML = schools.map((sc) => `
      <button class="school-chip ${activeSchool === sc ? "active" : ""}" data-school="${escapeHTML(sc)}" type="button">
        ${sc === "all" ? "ALL SCHOOLS" : escapeHTML(sc.toUpperCase())}
      </button>
    `).join("");

    wrap.querySelectorAll(".school-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        HexSFX.click();
        activeSchool = btn.dataset.school;
        renderSchoolChips();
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
      if (activeSchool !== "all" && s.school !== activeSchool) return false;
      if (searchQuery) {
        const hay = `${s.name} ${s.proTerm} ${s.teachBack} ${s.school} ${s.code} ${s.recipe} ${(s.apps || []).join(" ")}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    });
  }

  function renderGrid() {
    const list = getFilteredSpells();
    const grid = $("spell-grid");
    const favs = window.HexCast ? HexCast.getFavorites() : new Set();
    const bans = window.HexCast ? HexCast.getBanned() : new Set();
    const trayIds = new Set((window.HexCast ? HexCast.getTray() : []).map((t) => t.id));
    const fusedIds = new Set(fusionSlots.filter(Boolean));

    $("grid-status").textContent = `Showing ${list.length} of ${spells.length} spells`;

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state">NO SPELLS MATCH THAT FILTER. CLEAR SEARCH OR SWITCH REALMS.</div>`;
      return;
    }

    grid.innerHTML = list.map((sp) => {
      const inFusion = fusedIds.has(sp.id);
      const inCast = trayIds.has(sp.id);
      const isFav = favs.has(sp.id);
      const isBanned = bans.has(sp.id);
      return `
        <article class="spell-card ${inFusion ? "in-fusion" : ""} ${isBanned ? "banned" : ""}"
                 data-id="${sp.id}"
                 data-rarity="${sp.rarity}"
                 draggable="true">
          <div class="card-head">
            <div class="card-code-wrap">
              <span class="realm-dot ${realmDotClass(sp.realm)}"></span>
              <span class="card-code">${escapeHTML(sp.code)}</span>
              <span class="card-school">${escapeHTML(sp.school)}</span>
            </div>
            <span class="card-cost" title="GPU/Pass weight (${sp.cost}/3)">${costGems(sp.cost)}</span>
          </div>

          <div class="card-art">
            ${HexPreview.renderStage([sp])}
            <button class="card-fav-star ${isFav ? "active" : ""}" data-action="fav" data-id="${sp.id}" type="button" aria-label="Favorite spell">
              ${isFav ? "★" : "☆"}
            </button>
            <span class="card-rarity-pip ${sp.rarity}">${sp.rarity}</span>
          </div>

          <div class="card-body">
            <h3 class="card-name">${escapeHTML(sp.name)}</h3>
            <div class="card-pro-term">${escapeHTML(sp.proTerm)}</div>
            <p class="card-teachback">${escapeHTML(sp.teachBack)}</p>
            <div class="card-apps">
              ${(sp.apps || []).map((a) => `<span class="app-tag">${escapeHTML(a)}</span>`).join("")}
            </div>
          </div>

          <div class="card-actions">
            <button class="card-btn ${inFusion ? "fuse-active" : ""}" data-action="fuse" data-id="${sp.id}" type="button">
              ${inFusion ? "SLOTTED ✓" : "+ FUSE"}
            </button>
            <button class="card-btn ${inCast ? "cast-active" : ""}" data-action="cast" data-id="${sp.id}" type="button">
              ${inCast ? "IN TRAY ✓" : "+ CAST"}
            </button>
          </div>
        </article>
      `;
    }).join("");

    // Bind card interactions (tilt foil, drag, actions, open drawer)
    grid.querySelectorAll(".spell-card").forEach((card) => {
      const id = card.dataset.id;

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", `${x.toFixed(1)}%`);
        card.style.setProperty("--my", `${y.toFixed(1)}%`);
      });

      card.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", id);
        e.dataTransfer.effectAllowed = "copy";
      });

      card.addEventListener("click", (e) => {
        const actionBtn = e.target.closest("[data-action]");
        if (actionBtn) {
          e.stopPropagation();
          const act = actionBtn.dataset.action;
          if (act === "fav") {
            HexSFX.click();
            if (window.HexCast) HexCast.toggleFavorite(id);
            updateTabCounts();
            renderGrid();
          } else if (act === "fuse") {
            toggleInFusion(id);
          } else if (act === "cast") {
            if (window.HexCast) {
              const added = HexCast.toggleSpellInTray(spellMap.get(id));
              added ? HexSFX.slot() : HexSFX.remove();
              showToast(added ? `Added ${spellMap.get(id).name} to Cast Tray` : `Removed from Cast Tray`);
              renderCastTray();
              renderGrid();
            }
          }
          return;
        }
        HexSFX.click();
        openSpellDrawer(id);
      });
    });
  }

  /* === HEARTHSTONE FUSION MAT === */
  function renderRitualQuickStrip() {
    const strip = $("ritual-quick-strip");
    if (!strip) return;
    const featured = rituals.slice(0, 6);
    strip.innerHTML = `<span class="fusion-hint" style="margin-right:4px;white-space:nowrap;">TRY COMBO:</span>` +
      featured.map((r) => `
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
        $("fusion-section").classList.remove("collapsed");
        $("btn-fusion-toggle").textContent = "HIDE";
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
      // Replace slot 2 (3rd slot) smoothly
      fusionSlots[2] = spellId;
    } else {
      fusionSlots[emptyIdx] = spellId;
    }
    $("fusion-section").classList.remove("collapsed");
    $("btn-fusion-toggle").textContent = "HIDE";
    renderFusionMat(true);
    renderGrid();
  }

  function placeInFusionSlot(spellId, slotIndex) {
    // Avoid duplicates across slots
    fusionSlots = fusionSlots.map((id) => (id === spellId ? null : id));
    fusionSlots[slotIndex] = spellId;
    renderFusionMat(true);
    renderGrid();
  }

  function renderFusionMat(triggerFX) {
    const slotEls = document.querySelectorAll(".fusion-slot");
    slotEls.forEach((el, idx) => {
      const id = fusionSlots[idx];
      const sp = id ? spellMap.get(id) : null;
      if (!sp) {
        el.classList.remove("filled");
        el.innerHTML = `
          <span class="slot-empty-num">SLOT ${idx === 0 ? "I" : idx === 1 ? "II" : "III"}</span>
          <span class="slot-empty-plus">+</span>
          <span class="slot-empty-num">${idx === 2 ? "OPTIONAL" : "TAP +FUSE"}</span>
        `;
      } else {
        el.classList.add("filled");
        el.innerHTML = `
          <div class="slot-filled-top">
            <span class="slot-code">${escapeHTML(sp.code)}</span>
            <button class="slot-remove" data-remove-slot="${idx}" type="button" aria-label="Remove card">&times;</button>
          </div>
          <div class="slot-name">${escapeHTML(sp.name)}</div>
          <div class="slot-term">${escapeHTML(sp.proTerm)}</div>
        `;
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
    const previewEl = $("fusion-preview");
    const metaEl = $("fusion-outcome-meta");
    const matSection = $("fusion-section");
    const outcomeBox = $("fusion-outcome-box");

    matSection.classList.remove("fusion-mythic", "fusion-conflict");

    if (activeSpells.length === 0) {
      currentFusionResult = null;
      previewEl.innerHTML = HexPreview.renderStage([]);
      metaEl.innerHTML = `
        <div class="outcome-badge-row"><span class="outcome-badge">AWAITING CARDS</span></div>
        <h3 class="outcome-title">DROP 2 OR 3 SPELLS TO FUSE</h3>
        <p class="outcome-vibe">Combine any Transition, FX, Title, Grade, Audio, Photo, Lighting, or 3D card. Effects stack LIVE in the preview and unlock Secret Mythic Rituals.</p>
      `;
      return;
    }

    // Always render LIVE stacked preview even with 1 card!
    previewEl.innerHTML = HexPreview.renderStage(activeSpells);

    if (activeSpells.length === 1) {
      currentFusionResult = null;
      if (triggerFX) HexSFX.slot();
      const s = activeSpells[0];
      metaEl.innerHTML = `
        <div class="outcome-badge-row"><span class="outcome-badge">1 OF 2 SLOTTED</span></div>
        <h3 class="outcome-title">${escapeHTML(s.name)} + ???</h3>
        <p class="outcome-vibe">Add 1 or 2 more cards to fuse a new outcome. Try pairing with: ${(s.synergies || []).map((id) => spellMap.get(id)?.name).filter(Boolean).join(", ")}.</p>
      `;
      return;
    }

    // 2 or 3 cards -> Run Hearthstone Fusion Engine!
    if (!window.HexFusion) return;
    const result = HexFusion.fuse(activeSpells, rituals);
    currentFusionResult = result;

    if (result.conflicts.length > 0) {
      matSection.classList.add("fusion-conflict");
      if (triggerFX) HexSFX.conflict();
    } else if (result.isSecretRitual) {
      matSection.classList.add("fusion-mythic");
      if (triggerFX) {
        HexSFX.fusionMythic();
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
      outcomeBox.classList.remove("flash-trigger");
      void outcomeBox.offsetWidth;
      outcomeBox.classList.add("flash-trigger");
    }

    const badgeHTML = result.isSecretRitual
      ? `<span class="outcome-badge mythic">✦ SECRET RITUAL // ${escapeHTML(result.code)}</span>`
      : `<span class="outcome-badge custom">FUSED OUTCOME // ${activeSpells.length} CARDS</span>`;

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
      <p class="outcome-vibe">${escapeHTML(result.vibe)}</p>
      ${warningsHTML}
      <ol class="outcome-steps">
        ${result.executionPlan.map((step) => `<li>${escapeHTML(step)}</li>`).join("")}
      </ol>
      <div class="outcome-actions">
        <button id="btn-cast-fusion" class="btn-rpg primary" type="button">+ ADD FUSION TO CAST</button>
        <button id="btn-save-fusion-deck" class="btn-rpg mythic" type="button">SAVE DECK</button>
      </div>
    `;

    $("btn-cast-fusion").addEventListener("click", () => {
      if (!window.HexCast || !currentFusionResult) return;
      HexSFX.cast();
      HexCast.addFusionToTray(currentFusionResult);
      renderCastTray();
      showToast(`Added ${currentFusionResult.name} to Cast Tray`);
    });

    $("btn-save-fusion-deck").addEventListener("click", () => {
      if (!window.HexCast || !currentFusionResult) return;
      HexSFX.slot();
      const deckName = currentFusionResult.name;
      HexCast.saveDeck(deckName, currentFusionResult.ingredients.map((s) => s.id), currentFusionResult.vibe);
      updateCompendiumHUD();
      showToast(`Saved "${deckName}" to Saved Decks`);
    });
  }

  /* === DUAL-LAYER SPELL PAGE DRAWER === */
  function openSpellDrawer(spellId) {
    const sp = spellMap.get(spellId);
    if (!sp) return;
    activeDrawerIntensity = "standard";

    const favs = window.HexCast ? HexCast.getFavorites() : new Set();
    const bans = window.HexCast ? HexCast.getBanned() : new Set();
    const isFav = favs.has(sp.id);
    const isBanned = bans.has(sp.id);

    const sheet = $("drawer-sheet");
    sheet.innerHTML = `
      <div class="drawer-header">
        <div>
          <div class="card-code-wrap" style="margin-bottom:5px;">
            <span class="realm-dot ${realmDotClass(sp.realm)}"></span>
            <span class="card-code">${escapeHTML(sp.code)}</span>
            <span class="card-school">${escapeHTML(sp.realm.toUpperCase())} / ${escapeHTML(sp.school)}</span>
            <span class="card-cost">${costGems(sp.cost)}</span>
          </div>
          <h2 class="outcome-title" style="font-size:1.25rem;">${escapeHTML(sp.name)}</h2>
          <div class="card-pro-term" style="font-size:0.78rem;margin-top:3px;">${escapeHTML(sp.proTerm)}</div>
        </div>
        <button class="drawer-close" id="btn-close-modal" type="button" aria-label="Close">&times;</button>
      </div>

      <div id="drawer-preview-box" class="drawer-preview">
        ${HexPreview.renderStage([sp], { intensity: activeDrawerIntensity })}
      </div>

      <div class="drawer-section">
        <div class="drawer-label">Plain-English Teach-Back</div>
        <p style="margin:0;color:var(--bone);font-size:0.9rem;">${escapeHTML(sp.teachBack)}</p>
      </div>

      <div class="drawer-section">
        <div class="drawer-label">Intensity Dial (Updates Preview + Cast Default)</div>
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
          <div class="drawer-label" style="color:#ff8aa8;">When To Skip (Your Hard Rules)</div>
          <p style="margin:0;font-size:0.82rem;color:var(--silver);">${escapeHTML(sp.whenToSkip)}</p>
        </div>
      </div>

      <div class="drawer-section">
        <div class="drawer-label">Exact Execution Recipe (What I Run When You Cast This)</div>
        <p style="margin:0;font-family:var(--font-mono);font-size:0.74rem;color:#d2c4f8;line-height:1.5;">${escapeHTML(sp.recipe)}</p>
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
        <button id="drw-fuse" class="btn-rpg" type="button">+ SLOT ON FUSION MAT</button>
        <button id="drw-cast" class="btn-rpg primary" type="button">+ ADD TO CAST TRAY</button>
        <button id="drw-fav" class="btn-rpg ${isFav ? "mythic" : ""}" type="button">${isFav ? "★ FAVORITED" : "☆ FAVORITE"}</button>
        <button id="drw-ban" class="btn-rpg danger" type="button">${isBanned ? "UNBAN SPELL" : "BAN SPELL"}</button>
      </div>
    `;

    openModal();

    $("btn-close-modal").addEventListener("click", closeModal);

    sheet.querySelectorAll(".intensity-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        HexSFX.click();
        activeDrawerIntensity = btn.dataset.int;
        sheet.querySelectorAll(".intensity-btn").forEach((b) => b.classList.toggle("active", b === btn));
        $("drawer-intensity-desc").textContent = sp.intensities[activeDrawerIntensity];
        $("drawer-preview-box").innerHTML = HexPreview.renderStage([sp], { intensity: activeDrawerIntensity });
      });
    });

    sheet.querySelectorAll("[data-fuse-pair]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const partnerId = btn.dataset.fusePair;
        fusionSlots = [sp.id, partnerId, null];
        closeModal();
        $("fusion-section").classList.remove("collapsed");
        $("btn-fusion-toggle").textContent = "HIDE";
        renderFusionMat(true);
        renderGrid();
        $("fusion-section").scrollIntoView({ behavior: "smooth", block: "start" });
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
        showToast(`Added ${sp.name} (${activeDrawerIntensity.toUpperCase()}) to Cast Tray`);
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
    $("tray-count").textContent = String(items.length);
    const chips = $("tray-chips");

    if (!items.length) {
      chips.innerHTML = `<span class="tray-empty-msg">Tap +CAST on cards or fuse a ritual to build your loadout</span>`;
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
    const items = HexCast.getTray();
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
            ? `<p style="margin:0;color:var(--slate);font-size:0.82rem;">Tray is empty. Tap +CAST on any spell card or fuse a combo first.</p>`
            : currentItems.map((it, idx) => `
                <div class="cast-item-card">
                  <div class="cast-item-row">
                    <strong style="font-family:var(--font-display);font-size:0.86rem;letter-spacing:0.06em;">
                      ${it.isFusion ? "✦ " : ""}${escapeHTML(it.name)}
                    </strong>
                    <div style="display:flex;gap:5px;align-items:center;">
                      <select data-int-idx="${idx}" style="background:#161324;border:1px solid var(--border-chrome);border-radius:3px;font-family:var(--font-mono);font-size:0.66rem;padding:3px 6px;">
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
            ${online ? "SEND TO WARROOM OS LIVE" : "TRY WARROOM OS (LAN)"}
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
          <div class="card-pro-term" style="margin-top:2px;">Tap any ritual to load its cards straight onto the Fusion Mat</div>
        </div>
        <button class="drawer-close" id="btn-close-modal" type="button" aria-label="Close">&times;</button>
      </div>
      <div style="display:grid;gap:8px;margin-top:14px;">
        ${rituals.map((r) => {
          const isFound = discovered.has(r.id);
          const ingNames = r.ingredients.map((id) => spellMap.get(id)?.name || id).join(" + ");
          return `
            <div class="cast-item-card" style="border-color:${isFound ? "rgba(235,185,84,0.55)" : "var(--border-subtle)"};">
              <div class="cast-item-row">
                <div>
                  <span class="outcome-badge ${isFound ? "mythic" : ""}">${escapeHTML(r.code)} ${isFound ? "✦ UNLOCKED" : "HINT"}</span>
                  <strong style="margin-left:6px;font-family:var(--font-display);font-size:0.9rem;">${escapeHTML(r.name)}</strong>
                </div>
                <button class="btn-rpg" data-load-ritual="${r.id}" type="button" style="min-height:30px;padding:0 9px;font-size:0.65rem;">FUSE NOW</button>
              </div>
              <div style="font-size:0.78rem;color:var(--silver);">${escapeHTML(r.vibe)}</div>
              <div style="font-family:var(--font-mono);font-size:0.68rem;color:#cbb0ff;">${escapeHTML(ingNames)}</div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    openModal();
    $("btn-close-modal").addEventListener("click", closeModal);
    sheet.querySelectorAll("[data-load-ritual]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rit = rituals.find((r) => r.id === btn.dataset.loadRitual);
        if (!rit) return;
        fusionSlots = [rit.ingredients[0] || null, rit.ingredients[1] || null, rit.ingredients[2] || null];
        closeModal();
        $("fusion-section").classList.remove("collapsed");
        $("btn-fusion-toggle").textContent = "HIDE";
        renderFusionMat(true);
        renderGrid();
      });
    });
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
          ? `<p style="color:var(--slate);font-size:0.84rem;">No saved decks yet. Fuse 2 or 3 cards on the Fusion Mat and hit SAVE DECK.</p>`
          : decks.map((d, idx) => `
              <div class="cast-item-card">
                <div class="cast-item-row">
                  <strong style="font-family:var(--font-display);font-size:0.9rem;">✦ ${escapeHTML(d.name)}</strong>
                  <div style="display:flex;gap:6px;">
                    <button class="btn-rpg primary" data-load-deck="${idx}" type="button" style="min-height:30px;padding:0 9px;font-size:0.65rem;">LOAD MAT</button>
                    <button class="slot-remove" data-del-deck="${idx}" type="button">&times;</button>
                  </div>
                </div>
                <div style="font-size:0.78rem;color:var(--silver);">${escapeHTML(d.note || "")}</div>
                <div style="font-family:var(--font-mono);font-size:0.68rem;color:#cbb0ff;">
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
        $("fusion-section").classList.remove("collapsed");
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
          <div class="card-pro-term" style="margin-top:2px;">Direct Wi-Fi link to your Mac WarRoom OS server (zero login)</div>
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
