#!/usr/bin/env python3
"""Validate HEX DECK spells.json, rituals.json, and preview-engine.js integrity."""
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPELLS_PATH = ROOT / "data" / "spells.json"
RITUALS_PATH = ROOT / "data" / "rituals.json"
PREVIEW_JS = ROOT / "js" / "preview-engine.js"

REQUIRED_SPELL_KEYS = {
    "id", "code", "name", "proTerm", "teachBack", "realm", "school",
    "rarity", "cost", "apps", "stageOrder", "conflictGroup", "faceRisk",
    "previewType", "stackLayer", "whenToUse", "whenToSkip", "intensities",
    "recipe", "synergies", "intent", "visualDemo", "previewSpec"
}
VALID_REALMS = {"video", "style", "text", "photo", "camera", "3d", "words", "music"}
VALID_RARITIES = {"common", "rare", "mythic"}
VALID_INTENTS = {"fix", "cut", "vfx", "vibe", "grade"}
FORBIDDEN_RE = re.compile(
    r"(generative fill|adobe firefly|adobe ai|face.?match|symbiote|impact frame|\b2slimey\b|\bsuno\b|\budio\b|ai music|generate music)",
    re.IGNORECASE,
)


def main():
    errors = []
    warnings = []

    spells_raw = SPELLS_PATH.read_text(encoding="utf-8")
    rituals_raw = RITUALS_PATH.read_text(encoding="utf-8")
    preview_src = PREVIEW_JS.read_text(encoding="utf-8")

    # Extract supported overlay cases from preview-engine.js
    supported_overlays = set(re.findall(r'case\s+"([^"]+)":', preview_src))
    supported_overlays.add("defringe")
    supported_overlays.add("whip")
    supported_overlays.add("zoom-punch")
    supported_overlays.add("luma-burn")
    supported_overlays.add("parallax")
    supported_overlays.add("dabo-freeze")

    if "\u2014" in spells_raw or "\u2013" in spells_raw:
        errors.append("Found em/en dash in data/spells.json")
    if "\u2014" in rituals_raw or "\u2013" in rituals_raw:
        errors.append("Found em/en dash in data/rituals.json")

    spells = json.loads(spells_raw)
    rituals = json.loads(rituals_raw)

    ids = set()
    codes = set()
    for idx, sp in enumerate(spells):
        missing = REQUIRED_SPELL_KEYS - set(sp.keys())
        if missing:
            errors.append(f"Spell #{idx} ({sp.get('id')}) missing keys: {sorted(missing)}")
        sid = sp.get("id")
        code = sp.get("code")
        if sid in ids:
            errors.append(f"Duplicate spell id: {sid}")
        ids.add(sid)
        if code in codes:
            errors.append(f"Duplicate spell code: {code}")
        codes.add(code)

        if sp.get("realm") not in VALID_REALMS:
            errors.append(f"{sid}: invalid realm {sp.get('realm')}")
        if sp.get("rarity") not in VALID_RARITIES:
            errors.append(f"{sid}: invalid rarity {sp.get('rarity')}")
        if sp.get("intent") not in VALID_INTENTS:
            errors.append(f"{sid}: invalid intent {sp.get('intent')}")
        ints = sp.get("intensities") or {}
        if not all(k in ints and ints[k] for k in ("subtle", "standard", "harder")):
            errors.append(f"{sid}: intensities must have subtle/standard/harder")

        spec = sp.get("previewSpec") or {}
        if spec.get("mode") not in ("wipe", "motion"):
            errors.append(f"{sid}: previewSpec.mode must be wipe or motion")
        ov = spec.get("overlay")
        if ov and ov not in supported_overlays:
            errors.append(f"{sid}: unsupported previewSpec.overlay '{ov}'")

        recipe_blob = f"{sp.get('name','')} {sp.get('recipe','')} {sp.get('teachBack','')} {sp.get('whenToUse','')}"
        for m in FORBIDDEN_RE.finditer(recipe_blob):
            # Allow explicit negation like "zero Generative Fill", "zero 2slimey", "zero AI music"
            ctx = recipe_blob[max(0, m.start() - 28):m.end() + 20].lower()
            if not any(neg in ctx for neg in ("no ", "zero ", "never ", "without ", "free", "not ")):
                errors.append(f"{sid}: forbidden phrase '{m.group(0)}' in '{ctx}'")

    # Check synergies
    for sp in spells:
        for syn in sp.get("synergies") or []:
            if syn not in ids:
                warnings.append(f"{sp['id']}: synergy '{syn}' not found in spells")

    # Check rituals
    r_ids = set()
    r_codes = set()
    for idx, rit in enumerate(rituals):
        rid = rit.get("id")
        rcode = rit.get("code")
        if rid in r_ids:
            errors.append(f"Duplicate ritual id: {rid}")
        r_ids.add(rid)
        if rcode in r_codes:
            errors.append(f"Duplicate ritual code: {rcode}")
        r_codes.add(rcode)
        for ing in rit.get("ingredients") or []:
            if ing not in ids:
                errors.append(f"Ritual {rid}: ingredient '{ing}' not found in spells.json")
        if len(rit.get("ingredients") or []) < 2:
            errors.append(f"Ritual {rid}: needs at least 2 ingredients")

    counts = Counter(s["realm"] for s in spells)
    for r in sorted(VALID_REALMS):
        if counts.get(r, 0) != 50:
            errors.append(f"Realm '{r}' has {counts.get(r, 0)} spells (expected exact 50)")
    if len(spells) != 400:
        errors.append(f"Total spells is {len(spells)} (expected exact 400)")
    if len(rituals) < 115:
        errors.append(f"Total rituals is {len(rituals)} (expected 115+)")
    print(f"Spells total: {len(spells)} | By realm: {dict(counts)}")
    print(f"Rituals total: {len(rituals)} (ordered: {sum(1 for r in rituals if r.get('ordered'))})")
    if warnings:
        print(f"Warnings ({len(warnings)}): {warnings[:8]}")
    if errors:
        print(f"ERRORS ({len(errors)}):")
        for e in errors[:30]:
            print("  -", e)
        sys.exit(1)
    print("VALIDATION PASSED: 0 errors!")


if __name__ == "__main__":
    main()
