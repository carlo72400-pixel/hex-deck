#!/usr/bin/env python3
"""forge_spell.py: 1-command HEX DECK Spell Auto-Forger for tutorial-decoder and approved shoot tricks.

Adds a new data-driven spell to data/spells.json (ZERO new Higgsfield images needed — uses
HEX DECK's composable previewSpec engine on the clean cinema test plate), validates JSON
integrity, bumps sw.js cache version, and optionally commits + pushes live to GitHub Pages.

Example:
  /usr/bin/python3 ~/Developer/hex-deck/scripts/forge_spell.py \
    --id vid-rgb-flicker --code VFX-09 --name "RGB FLICKER" \
    --pro-term "2-Frame RGB Channel Pulse" \
    --teach-back "Briefly shifts red and blue channels apart on snare hits for analog tape energy." \
    --realm video --school "VFX & Textures" --intent vibe --rarity rare --cost 1 \
    --apps "Resolve,Fusion" --recipe "VP_RGBSplit.dctl keyed 0->25%->0 on snare" \
    --visual-demo "Left: crisp RGB alignment | Right: subtle chromatic edge kick on hit" \
    --overlay prism --push
"""
import argparse
import json
import os
import re
import subprocess
import sys

REPO = "/Users/vmp/Developer/hex-deck"
SPELLS_PATH = os.path.join(REPO, "data", "spells.json")
SW_PATH = os.path.join(REPO, "sw.js")


def bump_sw():
    with open(SW_PATH, "r", encoding="utf-8") as f:
        txt = f.read()
    m = re.search(r'hex-deck-v(\d+)', txt)
    if m:
        nv = int(m.group(1)) + 1
        txt = txt.replace(f"hex-deck-v{m.group(1)}", f"hex-deck-v{nv}", 1)
        with open(SW_PATH, "w", encoding="utf-8") as f:
            f.write(txt)
        return f"hex-deck-v{nv}"
    return None


def main():
    ap = argparse.ArgumentParser(description="Forge a new data-driven HEX DECK spell card.")
    ap.add_argument("--id", required=True)
    ap.add_argument("--code", required=True)
    ap.add_argument("--name", required=True)
    ap.add_argument("--pro-term", required=True)
    ap.add_argument("--teach-back", required=True)
    ap.add_argument("--realm", required=True, choices=["video", "text", "photo", "camera", "3d"])
    ap.add_argument("--school", required=True)
    ap.add_argument("--intent", default="vibe", choices=["fix", "cut", "vfx", "vibe", "grade"])
    ap.add_argument("--rarity", default="rare", choices=["common", "rare", "mythic"])
    ap.add_argument("--cost", type=int, default=1, choices=[1, 2, 3])
    ap.add_argument("--apps", default="Resolve")
    ap.add_argument("--stage-order", type=int, default=4)
    ap.add_argument("--recipe", required=True)
    ap.add_argument("--when-to-use", default="Drop onto hero beats where the look fits the night's world.")
    ap.add_argument("--when-to-skip", default="Respect Gio hard rules: no camera shake, no covering faces, skin fenced.")
    ap.add_argument("--visual-demo", default="Left: clean RAW plate | Right: spell active")
    ap.add_argument("--mode", default="wipe", choices=["wipe", "motion"])
    ap.add_argument("--before-filter", default="")
    ap.add_argument("--after-filter", default="")
    ap.add_argument("--overlay", default="")
    ap.add_argument("--tint", default="")
    ap.add_argument("--label", default="")
    ap.add_argument("--use-subject", action="store_true")
    ap.add_argument("--push", action="store_true", help="Commit and push straight to GitHub Pages")
    args = ap.parse_args()

    spells = json.load(open(SPELLS_PATH, "r", encoding="utf-8"))
    if any(s["id"] == args.id for s in spells):
        print(f"ERROR: spell id '{args.id}' already exists.", file=sys.stderr)
        sys.exit(1)

    preview_spec = {"mode": args.mode}
    if args.before_filter:
        preview_spec["beforeFilter"] = args.before_filter
    if args.after_filter:
        preview_spec["afterFilter"] = args.after_filter
    if args.overlay:
        preview_spec["overlay"] = args.overlay
    if args.tint:
        preview_spec["tint"] = args.tint
    if args.label:
        preview_spec["label"] = args.label
    if args.use_subject:
        preview_spec["useSubjectCutout"] = True

    entry = {
        "id": args.id,
        "code": args.code.upper(),
        "name": args.name.upper(),
        "proTerm": args.pro_term,
        "teachBack": args.teach_back,
        "realm": args.realm,
        "school": args.school,
        "intent": args.intent,
        "rarity": args.rarity,
        "cost": args.cost,
        "apps": [a.strip() for a in args.apps.split(",") if a.strip()],
        "stageOrder": args.stage_order,
        "conflictGroup": None,
        "faceRisk": False,
        "previewType": args.overlay or args.id,
        "stackLayer": f"fx-{args.id}",
        "visualDemo": args.visual_demo,
        "previewSpec": preview_spec,
        "whenToUse": args.when_to_use,
        "whenToSkip": args.when_to_skip,
        "intensities": {
            "subtle": "25% restrained blend",
            "standard": args.recipe,
            "harder": f"Maxed {args.name} pass with face protection"
        },
        "recipe": args.recipe,
        "synergies": []
    }

    spells.append(entry)
    with open(SPELLS_PATH, "w", encoding="utf-8") as f:
        json.dump(spells, f, indent=2)
    sw_ver = bump_sw()
    print(f"FORGED: {entry['code']} {entry['name']} ({len(spells)} total spells, sw={sw_ver})")

    if args.push:
        subprocess.check_call(["git", "-C", REPO, "add", "data/spells.json", "sw.js"])
        subprocess.check_call(["git", "-C", REPO, "commit", "-m", f"feat(spell): forge {entry['code']} {entry['name']}"])
        subprocess.check_call(["git", "-C", REPO, "push", "origin", "main"])
        print("PUSHED live to GitHub Pages (~30s to appear on phone/iPad).")


if __name__ == "__main__":
    main()
