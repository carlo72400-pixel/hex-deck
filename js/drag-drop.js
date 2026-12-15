/* HEX DECK v4: Universal Touch / Apple Pencil / Mouse Pointer Drag-and-Drop Engine
 * Works seamlessly on iPadOS Safari, Android S25 Ultra Chrome, and macOS Desktop!
 * - Grab any card directly out of its binder pocket sleeve -> drop onto Pedestal 1, 2, 3, Mobile Mini-Altar, or Ruby CAST Orb.
 * - Grab any filled Pedestal -> drop onto another Pedestal to SWAP / REORDER the Signal Chain live!
 */

window.HexDrag = (() => {
  let state = null;
  let ghostEl = null;
  let handlers = {};

  function init(opts) {
    handlers = opts || {};
    document.addEventListener("pointermove", onMove, { passive: false });
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", cleanup);
  }

  function startCandidate(e, payload) {
    // Only primary mouse button or touch/pen
    if (e.pointerType === "mouse" && e.button !== 0) return;
    // Don't hijack clicks on buttons or inputs inside the card
    if (e.target.closest("button, input, select, a")) return;

    state = {
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      payload,
      sourceEl: e.currentTarget,
      dragging: false,
      holdTimer: null
    };

    // On touch/pen, require either a 140ms hold OR deliberate drag so normal vertical binder scrolling stays buttery smooth!
    if (e.pointerType === "touch") {
      state.holdTimer = setTimeout(() => {
        if (state && !state.dragging) {
          beginDrag(state.startX, state.startY);
        }
      }, 190);
    }
  }

  function beginDrag(x, y) {
    if (!state || state.dragging) return;
    state.dragging = true;
    document.body.classList.add("hex-dragging");
    if (window.HexSFX) HexSFX.click();

    ghostEl = document.createElement("div");
    ghostEl.className = "hex-drag-ghost";
    ghostEl.innerHTML = `
      <div class="ghost-code">${state.payload.code || "CARD"}</div>
      <div class="ghost-name">${state.payload.name || "SPELL"}</div>
      <div class="ghost-hint">${state.payload.fromSlot != null ? "DROP ON PEDESTAL TO REORDER" : "DROP ON PEDESTAL OR CAST ORB"}</div>
    `;
    document.body.appendChild(ghostEl);
    positionGhost(x, y);
  }

  function positionGhost(x, y) {
    if (!ghostEl) return;
    ghostEl.style.transform = `translate3d(${(x - 84).toFixed(1)}px, ${(y - 52).toFixed(1)}px, 0) rotate(-3deg) scale(1.04)`;
  }

  function clearDropHighlights() {
    document.querySelectorAll(".drop-hover").forEach((el) => el.classList.remove("drop-hover"));
  }

  function findDropTarget(x, y) {
    if (ghostEl) ghostEl.style.display = "none";
    const el = document.elementFromPoint(x, y);
    if (ghostEl) ghostEl.style.display = "";
    if (!el) return null;
    const slot = el.closest(".fusion-slot");
    if (slot) return { type: "slot", index: Number(slot.dataset.slot), el: slot };
    const miniSlot = el.closest(".mini-slot-pill[data-slot]");
    if (miniSlot) return { type: "slot", index: Number(miniSlot.dataset.slot), el: miniSlot };
    const orb = el.closest("#btn-open-cast, .cast-tray");
    if (orb) return { type: "cast", el: document.getElementById("btn-open-cast") || orb };
    return null;
  }

  function onMove(e) {
    if (!state || e.pointerId !== state.pointerId) return;
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    const dist = Math.hypot(dx, dy);

    if (!state.dragging) {
      // On touch, if user scrolls vertically quickly before hold timer fires, cancel drag so scroll is 100% native!
      if (state.pointerType === "touch" && dist > 10) {
        clearTimeout(state.holdTimer);
        state = null;
        return;
      }
      // On mouse or Apple Pencil (pen), start dragging right away once moved > 9px!
      if (state.pointerType !== "touch" && dist > 9) {
        beginDrag(e.clientX, e.clientY);
      }
      return;
    }

    e.preventDefault();
    positionGhost(e.clientX, e.clientY);
    clearDropHighlights();
    const target = findDropTarget(e.clientX, e.clientY);
    if (target && target.el) target.el.classList.add("drop-hover");
  }

  function onUp(e) {
    if (!state || e.pointerId !== state.pointerId) return;
    clearTimeout(state.holdTimer);

    if (state.dragging) {
      e.preventDefault();
      // Suppress trailing synthetic click after a real drag drop
      window.__hexJustDraggedAt = Date.now();
      const target = findDropTarget(e.clientX, e.clientY);
      clearDropHighlights();
      if (target) {
        if (target.type === "slot" && handlers.onDropSlot) {
          handlers.onDropSlot(state.payload, target.index);
        } else if (target.type === "cast" && handlers.onDropCast) {
          handlers.onDropCast(state.payload);
        }
      }
    }
    cleanup();
  }

  function cleanup() {
    if (state && state.holdTimer) clearTimeout(state.holdTimer);
    state = null;
    document.body.classList.remove("hex-dragging");
    clearDropHighlights();
    if (ghostEl) {
      ghostEl.remove();
      ghostEl = null;
    }
  }

  return { init, startCandidate };
})();
