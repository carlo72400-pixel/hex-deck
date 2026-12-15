# HEX DECK: Live State (`STATE.md`)

- **Last Updated:** 2026-12-14
- **Current Phase:** Slice 1 (PS2 Occult TCG shell, 4-Realm spell vault, live previews, Web Audio SFX)

## Module Ledger
| Module | Owned Files | Status | Last Verified Proof |
| --- | --- | --- | --- |
| project-brain | `SPEC.md`, `STATE.md`, `DECISIONS.md`, `.gitignore` | working | Initialized via `project_brain.py init` |
| spell-vault | `data/spells.json`, `data/rituals.json` | wip | pending Slice 1 |
| theme-css | `css/tokens.css`, `css/layout.css`, `css/cards.css`, `css/previews.css` | wip | pending Slice 1 |
| sfx-audio | `js/sfx.js` | wip | pending Slice 1 |
| preview-engine | `js/preview-engine.js` | wip | pending Slice 1 |
| app-shell | `index.html`, `js/app.js` | wip | pending Slice 1 |
| fusion-engine | `js/fusion-engine.js` | pending | pending Slice 2 |
| cast-bridge | `js/cast-bridge.js` | pending | pending Slice 3 |
| pwa-deploy | `manifest.json`, `sw.js`, `icons/*` | pending | pending Slice 3 |

## DO NOT BREAK (Invariants)
1. Zero browser console errors and zero failed network requests on both desktop (1440x900) and S25 Ultra portrait (412x915).
2. All 4 Realms (Video, Photo/PS, Camera/Lighting, 3D/Blender) load cleanly from `data/spells.json` with live animated CSS/Canvas/SVG previews and 1-line plain-English teach-backs.
3. Tapping any card opens its full Dual-Layer Spell Page drawer (when to use/skip, intensity presets, exact tool recipe, combo synergies, fav/ban) with instant ESC / backdrop close.
4. Hearthstone 2-to-3 Card Fusion Mat supports both tap-to-slot (mobile one-hand) and drag-and-drop (iPad/desktop), stacks visual effects live, detects Secret Named Rituals, auto-synthesizes any combo, and flags rule conflicts.
5. Dual Cast always produces a clean structured Cast Block for clipboard copy AND cleanly posts to WarRoom OS when reachable on LAN without throwing unhandled errors offline.
6. Sound On by default with persistent 1-tap mute button.
7. Works offline via `sw.js` and installs cleanly via `manifest.json` on GitHub Pages (relative paths only, zero root-absolute `/...` asset breaks).

## Next Slice
- **Slice 1:** Build `data/spells.json`, `data/rituals.json`, `css/*`, `js/sfx.js`, `js/preview-engine.js`, `index.html`, and base `js/app.js`.
