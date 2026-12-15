/* HEX DECK: Hearthstone-Style 2-to-3 Card Fusion Engine
 * - Matches Secret Named Rituals (order-independent 2 or 3 card sets)
 * - Auto-synthesizes ANY arbitrary 2 or 3 card combo into a real ordered execution pipeline
 * - Enforces Gio's hard rules via automatic Conflict Guard + Face Guard
 */

window.HexFusion = (() => {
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

  function exactSetMatch(idsA, idsB) {
    if (idsA.length !== idsB.length) return false;
    const setB = new Set(idsB);
    return idsA.every((id) => setB.has(id));
  }

  function findSecretRitual(activeSpells, rituals) {
    const activeIds = activeSpells.map((s) => s.id);
    // Exact 2-card or 3-card ritual match first
    for (const r of rituals) {
      if (exactSetMatch(activeIds, r.ingredients)) {
        return r;
      }
    }
    // Also allow a 2-card ritual to unlock cleanly if embedded inside a 3-card stack with zero conflicts
    if (activeIds.length === 3) {
      const activeSet = new Set(activeIds);
      for (const r of rituals) {
        if (r.ingredients.length === 2 && r.ingredients.every((id) => activeSet.has(id))) {
          const extra = activeSpells.find((s) => !r.ingredients.includes(s.id));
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

  function synthesizeDynamicName(sortedSpells) {
    const first = sortedSpells[0].name.split(" ")[0];
    const lastWords = sortedSpells[sortedSpells.length - 1].name.split(" ");
    const tail = lastWords[lastWords.length - 1];
    if (first === tail) {
      return `${sortedSpells[0].name} × ${sortedSpells[1].name}`;
    }
    return `${first} ${tail} PROTOCOL`;
  }

  function fuse(activeSpells, rituals) {
    const sorted = [...activeSpells].sort((a, b) => (a.stageOrder || 4) - (b.stageOrder || 4));
    const conflicts = detectConflicts(sorted);
    const faceGuard = sorted.some((s) => s.faceRisk);
    const totalWeight = Math.min(3, Math.ceil(sorted.reduce((sum, s) => sum + (s.cost || 1), 0) / 1.8));
    const apps = [...new Set(sorted.flatMap((s) => s.apps || []))];

    const secret = findSecretRitual(sorted, rituals);
    if (secret) {
      return {
        isSecretRitual: true,
        ritualId: secret.id,
        code: secret.code,
        name: secret.name,
        subtitle: secret.subtitle,
        vibe: secret.vibe,
        executionPlan: secret.executionPlan,
        ingredients: sorted,
        apps,
        conflicts,
        faceGuard,
        totalWeight
      };
    }

    // Dynamic Any-Combo Synthesis (ordered by real pro production pipeline!)
    const dynamicSteps = sorted.map((sp, i) => {
      const stage = STAGE_LABELS[sp.stageOrder] || "Pass";
      return `Step ${i + 1} (${stage} / ${sp.apps.join(", ")}): ${sp.name} (${sp.proTerm}) -> ${sp.recipe}`;
    });

    const realms = [...new Set(sorted.map((s) => s.realm))];
    const crossRealmNote = realms.length > 1
      ? `Cross-realm hybrid (${realms.map((r) => r.toUpperCase()).join(" × ")}): executes cleanly in pro pipeline order.`
      : `Custom ${realms[0].toUpperCase()} combo synthesized from ${sorted.length} cards in strict pipeline order.`;

    return {
      isSecretRitual: false,
      ritualId: null,
      code: `SYN-${sorted.map((s) => s.code.slice(-2)).join("")}`,
      name: synthesizeDynamicName(sorted),
      subtitle: sorted.map((s) => s.proTerm).join(" + "),
      vibe: `${crossRealmNote} ${sorted.map((s) => s.teachBack).join(" ")}`,
      executionPlan: dynamicSteps,
      ingredients: sorted,
      apps,
      conflicts,
      faceGuard,
      totalWeight
    };
  }

  return { fuse };
})();
