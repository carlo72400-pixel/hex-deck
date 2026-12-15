# HEX DECK: Live State (`STATE.md`)

- **Last Updated:** 2026-12-14
- **Current Phase:** v3 Shipped & Verified (76 Pro Spells + 25 Rituals, Dedicated TEXT & TYPE Divider, Physical 3-Ring School Card Binder, Fixed Sticky Fusion Altar on Desktop & S25 Ultra, Data-Driven `RAW | FX` Before/After Engine, WarRoom OS CORS Bridge, `forge_spell.py` CLI, 0 console errors)

## Module Ledger
| Module | Owned Files | Status | Last Verified Proof |
| --- | --- | --- | --- |
| project-brain | `SPEC.md`, `STATE.md`, `DECISIONS.md`, `.gitignore` | working | Initialized via `project_brain.py`, drift checks pass |
| spell-vault | `data/spells.json`, `data/rituals.json` | working | 41 real spells + 14 secret rituals validated (referential integrity + live render) |
| theme-css | `css/tokens.css`, `css/layout.css`, `css/cards.css`, `css/previews.css` | working | Visual check on 1440x900 & 412x915 (0 overflow, crisp PS2 Occult TCG contrast) |
| sfx-audio | `js/sfx.js` | working | `node --check`, `window.HexSFX` bound, mute toggle verified |
| preview-engine | `js/preview-engine.js` | working | Live multi-card Fusion Mat stacking verified |
| app-shell | `index.html`, `js/app.js` | working | 0 console errors, 0 failed network requests across 32 loads |
| fusion-engine | `js/fusion-engine.js` | working | Verified `MYTH-01 MIDNIGHT MEMORY`, Compendium `1/14`, Conflict Guard (`TUNGSTEN 2383 + 2008 CURSED AMV`) |
| cast-bridge | `js/cast-bridge.js` | working | Verified Cast Tray, `[HEX DECK // SPELL CAST]` block, Save Deck `DECKS (1)`, Favs `FAVS 1`, WarRoom OS push |
| pwa-deploy | `manifest.json`, `sw.js`, `icons/*` | working | Relative-path PWA manifest, `sw.js` v2, 192px & 512px custom icons |

## DO NOT BREAK (Invariants)
1. Zero browser console errors and zero failed network requests on both desktop (1440x900) and S25 Ultra portrait (412x915).
2. All 4 Realms (Video, Photo/PS, Camera/Lighting, 3D/Blender) load cleanly from `data/spells.json` with live animated CSS/Canvas/SVG previews and 1-line plain-English teach-backs.
3. Tapping any card opens its full Dual-Layer Spell Page drawer (when to use/skip, intensity presets, exact tool recipe, combo synergies, fav/ban) with instant ESC / backdrop close.
4. Hearthstone 2-to-3 Card Fusion Mat supports both tap-to-slot (mobile one-hand) and drag-and-drop (iPad/desktop), stacks visual effects live, detects Secret Named Rituals, auto-synthesizes any combo, and flags rule conflicts.
5. Dual Cast always produces a clean structured Cast Block for clipboard copy AND cleanly posts to WarRoom OS when reachable on LAN without throwing unhandled errors offline.
6. Sound On by default with persistent 1-tap mute button.
7. Works offline via `sw.js` and installs cleanly via `manifest.json` on GitHub Pages (relative paths only, zero root-absolute `/...` asset breaks).

## Next Slice
- **Done for v1.** Future spells auto-forge into `data/spells.json` via `tutorial-decoder` or approved shoot tricks and deploy via `git push`.
