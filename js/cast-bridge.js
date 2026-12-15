/* HEX DECK: Dual Cast Bridge, Saved Decks, Favorites, Bans & WarRoom OS LAN Sync */

window.HexCast = (() => {
  const STORE_KEY = "hexdeck_state_v1";
  const WR_URL_KEY = "hexdeck_warroom_url";
  let spellMap = new Map();
  let onChange = () => {};
  let warRoomOnline = false;

  let state = {
    tray: [],
    projectNote: "",
    favorites: [],
    banned: [],
    discoveredRituals: [],
    savedDecks: []
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = {
          tray: Array.isArray(parsed.tray) ? parsed.tray : [],
          projectNote: typeof parsed.projectNote === "string" ? parsed.projectNote : "",
          favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
          banned: Array.isArray(parsed.banned) ? parsed.banned : [],
          discoveredRituals: Array.isArray(parsed.discoveredRituals) ? parsed.discoveredRituals : [],
          savedDecks: Array.isArray(parsed.savedDecks) ? parsed.savedDecks : []
        };
      }
    } catch (_) {}
  }

  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function getWarRoomURL() {
    // When opened directly off WarRoom OS LAN (http://192.168.x.x:8970/hex-deck/), ALWAYS target same origin!
    if (window.location.pathname.startsWith("/hex-deck") || window.location.port === "8970" || window.location.port === "8971") {
      return window.location.origin;
    }
    try {
      const saved = localStorage.getItem(WR_URL_KEY);
      if (saved) return saved;
    } catch (_) {}
    return "http://127.0.0.1:8970";
  }

  function setWarRoomURL(url) {
    const clean = (url || "http://127.0.0.1:8970").replace(/\/+$/, "");
    try {
      localStorage.setItem(WR_URL_KEY, clean);
    } catch (_) {}
  }

  async function pingWarRoom() {
    const base = getWarRoomURL();
    if (!base) {
      warRoomOnline = false;
      return false;
    }
    // Avoid noisy mixed-content fetches when hosted over HTTPS to non-loopback LAN IPs
    const isHttps = window.location.protocol === "https:";
    const isLoopback = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(base);
    if (isHttps && !isLoopback && base.startsWith("http://")) {
      warRoomOnline = false;
      return false;
    }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1400);
      const res = await fetch(`${base}/api/health`, { mode: "cors", signal: ctrl.signal });
      clearTimeout(timer);
      warRoomOnline = res.ok;
      return warRoomOnline;
    } catch (_) {
      warRoomOnline = false;
      return false;
    }
  }

  function init(map, cb) {
    spellMap = map;
    onChange = cb || (() => {});
    loadState();
  }

  function toggleFavorite(id) {
    const idx = state.favorites.indexOf(id);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      persist();
      return false;
    }
    state.favorites.push(id);
    persist();
    return true;
  }

  function toggleBanned(id) {
    const idx = state.banned.indexOf(id);
    if (idx >= 0) {
      state.banned.splice(idx, 1);
      persist();
      return false;
    }
    state.banned.push(id);
    // Also remove from tray if banned
    state.tray = state.tray.filter((t) => t.id !== id);
    persist();
    return true;
  }

  function markRitualDiscovered(ritualId) {
    if (!ritualId) return false;
    if (state.discoveredRituals.includes(ritualId)) return false;
    state.discoveredRituals.push(ritualId);
    persist();
    return true;
  }

  function addSpellToTray(spell, intensity = "standard") {
    if (!spell) return;
    const existing = state.tray.find((t) => !t.isFusion && t.id === spell.id);
    if (existing) {
      existing.intensity = intensity;
    } else {
      state.tray.push({
        id: spell.id,
        code: spell.code,
        name: spell.name,
        proTerm: spell.proTerm,
        apps: spell.apps || [],
        recipe: spell.recipe,
        intensity,
        note: "",
        isFusion: false
      });
    }
    persist();
  }

  function toggleSpellInTray(spell) {
    if (!spell) return false;
    const idx = state.tray.findIndex((t) => !t.isFusion && t.id === spell.id);
    if (idx >= 0) {
      state.tray.splice(idx, 1);
      persist();
      return false;
    }
    addSpellToTray(spell, "standard");
    return true;
  }

  function addFusionToTray(fusionResult) {
    if (!fusionResult) return;
    const uid = `fusion:${fusionResult.ingredients.map((s) => s.id).join(">")}`;
    const existing = state.tray.find((t) => t.id === uid);
    const entry = {
      id: uid,
      code: fusionResult.code,
      name: fusionResult.name,
      proTerm: fusionResult.subtitle,
      apps: fusionResult.apps || [],
      recipe: fusionResult.executionPlan.join(" | "),
      ingredients: fusionResult.ingredients.map((s) => `${s.name} (${s.proTerm})`),
      signalChain: fusionResult.signalChain || fusionResult.ingredients.map((s) => s.name).join(" → "),
      intensity: "standard",
      note: "",
      isFusion: true,
      isSecretRitual: Boolean(fusionResult.isSecretRitual),
      isOrderedRitual: Boolean(fusionResult.isOrderedRitual)
    };
    if (existing) {
      Object.assign(existing, entry);
    } else {
      state.tray.push(entry);
    }
    persist();
  }

  function updateTrayItem(idx, patch) {
    if (!state.tray[idx]) return;
    Object.assign(state.tray[idx], patch);
    persist();
  }

  function removeFromTray(idx) {
    state.tray.splice(idx, 1);
    persist();
  }

  function clearTray() {
    state.tray = [];
    persist();
  }

  function saveDeck(name, spellIds, note = "") {
    const cleanName = (name || "CUSTOM DECK").trim();
    const existing = state.savedDecks.find((d) => d.name === cleanName);
    if (existing) {
      existing.spellIds = [...spellIds];
      existing.note = note;
      existing.savedAt = new Date().toISOString();
    } else {
      state.savedDecks.unshift({
        name: cleanName,
        spellIds: [...spellIds],
        note,
        savedAt: new Date().toISOString()
      });
    }
    persist();
  }

  function deleteDeck(idx) {
    state.savedDecks.splice(idx, 1);
    persist();
  }

  function formatCastBlock() {
    if (!state.tray.length) {
      return "[HEX DECK CAST]\n(Tray is empty. Slot spells or a fused ritual first.)";
    }
    const lines = ["[HEX DECK // SPELL CAST]"];
    if (state.projectNote.trim()) {
      lines.push(`Target: ${state.projectNote.trim()}`);
    }
    lines.push("");
    state.tray.forEach((it, idx) => {
      const tag = it.isFusion ? (it.isSecretRitual ? "MYTHIC RITUAL" : "FUSED COMBO") : "SPELL";
      lines.push(`${idx + 1}. [${tag} ${it.code}] ${it.name} (${it.intensity.toUpperCase()})`);
      lines.push(`   Pro Term: ${it.proTerm}`);
      if (it.ingredients && it.ingredients.length) {
        lines.push(`   Cards: ${it.ingredients.join(" + ")}`);
      }
      if (it.apps && it.apps.length) {
        lines.push(`   Apps: ${it.apps.join(", ")}`);
      }
      lines.push(`   Recipe: ${it.recipe}`);
      if (it.note && it.note.trim()) {
        lines.push(`   Gio Note: ${it.note.trim()}`);
      }
      lines.push("");
    });
    lines.push("Rules: Respect gio-lessons locks (no camera shake, faces unobstructed, skin fenced, Resolve final pass).");
    return lines.join("\n").trim();
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  async function copyCastBlock() {
    return copyText(formatCastBlock());
  }

  async function pushToWarRoom() {
    const base = getWarRoomURL();
    const castBlock = formatCastBlock();
    const payload = {
      board_name: "HEX DECK · LIVE CASTS",
      template: "work_desk",
      append: true,
      payload: {
        title: state.projectNote.trim() ? `CAST: ${state.projectNote.trim()}` : "HEX DECK SPELL CAST",
        short_label: "HEX CAST",
        grid_cols: 1,
        summary_chips: [
          { label: `${state.tray.length} SLOTTED`, tone: "info" },
          { label: "READY FOR ANTIGRAVITY", tone: "good" }
        ],
        cards: [
          {
            id: `HEX_${Date.now().toString().slice(-5)}`,
            title: state.projectNote.trim() || state.tray.map((t) => t.name).join(" + "),
            badge: "HEX DECK CAST",
            attention: "now",
            body: castBlock,
            copy_text: castBlock,
            actions: ["Run this cast in Antigravity", "Lock preview on WarRoom"]
          }
        ]
      }
    };

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2400);
      const res = await fetch(`${base}/api/boards/push`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        mode: "cors",
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (!res.ok) {
        warRoomOnline = false;
        return { ok: false, error: `HTTP ${res.status}` };
      }
      warRoomOnline = true;
      return { ok: true };
    } catch (err) {
      warRoomOnline = false;
      return { ok: false, error: err && err.name === "AbortError" ? "Timeout" : "Offline" };
    }
  }

  async function castFusionToResolve21(activeFusion, wrapCompound = false) {
    if (!activeFusion) return { ok: false, error: "No active fusion" };
    const base = getWarRoomURL();
    const pin = {
      id: activeFusion.ritualId || `hex_${Date.now().toString().slice(-6)}`,
      spell_id: activeFusion.ritualId || "",
      spell_ids: (activeFusion.ingredients || []).map((s) => s.id),
      spell_code: activeFusion.code || "HEX",
      spell_name: activeFusion.name || "HEX RITUAL",
      signal_chain: activeFusion.signalChain || (activeFusion.ingredients || []).map((s) => s.name).join(" → "),
      execution_plan: activeFusion.executionPlan || [],
    };
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4500);
      const res = await fetch(`${base}/api/studio/resolve/r21/cast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spell_pins: [pin], wrap_compound: Boolean(wrapCompound) }),
        mode: "cors",
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        return { ok: false, error: data.error || `HTTP ${res.status}` };
      }
      warRoomOnline = true;
      return { ok: true, data };
    } catch (err) {
      warRoomOnline = false;
      return { ok: false, error: err && err.name === "AbortError" ? "Timeout" : "WarRoom Offline" };
    }
  }

  async function syncPocketAltar(activeFusion, activeSlots) {
    const base = getWarRoomURL();
    const resolveSpellSummary = (id) => {
      const sp = spellMap.get(id);
      if (!sp) return null;
      return {
        id: sp.id,
        code: sp.code,
        name: sp.name,
        proTerm: sp.proTerm,
        realm: sp.realm,
        school: sp.school,
        apps: sp.apps || [],
        recipe: sp.recipe
      };
    };

    const pocketItems = [];
    if (activeFusion) {
      pocketItems.push({
        id: activeFusion.ritualId || `active-${Date.now()}`,
        code: activeFusion.code,
        name: activeFusion.name,
        kind: activeFusion.isSecretRitual ? "ritual" : "chain",
        ordered: Boolean(activeFusion.isOrderedRitual),
        signalChain: activeFusion.signalChain || activeFusion.ingredients.map((s) => s.name).join(" → "),
        vibe: activeFusion.vibe,
        apps: activeFusion.apps || [],
        executionPlan: activeFusion.executionPlan || [],
        spellIds: activeFusion.ingredients.map((s) => s.id)
      });
    }

    for (const d of state.savedDecks) {
      const names = (d.spellIds || []).map((id) => spellMap.get(id)?.name || id);
      pocketItems.push({
        id: `deck:${d.name}`,
        code: "DECK",
        name: d.name,
        kind: "deck",
        ordered: true,
        signalChain: names.join(" → "),
        vibe: d.note || "",
        apps: [...new Set((d.spellIds || []).flatMap((id) => spellMap.get(id)?.apps || []))],
        executionPlan: (d.spellIds || []).map((id, i) => {
          const sp = spellMap.get(id);
          return sp ? `Node ${i + 1}: ${sp.name} (${sp.proTerm}) -> ${sp.recipe}` : `Node ${i + 1}: ${id}`;
        }),
        spellIds: d.spellIds || []
      });
    }

    const favorites = state.favorites.map(resolveSpellSummary).filter(Boolean);
    const payload = {
      updatedAt: new Date().toISOString(),
      source: "hex-deck-v4",
      activeSlots: (activeSlots || []).map((id) => (id ? resolveSpellSummary(id) : null)),
      activeFusion: pocketItems[0] || null,
      rituals: pocketItems,
      favorites,
      tray: state.tray
    };

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2400);
      const res = await fetch(`${base}/api/hexdeck/altar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        mode: "cors",
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (!res.ok) {
        warRoomOnline = false;
        return { ok: false, error: `HTTP ${res.status}` };
      }
      warRoomOnline = true;
      return { ok: true, count: pocketItems.length + favorites.length };
    } catch (err) {
      warRoomOnline = false;
      return { ok: false, error: err && err.name === "AbortError" ? "Timeout" : "Offline" };
    }
  }

  async function fetchLiveFrames() {
    const base = getWarRoomURL();
    if (!base) return { ok: false, frames: [] };
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2400);
      const res = await fetch(`${base}/api/hexdeck/live-frames`, { mode: "cors", signal: ctrl.signal });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) return { ok: false, frames: [] };
      warRoomOnline = true;
      const frames = (data.frames || []).map((f) => ({
        ...f,
        url: f.thumb_url && f.thumb_url.startsWith("/") ? `${base}${f.thumb_url}` : (f.thumb_url || ""),
        fullUrl: f.full_url && f.full_url.startsWith("/") ? `${base}${f.full_url}` : (f.full_url || "")
      }));
      return { ok: true, slug: data.slug || "", boardName: data.board_name || "", frames };
    } catch (_) {
      return { ok: false, frames: [] };
    }
  }

  async function fetchCustomVibePacks() {
    const base = getWarRoomURL();
    if (!base) return [];
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2000);
      const res = await fetch(`${base}/api/hexdeck/vibe-packs`, { mode: "cors", signal: ctrl.signal });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && Array.isArray(data.packs)) {
        warRoomOnline = true;
        return data.packs;
      }
    } catch (_) {}
    return [];
  }

  async function saveCustomVibePack(pack) {
    const base = getWarRoomURL();
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2400);
      const res = await fetch(`${base}/api/hexdeck/vibe-packs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save", pack }),
        mode: "cors",
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        warRoomOnline = true;
        return { ok: true, packs: data.packs || [] };
      }
    } catch (_) {}
    return { ok: false };
  }

  async function deleteCustomVibePack(id) {
    const base = getWarRoomURL();
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2400);
      const res = await fetch(`${base}/api/hexdeck/vibe-packs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", id }),
        mode: "cors",
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) return { ok: true, packs: data.packs || [] };
    } catch (_) {}
    return { ok: false };
  }

  async function castToStoryboardSequence(spellsList, scope = "all") {
    const base = getWarRoomURL();
    const payload = {
      scope,
      spells: (spellsList || []).map((s) => ({
        id: s.id,
        name: s.name,
        plain: s.teachBack || s.plain || "",
        pro: s.proTerm || s.pro || "",
        realm: s.realm || ""
      }))
    };
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3200);
      const res = await fetch(`${base}/api/hexdeck/cast-sequence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        mode: "cors",
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) return { ok: false, error: data.error || `HTTP ${res.status}` };
      warRoomOnline = true;
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: err && err.name === "AbortError" ? "Timeout" : "WarRoom Offline" };
    }
  }

  async function executeLiveBatch(payload) {
    const base = getWarRoomURL();
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(`${base}/api/hexdeck/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        mode: "cors",
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) return { ok: false, error: data.error || `HTTP ${res.status}` };
      warRoomOnline = true;
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: err && err.name === "AbortError" ? "Timeout" : "WarRoom Offline" };
    }
  }

  async function exportStateToClipboard() {
    return copyText(JSON.stringify(state, null, 2));
  }

  function importStateJSON(raw) {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return false;
      state = {
        tray: Array.isArray(parsed.tray) ? parsed.tray : state.tray,
        projectNote: typeof parsed.projectNote === "string" ? parsed.projectNote : state.projectNote,
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : state.favorites,
        banned: Array.isArray(parsed.banned) ? parsed.banned : state.banned,
        discoveredRituals: Array.isArray(parsed.discoveredRituals) ? parsed.discoveredRituals : state.discoveredRituals,
        savedDecks: Array.isArray(parsed.savedDecks) ? parsed.savedDecks : state.savedDecks
      };
      persist();
      onChange();
      return true;
    } catch (_) {
      return false;
    }
  }

  return {
    init,
    getTray: () => state.tray,
    getProjectNote: () => state.projectNote,
    setProjectNote: (v) => { state.projectNote = String(v || ""); persist(); },
    getFavorites: () => new Set(state.favorites),
    getBanned: () => new Set(state.banned),
    getDiscoveredRituals: () => state.discoveredRituals,
    getSavedDecks: () => state.savedDecks,
    toggleFavorite,
    toggleBanned,
    markRitualDiscovered,
    addSpellToTray,
    toggleSpellInTray,
    addFusionToTray,
    updateTrayItem,
    removeFromTray,
    clearTray,
    saveDeck,
    deleteDeck,
    formatCastBlock,
    copyCastBlock,
    getWarRoomURL,
    setWarRoomURL,
    pingWarRoom,
    isWarRoomOnline: () => warRoomOnline,
    pushToWarRoom,
    syncPocketAltar,
    castFusionToResolve21,
    fetchLiveFrames,
    fetchCustomVibePacks,
    saveCustomVibePack,
    deleteCustomVibePack,
    castToStoryboardSequence,
    executeLiveBatch,
    exportStateToClipboard,
    importStateJSON
  };
})();
