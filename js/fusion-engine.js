/* HEX DECK v4: Order-Sensitive Signal-Chain Fusion Engine (I -> II -> III)
 * - Checks ORDERED rituals FIRST so card sequence changes the outcome (e.g. B&W -> Halation != Halation -> B&W!)
 * - Checks unordered secret rituals next, plus 2-card rituals augmented with a 3rd card
 * - Preserves exact Pedestal order (1 · BASE -> 2 · MUTATE -> 3 · FINISH) in dynamic synthesis
 * - Detects when swapping Pedestals I <-> II unlocks a different Secret Ritual!
 */

window.HexFusion = (() => {
  const PEDESTAL_ROLES = [
    "Node 1 · BASE",
    "Node 2 · MUTATE",
    "Node 3 · FINISH"
  ];

  const STAGE_LABELS = {
    1: "Shoot / Capture",
    2: "Picture Cut & Pacing",
    3: "3D / Masking / Comp",
    4: "FX / Overlays / Titles",
    5: "Audio & Stems",
    6: "Resolve Final Grade"
  };

  const CONFLICT_MESSAGES = {
    "primary-grade": "Two primary color grades slotted together. Pick ONE master look per sequence so LUTs don't fight or crush skin tones.",
    "full-medium-texture": "Two heavy full-frame physical media stacked together. Pick one dominant medium (CRT vs Shrink-Wrap vs 3D Tunnel) so it stays readable.",
    "lighting-key": "Two competing primary key lighting setups selected. Choose one dominant key light motivation for the shot.",
    "transition-seam": "Multiple transition wipes slotted for the same seam. Alternate them across separate cuts instead of stacking on one cut.",
    "title-style": "Two competing typography styles slotted together. Lock one typography hand per video so titles feel intentional.",
    "3d-shader": "Two primary 3D shaders slotted (Ohkubo Cel vs Pen & Ink). Pick one master shader pass for the hero rig."
  };

  function exactOrderedMatch(idsA, idsB) {
    if (idsA.length !== idsB.length) return false;
    return idsA.every((id, i) => id === idsB[i]);
  }

  function exactSetMatch(idsA, idsB) {
    if (idsA.length !== idsB.length) return false;
    const setB = new Set(idsB);
    return idsA.every((id) => setB.has(id));
  }

  function findSecretRitual(orderedSpells, rituals) {
    const activeIds = orderedSpells.map((s) => s.id);

    // 1. Exact ORDER-SENSITIVE ritual match FIRST (Node 1 -> Node 2 -> Node 3 matters!)
    for (const r of rituals) {
      if (r.ordered && exactOrderedMatch(activeIds, r.ingredients)) {
        return r;
      }
    }

    // 2. Exact unordered secret ritual match (only non-ordered rituals)
    for (const r of rituals) {
      if (!r.ordered && exactSetMatch(activeIds, r.ingredients)) {
        return r;
      }
    }

    // 3. Embedded 2-card ritual inside a 3-card stack (ordered first, then unordered)
    if (activeIds.length === 3) {
      for (const r of rituals) {
        if (r.ordered && r.ingredients.length === 2) {
          const i0 = activeIds.indexOf(r.ingredients[0]);
          const i1 = activeIds.indexOf(r.ingredients[1]);
          if (i0 !== -1 && i1 !== -1 && i0 < i1) {
            const extra = orderedSpells.find((s) => !r.ingredients.includes(s.id));
            return {
              ...r,
              name: `${r.name} + ${extra.name}`,
              vibe: `${r.vibe} Chained with ${extra.proTerm}.`,
              executionPlan: [
                ...r.executionPlan,
                `Bonus Node (${STAGE_LABELS[extra.stageOrder] || "Pass"}): ${extra.recipe}`
              ],
              _augmented: true
            };
          }
        }
      }
      const activeSet = new Set(activeIds);
      for (const r of rituals) {
        if (!r.ordered && r.ingredients.length === 2 && r.ingredients.every((id) => activeSet.has(id))) {
          const extra = orderedSpells.find((s) => !r.ingredients.includes(s.id));
          return {
            ...r,
            name: `${r.name} + ${extra.name}`,
            vibe: `${r.vibe} Augmented with ${extra.proTerm}.`,
            executionPlan: [
              ...r.executionPlan,
              `Bonus Layer (${STAGE_LABELS[extra.stageOrder] || "Pass"}): ${extra.recipe}`
            ],
            _augmented: true
          };
        }
      }
    }
    return null;
  }

  function findSwapAlternate(orderedSpells, rituals) {
    if (orderedSpells.length < 2) return null;
    const swapped = [...orderedSpells];
    [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
    const alt = findSecretRitual(swapped, rituals);
    const cur = findSecretRitual(orderedSpells, rituals);
    if (alt && (!cur || alt.id !== cur.id)) {
      return alt.name;
    }
    return null;
  }

  function detectConflicts(activeSpells) {
    const groups = new Map();
    const conflicts = [];
    for (const sp of activeSpells) {
      if (!sp.conflictGroup) continue;
      const list = groups.get(sp.conflictGroup) || [];
      list.push(sp);
      groups.set(sp.conflictGroup, list);
    }
    for (const [group, list] of groups.entries()) {
      if (list.length > 1) {
        const names = list.map((s) => s.name).join(" + ");
        const msg = CONFLICT_MESSAGES[group] || "Conflicting passes selected.";
        conflicts.push(`${names}: ${msg}`);
      }
    }
    return conflicts;
  }

  function synthesizeDynamicName(orderedSpells) {
    const first = orderedSpells[0].name.split(" ")[0];
    const lastWords = orderedSpells[orderedSpells.length - 1].name.split(" ");
    const tail = lastWords[lastWords.length - 1];
    if (first === tail) {
      return `${orderedSpells[0].name} → ${orderedSpells[1].name}`;
    }
    return `${first} → ${tail} CHAIN`;
  }

  function fuse(activeSpells, rituals) {
    // Keep EXACT pedestal signal-chain order (1 · BASE -> 2 · MUTATE -> 3 · FINISH)!
    const ordered = [...activeSpells];
    const conflicts = detectConflicts(ordered);
    const faceGuard = ordered.some((s) => s.faceRisk);
    const totalWeight = Math.min(3, Math.ceil(ordered.reduce((sum, s) => sum + (s.cost || 1), 0) / 1.8));
    const apps = [...new Set(ordered.flatMap((s) => s.apps || []))];
    const signalChain = ordered.map((s, i) => `${i + 1}. ${s.name}`).join(" → ");
    const swapHint = findSwapAlternate(ordered, rituals);

    const secret = findSecretRitual(ordered, rituals);
    if (secret) {
      return {
        isSecretRitual: true,
        isOrderedRitual: Boolean(secret.ordered),
        ritualId: secret.id,
        code: secret.code,
        name: secret.name,
        subtitle: secret.subtitle,
        vibe: secret.vibe,
        executionPlan: secret.executionPlan,
        ingredients: ordered,
        signalChain,
        swapHint,
        apps,
        conflicts,
        faceGuard,
        totalWeight
      };
    }

    const dynamicSteps = ordered.map((sp, i) => {
      const role = PEDESTAL_ROLES[i] || `Node ${i + 1}`;
      return `${role} (${sp.apps.join(", ")}): ${sp.name} (${sp.proTerm}) -> ${sp.recipe}`;
    });

    const realms = [...new Set(ordered.map((s) => s.realm))];
    const chainNote = realms.length > 1
      ? `Order-locked cross-realm chain (${signalChain}): Node 1 sets the base signal, then each next card transforms what comes out of it.`
      : `Order-locked ${realms[0].toUpperCase()} signal chain (${signalChain}). Swap pedestal order to change how the passes stack.`;

    return {
      isSecretRitual: false,
      isOrderedRitual: false,
      ritualId: null,
      code: `CHN-${ordered.map((s) => s.code.slice(-2)).join("")}`,
      name: synthesizeDynamicName(ordered),
      subtitle: ordered.map((s) => s.proTerm).join(" → "),
      vibe: `${chainNote} ${ordered.map((s) => s.teachBack).join(" ")}`,
      executionPlan: dynamicSteps,
      ingredients: ordered,
      signalChain,
      swapHint,
      apps,
      conflicts,
      faceGuard,
      totalWeight
    };
  }

  return { fuse };
})();
