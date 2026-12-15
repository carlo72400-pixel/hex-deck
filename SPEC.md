# HEX DECK: Project Spec (`SPEC.md`)

- **Kind:** app (Standalone Git-backed PWA + WarRoom OS companion: PS2 Occult TCG / Dark RPG Creative Spellbook & Hearthstone-style Card Fusion Engine)
- **Repo:** `/Users/vmp/Developer/hex-deck/` (GitHub Pages PWA, zero build-step static HTML/CSS/JS + JSON vault)
- **Created:** 2026-12-14
- **Core Loop:** Browse 8 Binder Realms (Video & VFX, Edit Styles, Text & Type, Photo & PS, Camera, 3D, Scripts & Captions, Music & Sound: 50 spells each, 400 total) on cohesive xxxHOLiC anime plates with manual draggable 50% RAW | FX wipes (visual filters, `words-diff` text rewrites, and `music-wave` EQ/BPM cues) -> Slice any 50-card tab with live school sub-filter pills, job intent filters, and instant debounced search -> Tap direct `1 | 2 | 3` slot buttons to slam 2 to 3 cards onto the sticky Hearthstone Fusion Altar (order-sensitive Node 1 BASE -> Node 2 MUTATE -> Node 3 FINISH with `SWAP` support) to unlock 120 Secret Fusion Rituals or Custom Chains -> Hit **CAST** to fire straight to WarRoom OS / Resolve 21.2.2 on Wi-Fi OR copy a structured Cast Block anywhere.

## 1. Visual & Aesthetic Lock
- **Skin:** **PS2 Occult TCG / Dark RPG Compendium** (distinct from WarRoom OS and ALTAR).
  - Pitch-black matte ink (`#07060A`), charcoal card stock (`#100E16`), bone-white typography (`#EDE8DF`), spectral silver chrome bevels (`#B9C2D1`), blood-violet arcane accents (`#7C2AE8` / `#C42B5E`), ember-gold mythic foil (`#E8B954`).
  - Crisp theatrical serif (`Cinzel` / `Didot` / `Baskerville` stack) for Spell & Ritual names + clean grotesk (`Inter` / system sans) + tabular monospace (`JetBrains Mono` / `SF Mono`) for pro terms, dials, and RPG stats.
  - Pointer/tilt holographic foil sheen on cards, beveled Y2K RPG dialog frames, crisp RPG `FUSION COMPLETE` flash on the Fusion Mat.
- **Sound On by Default:** Synthesized Web Audio PS2 RPG cursor clicks, card-slot snaps, conflict buzz, and fusion synth chord with a persistent 1-tap `MUTE` toggle.
- **Mobile-First S25 Ultra + iPad + Mac:**
  - Portrait ~412px one-hand ergonomic layout (tap-to-slot onto Fusion Mat, sticky bottom Cast Tray, large touch targets >= 44px).
  - Wide multi-column Compendium + live side-by-side Fusion Mat on iPad & Desktop, supporting both tap-to-slot and drag-and-drop.
- **Zero Heavy Media in Git:** 100% lightweight interactive CSS/Canvas/SVG previews so the app loads instantaneously over cellular and works offline as an installed PWA.

## 2. Module Map (Disjoint Ownership)
| Module | Owned Files / Paths | Responsibility |
| --- | --- | --- |
| project-brain | `SPEC.md`, `STATE.md`, `DECISIONS.md`, `.gitignore` | Architecture contract, live module ledger, invariants |
| spell-vault | `data/spells.json`, `data/rituals.json` | 8-Realm 400-Spell JSON catalog + 120 Secret Named Rituals + Gio hard-rule conflict guards |
| theme-css | `css/tokens.css`, `css/layout.css`, `css/cards.css`, `css/previews.css` | PS2 Occult TCG visual tokens, responsive grid, foil cards, live CSS preview layers |
| sfx-audio | `js/sfx.js` | Web Audio PS2 RPG click/hover/slot/fusion synthesizer + mute persistence |
| preview-engine | `js/preview-engine.js` | Interactive Canvas/SVG/CSS preview renderer + live multi-card Fusion Mat effect stacker |
| fusion-engine | `js/fusion-engine.js` | 2-to-3 card fusion logic: Secret Ritual matcher, Any-Combo Auto-Synthesizer, pipeline ordering, Conflict Guard |
| cast-bridge | `js/cast-bridge.js` | Loadout tray state, Dual Cast (WarRoom OS HTTP LAN push + Cast Block clipboard copy), Saved Decks/Favs/Bans, local + WarRoom sync |
| app-shell | `index.html`, `js/app.js` | DOM shell, realm/school filters, search, card grid, Spell Page drawer, Fusion Mat UI, Compendium progress |
| pwa-deploy | `manifest.json`, `sw.js`, `icons/*` | Offline PWA caching, S25 Ultra/iPad home-screen installability, custom HEX DECK app icon |

## 3. Explicit Out of Scope (Do Not Break / Do Not Re-Introduce)
- Zero MP4/MOV/large binary video files checked into Git.
- Zero external paid APIs, zero login walls, zero cloud database dependencies for v1.
- Never violate Gio's creative locks inside spell recipes (no camera shake, no covering faces, no symbiote goo/impact frames, metal looks like metal, no Adobe AI features, no AI art on 0TP).
- Never touch `~/Downloads` or Full Sail folders.
