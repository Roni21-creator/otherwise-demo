/* OTHERWISE Gene Lab page: design up to three creatures within the gene budget, then fight with the
   Stage A battle simulator (sim.js + data.js, copied unchanged from 09-Prototype-StageA). */
{
  const D = self.OTHERWISE_DATA, S = OtherwiseSim.make(D), C = Creature;
  const BUDGET = D.consts.GENE_BUDGET, LC = S.LEVEL_COST;
  const $ = id => document.getElementById(id);
  const clone = x => JSON.parse(JSON.stringify(x));

  /* ---------- icons (24px line icons) ---------- */
  const P = {
    size: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><rect x="8" y="8" width="8" height="8" rx="2"/>',
    speed: '<path d="M5 6l6 6-6 6M12 6l6 6-6 6"/>',
    durability: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    armour: '<path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z"/>',
    efficiency: '<path d="M5 19c0-9 6-14 14-14 0 8-5 14-14 14zM5 19l7-7"/>',
    damage: '<path d="M4 20l9-9M14 4l6 6-3 3-6-6zM6 14l4 4"/>',
    range: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
    count: '<circle cx="7" cy="9" r="2.5"/><circle cx="17" cy="9" r="2.5"/><circle cx="12" cy="15" r="2.5"/>',
    none: '<circle cx="12" cy="12" r="8"/><path d="M6.5 6.5l11 11"/>',
    cold: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6l2.5-1.5M9.5 19.5 12 18l2.5 1.5"/>',
    heat: '<path d="M12 21c-4 0-6-3-6-6 0-4 4-6 4-11 3 2 5 5 5 8 1-1 1.5-2 1.5-3 1.5 1.5 1.5 3.5 1.5 6 0 3-2 6-6 6z"/>',
    aquatic: '<path d="M3 9c3-2 6 2 9 0s6-2 9 0M3 15c3-2 6 2 9 0s6-2 9 0"/>',
    thin_air: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
    regenerate: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M7 12h10"/>',
    toxin: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M10 14h4"/>',
    shell: '<path d="M3 17a9 9 0 0 1 18 0zM8 17l1.5-7M16 17l-1.5-7M12 8v9"/>',
    pack_hunt: '<circle cx="6" cy="9" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="9" r="2"/><path d="M8 19c0-3 2-5 4-5s4 2 4 5z"/>',
    area_burst: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5 19 19M19 5l-3.5 3.5M8.5 15.5 5 19"/><circle cx="12" cy="12" r="2.5"/>',
    ambush: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    energy: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M8 10l-2 2h4l-2 2"/>',
    warn: '<path d="M12 3 2 20h20zM12 10v4M12 17v.5"/>',
    good: '<path d="M5 12l4 4 10-10"/>',
    win: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM5 5H3v2a4 4 0 0 0 4 4M19 5h2v2a4 4 0 0 1-4 4M12 14v4M8 21h8"/>',
    lose: '<path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6zM13 7l-3 5h4l-3 5"/>',
    tie: '<path d="M5 9h14M5 15h14"/>',
    crown: '<path d="M3 18h18L19 7l-4 4-3-6-3 6-4-4z"/>',
    gem: '<path d="M6 3h12l4 6-10 12L2 9zM2 9h20M12 21 8 9l4-6 4 6z"/>',
    dna: '<path d="M9 3v4a6 6 0 0 0 6 6v8M15 3v4a6 6 0 0 1-6 6v8M9 7h6M9 17h6"/>',
    essence: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/><path d="M12 11c1.5 2 2.5 3 2.5 4.5"/>',
  };
  const icon = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[k] || ""}</svg>`;

  /* ---------- Turkish words ---------- */
  const TRAIT = {
    size: ["Boyut", "daha çok can ve hasar, daha yavaş, daha az birey"],
    speed: ["Hız", "daha hızlı; 3'te biraz kırılgan"],
    durability: ["Dayanıklılık", "daha çok can"],
    armour: ["Zırh", "darbeleri emer, yavaşlatır"],
    efficiency: ["Verimlilik", "daha az enerji harcar"],
  };
  const ADAPT = { none: "Yok", cold: "Soğuk", heat: "Sıcak", aquatic: "Su", thin_air: "İnce hava" };
  const ABIL = Object.fromEntries(Object.entries(D.abilities).map(([k, a]) => [k, a.name_tr]));
  const WORLD = {
    ember: ["Ember", "#e8663a"], tide: ["Tide", "#2f8fd6"], anvil: ["Anvil", "#8a7c6e"], veil: ["Veil", "#b9a3ff"],
  };
  const tName = k => D.templates[k].name_tr;
  const PATTERNS = [["none", "Düz"], ["spots", "Benek"], ["stripes", "Çizgi"]];
  const CRESTS = [["none", "Yok"], ["horn", "Boynuz"], ["frill", "Yele"]];

  /* ---------- state ---------- */
  const baseDesign = () => ({ template: "charger", size: 1, speed: 2, durability: 3, armour: 1, efficiency: 1,
    adaptation: "heat", ability: "pack_hunt", hue: 168, pattern: "stripes", eyes: 2, crest: "horn" });
  // Demo: starts mid-game, three species already designed and two legends researched.
  const fresh = () => ({ slots: [baseDesign(),
      { template: "glider", size: 0, speed: 3, durability: 2, armour: 1, efficiency: 2, adaptation: "none", ability: "area_burst", hue: 275, pattern: "spots", eyes: 3, crest: "frill" },
      { template: "charger", hue: 40, size: 1, speed: 2, durability: 3, armour: 2, efficiency: 1, adaptation: "none", ability: "ambush", pattern: "stripes", eyes: 2, crest: "frill", legend: "aurelion" }],
    cur: 0, oz: 1850, samples: 16, research: { aurelion: 4, nyxara: 2 }, world: "ember", foe: "balanced", tab: "genes", view: "lab", speed: 1, seed: 7 });
  const WKEY = "otherwise-wallet";
  let st;
  const cur = () => st.slots[st.cur];
  const team = () => st.slots.filter(Boolean);
  const W0 = () => D.worlds[st.world];
  const cost = d => S.geneCost(d);
  const budget = d => BUDGET + (d && d.legend ? (st.research[d.legend] || 0) : 0);
  const left = () => budget(cur()) - cost(cur());

  /* ---------- legendary (shop) warriors: same rules, bigger gene budget earned through research ---------- */
  const LEGENDS = {
    aurelion: { name: "Aurelion", tr: "Altın Yele", price: 1200,
      d: { template: "charger", hue: 40, size: 1, speed: 2, durability: 3, armour: 2, efficiency: 1, adaptation: "none", ability: "ambush", pattern: "stripes", eyes: 2, crest: "frill" } },
    nyxara: { name: "Nyxara", tr: "Gece Kanadı", price: 1200,
      d: { template: "glider", hue: 262, size: 0, speed: 2, durability: 3, armour: 1, efficiency: 2, adaptation: "none", ability: "area_burst", pattern: "spots", eyes: 3, crest: "frill" } },
    thalassor: { name: "Thalassor", tr: "Derin Muhafız", price: 1500,
      d: { template: "diver", hue: 192, size: 1, speed: 1, durability: 3, armour: 2, efficiency: 1, adaptation: "aquatic", ability: "regenerate", pattern: "none", eyes: 2, crest: "horn" } },
    sylvara: { name: "Sylvara", tr: "Kadim Şifacı", price: 1500,
      d: { template: "grazer", hue: 150, size: 1, speed: 1, durability: 3, armour: 2, efficiency: 2, adaptation: "none", ability: "shell", pattern: "spots", eyes: 2, crest: "horn" } },
  };
  const MAX_RESEARCH = 10;
  const researchCost = r => ({ oz: Math.round(150 * 1.6 ** r / 10) * 10, samples: 2 + 2 * r });
  const clampTraits = d => S.TRAITS.forEach(t => { d[t] = Math.min(d[t] || 0, S.maxLevel(d.template, t)); });
  const legendDesign = k => Object.assign(clone(LEGENDS[k].d), { legend: k });

  function save() { if (window.OWGuard && OWGuard.importing) return; try { localStorage.setItem("otherwise-genelab", JSON.stringify(st)); localStorage.setItem(WKEY, JSON.stringify({ oz: st.oz, samples: st.samples })); } catch (e) { /* storage off */ } }
  function set(fn) { fn(); renderLab(); save(); }

  /* ---------- lab ---------- */
  function needAdapt(d) {
    const a = S.derive(Object.assign({}, d, { adaptation: "auto" }), W0()).resolved.adaptation;
    return a === "none" ? null : a;
  }

  function renderSlots() {
    $("slots").innerHTML = st.slots.map((d, i) => d
      ? `<button data-slot="${i}" aria-pressed="${i === st.cur}" aria-label="Yaratık ${i + 1}">${C.svg(d)}</button>`
      : `<button data-slot="${i}" class="empty" aria-label="Yeni yaratık ekle">+</button>`).join("");
  }

  function renderBudget() {
    const c = cost(cur()), B = budget(cur());
    $("gnum").textContent = `${c}/${B}`;
    $("gbar").className = "gbar" + (c >= B ? " full" : "");
    $("gbar").innerHTML = Array.from({ length: B }, (_, i) => `<i class="${i < c ? "on" : ""}${i >= BUDGET ? " x" : ""}"></i>`).join("");
    $("oz").textContent = st.oz; $("smp").textContent = st.samples;
  }

  function renderWarns() {
    const d = cur(), u = S.derive(d, W0()), out = [];
    const W = { dry: ["bad", "warn", "Kuru: zayıf"], wet: ["good", "aquatic", "Su: yandan dolanır"], grounded: ["bad", "warn", "Uçamaz"],
      heavy_air: ["bad", "warn", "Ağır: zor uçar"], light_air: ["good", "good", "Hafif: rahat uçar"], no_cold: ["bad", "cold", "Donuyor"],
      no_heat: ["bad", "heat", "Yanıyor"], amphibious: ["good", "good", "Karada da yüzer"] };
    for (const n of u.notes) if (W[n]) out.push(W[n]);
    const need = needAdapt(d);
    if (need && d.adaptation !== need && !u.notes.some(n => n.startsWith("no_"))) out.push(["bad", need, `${ADAPT[need]} uyumu yok`]);
    const e = S.armySize(team(), W0()).energy;
    if (e < 0.75) out.push(["bad", "energy", `Enerji %${Math.round(e * 100)}`]);
    $("warns").innerHTML = out.map(([c, ic, t]) => `<span class="${c}">${icon(ic)}${t}</span>`).join("");
  }

  function renderWorlds() {
    $("worlds").innerHTML = Object.keys(D.worlds).map(k =>
      `<button data-world="${k}" aria-pressed="${k === st.world}"><i class="planet" style="background:${WORLD[k][1]}"></i>${WORLD[k][0]}${k === dayWorld() ? ' <span class="cost">günün dünyası</span>' : ""}</button>`).join("");
  }

  function renderStats() {
    const d = cur(), w = W0(), u = S.derive(d, w);
    const base = S.derive({ template: d.template, adaptation: d.adaptation }, w);
    const t = team(), idx = t.indexOf(d), n = S.armySize(t, w).counts[idx];
    const nBase = S.armySize(t.map(x => x === d ? { template: d.template, adaptation: d.adaptation } : x), w).counts[idx];
    const rows = [["durability", "Can", u.hp, base.hp, 420, Math.round(u.hp)], ["damage", "Hasar", u.damage, base.damage, 26, u.damage.toFixed(1)],
      ["speed", "Hız", u.speed, base.speed, 10, u.speed.toFixed(1)], ["armour", "Zırh", u.armour, base.armour, 8, u.armour.toFixed(1)],
      ["range", "Menzil", u.range, base.range, 8, u.range.toFixed(1)], ["count", "Sayı", n, nBase, 30, n]];
    $("stats").innerHTML = rows.map(([ic, nm, v, b, max, txt]) =>
      `<div class="st${v < b - 1e-6 ? " down" : ""}" title="${nm}">${icon(ic)}<span><span class="sr">${nm}</span><span class="bar"><i style="width:${Math.min(100, 100 * v / max)}%"></i></span></span><b>${txt}</b></div>`).join("");
  }

  function paneBody() {
    const d = cur();
    if (d.legend) return `<p class="note" style="margin:0">${icon("crown")} ${LEGENDS[d.legend].name} efsane bir savaşçı: gövdesi sabit. Genlerini ve gücünü değiştirebilirsin.</p>
      ${team().length > 1 ? `<div class="row"><button id="rm">${icon("none")}Takımdan çıkar</button></div>` : ""}`;
    const many = team().length > 1;
    return `<div class="grid">${Object.keys(D.templates).map(k =>
      `<button data-tpl="${k}" aria-pressed="${k === d.template}">${C.svg(Object.assign({}, d, { template: k }), { cls: "mini" })}${tName(k)}</button>`).join("")}</div>
      ${many ? `<div class="row"><button id="rm">${icon("none")}Bu yaratığı takımdan çıkar</button></div>` : ""}`;
  }

  function paneGenes() {
    const d = cur(), rem = left();
    return S.TRAITS.map(t => {
      const l = d[t] || 0, mx = S.maxLevel(d.template, t), step = l < mx ? LC[l + 1] - LC[l] : 0;
      return `<div class="tr">${icon(t)}<span class="nm">${TRAIT[t][0]}<small>${TRAIT[t][1]}</small></span>
        <span class="pips">${[1, 2, 3].map(i => `<i class="${l >= i ? "on" : ""}"${i > mx ? ' style="opacity:.25"' : ""}></i>`).join("")}</span>
        <button data-t="${t}" data-d="-1" aria-label="${TRAIT[t][0]} azalt"${l ? "" : " disabled"}>−</button>
        <button data-t="${t}" data-d="1" aria-label="${TRAIT[t][0]} artır (${step} puan)"${l < mx && step <= rem ? "" : " disabled"}>+</button></div>`;
    }).join("") + `<p class="note">Seviye bedeli 1, 2, 3 puan artar. Toplam ${budget(d)} puan.</p>`;
  }

  function panePower() {
    const d = cur(), rem = left(), need = needAdapt(d);
    const adCost = d.adaptation === "none" ? 0 : D.consts.ADAPTATION_COST, abCost = d.ability ? D.consts.ABILITY_COST : 0;
    const ad = Object.keys(ADAPT).map(k => {
      const c = k === "none" ? 0 : D.consts.ADAPTATION_COST, ok = c - adCost <= rem;
      return `<button data-ad="${k}" aria-pressed="${d.adaptation === k}"${ok ? "" : " disabled"}>${icon(k)}${ADAPT[k]}${k === need ? '<span class="cost">gezegen ister</span>' : c ? `<span class="cost">${c} puan</span>` : ""}</button>`;
    }).join("");
    const ab = [null, ...Object.keys(D.abilities)].map(k => {
      const c = k ? D.consts.ABILITY_COST : 0, ok = c - abCost <= rem;
      return `<button data-ab="${k || ""}" aria-pressed="${(d.ability || "") === (k || "")}"${ok ? "" : " disabled"}>${icon(k || "none")}${k ? ABIL[k] : "Yok"}${c ? `<span class="cost">${c} puan</span>` : ""}</button>`;
    }).join("");
    return `<div class="lbl">${icon("cold")}Uyum</div><div class="opts">${ad}</div><div class="lbl">${icon("area_burst")}Yetenek</div><div class="opts">${ab}</div>`;
  }

  function paneLook() {
    const d = cur();
    if (d.legend) return `<p class="note" style="margin:0">${icon("crown")} Efsane savaşçının görünümü ona özel ve sabit.</p>`;
    const opt = (key, list) => list.map(([k, t]) => `<button data-look="${key}" data-v="${k}" aria-pressed="${d[key] === k}">${t}</button>`).join("");
    return `<p class="note" style="margin:0 0 8px">Görünüm bedava: gen puanı harcamaz.</p>
      <div class="lbl">Renk</div><div class="opts">${C.HUES.map(h => `<button data-look="hue" data-v="${h}" aria-pressed="${d.hue === h}" aria-label="Renk ${h}"><i class="sw" style="background:hsl(${h} 55% 50%)"></i></button>`).join("")}</div>
      <div class="lbl">Desen</div><div class="opts">${opt("pattern", PATTERNS)}</div>
      <div class="lbl">Göz</div><div class="opts">${[1, 2, 3].map(n => `<button data-look="eyes" data-v="${n}" aria-pressed="${d.eyes === n}">${"●".repeat(n)}</button>`).join("")}</div>
      <div class="lbl">Baş</div><div class="opts">${opt("crest", CRESTS)}</div>`;
  }

  function paneLegend() {
    return `<p class="note" style="margin:0 0 10px">${icon("gem")} Mağaza savaşçıları. Prototipte satın alma yok: hepsi denemeye açık. Güçlenmek için Öz ve gen örneğiyle araştırma gerekir. Oyuncuya karşı savaşta seviye eşitlenir.</p>
      <div class="legends">${Object.entries(LEGENDS).map(([k, L]) => {
        const r = st.research[k] || 0, c = researchCost(r), can = r < MAX_RESEARCH && st.oz >= c.oz && st.samples >= c.samples;
        const inTeam = st.slots.some(x => x && x.legend === k);
        return `<div class="lg"><div class="lgart">${C.svg(legendDesign(k), { label: L.name })}</div>
          <div class="lgtop"><b>${L.name}</b><span class="tag">${icon("gem")}${L.price}</span></div>
          <small>${L.tr} · ${tName(L.d.template)}</small>
          <div class="lgres" aria-label="Araştırma ${r}/${MAX_RESEARCH}">${Array.from({ length: MAX_RESEARCH }, (_, i) => `<i class="${i < r ? "on" : ""}"></i>`).join("")}</div>
          <small>Gen bütçesi <b>${BUDGET + r}</b></small>
          <div class="lgbtn"><button data-take="${k}"${inTeam ? " disabled" : ""}>${inTeam ? "Takımda" : "Takıma al"}</button>
          <button data-res="${k}"${can ? "" : " disabled"} aria-label="Araştır">${r >= MAX_RESEARCH ? "En üst" : `${icon("dna")}${c.oz} Öz · ${c.samples}`}</button></div></div>`;
      }).join("")}</div>`;
  }

  function renderLab() {
    $("big").innerHTML = C.svg(cur(), { cls: "big", label: tName(cur().template) });
    renderSlots(); renderBudget(); renderWarns(); renderWorlds(); renderStats();
    document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === st.tab));
    $("pane").innerHTML = { body: paneBody, genes: paneGenes, power: panePower, look: paneLook, legend: paneLegend }[st.tab]();
    $("v-lab").setAttribute("aria-selected", st.view === "lab"); $("v-arena").setAttribute("aria-selected", st.view === "arena");
    $("lab").hidden = st.view !== "lab"; $("arena").hidden = st.view !== "arena";
  }

  const STARTERS = [{ template: "spitter", speed: 1, size: 1, durability: 3, efficiency: 2, adaptation: "heat", ability: "toxin", hue: 275, pattern: "spots", eyes: 3, crest: "frill" },
    { template: "crawler", size: 1, durability: 3, armour: 2, efficiency: 1, adaptation: "heat", ability: "shell", hue: 32, pattern: "none", eyes: 2, crest: "none" }];

  $("slots").onclick = e => {
    const b = e.target.closest("[data-slot]"); if (!b) return;
    const i = +b.dataset.slot;
    set(() => {
      if (!st.slots[i]) st.slots[i] = Object.assign({ size: 0, speed: 0, durability: 0, armour: 0, efficiency: 0, ability: null }, clone(STARTERS[(i + 1) % 2]));
      st.cur = i;
    });
  };
  $("worlds").onclick = e => { const b = e.target.closest("[data-world]"); if (b) { set(() => { st.world = b.dataset.world; }); if (!run) idle(); } };
  $("tabs").onclick = e => { const b = e.target.closest("[data-tab]"); if (b) set(() => { st.tab = b.dataset.tab; }); };
  $("pane").onclick = e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    const d = cur();
    if (b.dataset.tpl) set(() => { d.template = b.dataset.tpl; clampTraits(d); });
    else if (b.dataset.t) set(() => { const t = b.dataset.t, n = Math.max(0, Math.min(S.maxLevel(d.template, t), (d[t] || 0) + +b.dataset.d)); d[t] = n; });
    else if (b.dataset.ad) set(() => { d.adaptation = b.dataset.ad; });
    else if (b.dataset.ab !== undefined) set(() => { d.ability = b.dataset.ab || null; });
    else if (b.dataset.look) set(() => { const k = b.dataset.look; d[k] = k === "hue" || k === "eyes" ? +b.dataset.v : b.dataset.v; });
    else if (b.dataset.take) set(() => { st.slots[st.cur] = legendDesign(b.dataset.take); st.tab = "genes"; })
    else if (b.dataset.res) set(() => {
      const k = b.dataset.res, r = st.research[k] || 0, c = researchCost(r);
      if (r >= MAX_RESEARCH || st.oz < c.oz || st.samples < c.samples) return;
      st.oz -= c.oz; st.samples -= c.samples; st.research[k] = r + 1;
    })
    else if (b.id === "rm") set(() => { st.slots[st.cur] = null; st.cur = st.slots.findIndex(Boolean); });
  };

  function showView(v) { st.view = v; renderLab(); save(); if (v === "arena") { renderFoes(); fit(); } }
  $("v-lab").onclick = () => showView("lab");
  $("v-arena").onclick = () => showView("arena");
  $("toArena").onclick = () => showView("arena");
  $("back").onclick = () => showView("lab");

  /* ---------- arena ---------- */
  const FOE_HUE = 14;
  const foeDesign = s => Object.assign({ hue: FOE_HUE, pattern: "none", eyes: 2, crest: "none" }, s,
    { adaptation: s.adaptation === "auto" ? S.derive(s, W0()).resolved.adaptation : s.adaptation });

  function renderFoes() {
    $("foes").innerHTML = Object.entries(D.archetypes).map(([k, a]) =>
      `<button data-foe="${k}" aria-pressed="${k === st.foe}"><span class="trio">${a.species.map(s => C.svg(foeDesign(s), { flip: true })).join("")}</span>${a.name_tr}</button>`).join("");
  }
  $("foes").onclick = e => {
    const b = e.target.closest("[data-foe]"); if (!b) return;
    st.foe = b.dataset.foe; save(); renderFoes(); stop(); idle();
  };

  const cv = $("cv"), ctx = cv.getContext("2d");
  let W = 0, H = 0, run = null, raf = 0;
  const sprites = new Map();
  function sprite(d, flip) {
    const key = JSON.stringify(d) + flip;
    if (!sprites.has(key)) {
      const img = new Image();
      img.onload = () => { if (!run) idle(); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(C.svg(d, { flip }));
      sprites.set(key, img);
    }
    return sprites.get(key);
  }

  function fit() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (!r.width) return;
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    run ? draw(1) : idle();
  }
  const fitter = new ResizeObserver(fit); fitter.observe(cv);

  function palette(w) {
    const warm = (w.temperature - 3) / 2;
    return { sky: [`hsl(${205 - warm * 175} ${25 + w.atmosphere * 9}% ${14 + w.energy * 3}%)`, `hsl(${205 - warm * 175} ${30 + w.atmosphere * 8}% ${28 + w.energy * 4}%)`],
      ground: `hsl(${30 + (w.water - 3) * 12 - warm * 10} ${25 + warm * 15}% ${18 + (5 - w.gravity) * 3}%)`, water: `hsl(205 70% ${30 + w.water * 4}%)` };
  }
  const groundY = () => H * 0.7;
  const X = x => 30 + (x + 6) / 52 * (W - 60);
  function laneY(g) {
    const gy = groundY();
    if (g.s.move === "air") return H * 0.3 + g.idx * H * 0.05;
    if (g.s.move === "aquatic") return gy + H * 0.17;
    if (g.s.move === "burrow" && g.hidden) return gy + H * 0.08;
    return gy + H * 0.03 - g.idx * H * 0.07;
  }

  function scene(w, choke) {
    const p = palette(w), gy = groundY();
    const sky = ctx.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, p.sky[0]); sky.addColorStop(1, p.sky[1]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, gy);
    for (let i = 0; i < w.energy * 7; i++) {
      ctx.fillStyle = `rgba(255,240,200,${0.15 + (i % 3) * 0.12})`; ctx.fillRect((i * 97.3) % W, (i * 53.7) % (gy * 0.75), 2, 2);
    }
    ctx.fillStyle = "rgba(0,0,0,.25)"; // far hills
    ctx.beginPath(); ctx.moveTo(0, gy); for (let x = 0; x <= W; x += W / 8) ctx.lineTo(x, gy - 18 - 14 * Math.sin(x * 0.02 + w.gravity)); ctx.lineTo(W, gy); ctx.fill();
    ctx.fillStyle = p.ground; ctx.fillRect(0, gy, W, H - gy);
    if (w.water >= 2) { ctx.fillStyle = p.water; ctx.globalAlpha = 0.25 + w.water * 0.12; ctx.fillRect(0, gy + H * 0.11, W, H * (0.05 + w.water * 0.03)); ctx.globalAlpha = 1; }
    if (choke) { ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.moveTo(X(16), gy); ctx.lineTo(X(20), gy - 40); ctx.lineTo(X(24), gy); ctx.fill(); }
  }

  const designsOf = side => side === 0 ? team() : D.archetypes[st.foe].species.map(foeDesign);
  function drawArmy(b, side, k) {
    const ds = designsOf(side), col = side ? "#ff7a5c" : "#3ee8c4";
    for (const g of b.armies[side]) {
      const n = S.alive(g); if (!n) continue;
      const gx = X(g.px + (g.x - g.px) * k), gy = laneY(g);
      const r = Math.max(18, W / 13) * (1 + 0.12 * (g.s.resolved.size || 0));
      if (g.hidden) { ctx.fillStyle = "#5a4630"; ctx.beginPath(); ctx.ellipse(gx, gy, r * 0.9, r * 0.35, 0, Math.PI, 0); ctx.fill(); continue; }
      ctx.fillStyle = col; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(gx, gy + r * 0.55, r * 1.1, r * 0.18, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      const img = sprite(ds[g.idx], side === 1), shown = Math.min(n, 4);
      for (let i = shown - 1; i >= 0; i--) {
        const ox = (side ? 1 : -1) * i * r * 0.45, oy = -i * r * 0.12, s = 1 - i * 0.08;
        if (img.complete && img.naturalWidth) ctx.drawImage(img, gx + ox - r * s, gy + oy - r * 1.25 * s, r * 2 * s, r * 2 * 132 / 144 * s);
      }
      ctx.font = "800 12px 'Nunito Sans', sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = "#000a"; ctx.beginPath(); ctx.arc(gx, gy - r * 1.35, 10, 0, 7); ctx.fill();
      ctx.fillStyle = col; ctx.fillText(n, gx, gy - r * 1.35 + 4);
      if (g.flash && g.target && S.alive(g.target)) {
        const tx = X(g.target.x), ty = laneY(g.target);
        ctx.strokeStyle = col; ctx.globalAlpha = 0.7; ctx.lineWidth = g.s.ranged ? 2 : 4; ctx.setLineDash(g.s.ranged ? [4, 6] : []);
        ctx.beginPath(); ctx.moveTo(gx, gy - r * 0.4); ctx.lineTo(tx, ty - r * 0.4); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        ctx.fillStyle = "#ffd84d"; ctx.beginPath(); ctx.arc(tx + (Math.random() - 0.5) * 12, ty - r * 0.4 + (Math.random() - 0.5) * 10, 3.5, 0, 7); ctx.fill();
      }
    }
  }

  const value = g => Math.max(0, g.hp) / g.s.hp * g.s.cost;
  function draw(k) {
    if (!W || !run) return;
    scene(W0(), run.choke); drawArmy(run, 1, k); drawArmy(run, 0, k);
    const v = side => run.armies[side].reduce((s, g) => s + value(g), 0);
    $("bm").style.width = 100 * v(0) / run.v0[0] + "%"; $("bf").style.width = 100 * v(1) / run.v0[1] + "%";
    $("hm").textContent = run.armies[0].reduce((s, g) => s + S.alive(g), 0);
    $("hf").textContent = run.armies[1].reduce((s, g) => s + S.alive(g), 0);
  }

  function prep(seed) {
    const b = S.battle(team(), D.archetypes[st.foe].species, W0(), seed);
    b.armies.forEach(a => a.forEach(g => (g.px = g.x)));
    b.v0 = b.armies.map(a => a.reduce((s, g) => s + value(g), 0));
    return b;
  }
  function idle() {
    if (!W || st.view !== "arena") return;
    const b = prep(1), prev = run; run = b; draw(1); run = prev;
    $("badge").textContent = `${WORLD[st.world][0]}${st.world === dayWorld() ? " (günün dünyası: +%50 ödül)" : ""} · hazır`;
  }
  function stop() { cancelAnimationFrame(raf); run = null; $("fight").textContent = "Savaş!"; }

  $("spd").onclick = () => { st.speed = st.speed >= 4 ? 1 : st.speed * 2; $("spd").textContent = st.speed + "×"; save(); };
  $("fight").onclick = () => {
    stop(); $("result").hidden = true; $("wr").hidden = true;
    st.seed = (st.seed * 7919 + 13) % 1e9; save();
    run = prep(st.seed); $("fight").textContent = "Yeniden";
    let last = performance.now(), acc = 0;
    const tick = 1000 / 6;
    const loop = now => {
      acc += (now - last) * st.speed; last = now;
      while (acc >= tick && !run.done) { run.armies.forEach(a => a.forEach(g => (g.px = g.x))); run.step(); acc -= tick; }
      draw(run.done ? 1 : Math.min(1, acc / tick));
      $("badge").textContent = `${WORLD[st.world][0]} · ${Math.floor(run.now)} sn${run.choke ? " · dar geçit" : ""}`;
      if (run.done) return finish();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  };

  /* daily world (bonus rewards) and a daily reward limit; wins are shared with the island quests */
  const dayKey = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  const dayWorld = () => { const k = Object.keys(D.worlds), d = new Date(); return k[(d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) % k.length]; };
  const DAY_CAP = 10;
  function arenaRec() { let a = null; try { a = JSON.parse(localStorage.getItem("otherwise-arena")); } catch (e) { a = null; } a = a || { wins: 0 }; if (a.day !== dayKey()) { a.day = dayKey(); a.battles = 0; } return a; }
  function finish() {
    const r = run, me = r.winner === 0, tie = r.winner === null, rec = arenaRec();
    let gain = me ? [60, 2] : tie ? [30, 1] : [20, 0];
    const bonus = st.world === dayWorld(), capped = rec.battles >= DAY_CAP;
    if (bonus) gain = [Math.round(gain[0] * 1.5), gain[1] + (me ? 1 : 0)];
    if (capped) gain = [5, 0];
    rec.battles++; if (me) rec.wins = (rec.wins | 0) + 1;
    try { localStorage.setItem("otherwise-arena", JSON.stringify(rec)); } catch (e) { /* storage off */ }
    st.oz += gain[0]; st.samples += gain[1]; save();
    $("oz").textContent = st.oz; $("smp").textContent = st.samples;
    $("rt").textContent = tie ? "Berabere" : me ? "Kazandın!" : "Rakip kazandı";
    $("rico").innerHTML = icon(tie ? "tie" : me ? "win" : "lose");
    $("rico").style.background = tie ? "#2a4a50" : me ? "var(--me)" : "var(--foe)";
    $("rico").style.color = "#04201a";
    $("why").innerHTML = reasons(r).map(t => `<li>${t}</li>`).join("") + `<li class="gain">${icon("essence")}+${gain[0]} Öz${gain[1] ? ` · ${icon("dna")}+${gain[1]} gen örneği` : ""}${bonus && !capped ? " · günün dünyası bonusu" : ""}</li>` +
      (capped ? `<li>Bugünkü ${DAY_CAP} ödüllü savaş bitti. Yine savaşabilirsin, ödüller yarın tazelenir.</li>` : "") +
      (me ? `<li>Zafer adaya işlendi: görevlerin ilerler.</li>` : "");
    $("result").hidden = false; $("fight").textContent = "Tekrar savaş";
    $("badge").textContent = `${WORLD[st.world][0]} · bitti (${Math.floor(r.now)} sn)`;
    rates();
  }

  function reasons(r) {
    const out = [], who = s => s === 0 ? "Senin" : "Rakibin";
    const win = r.winner === null ? 0 : r.winner;
    const dealt = r.armies[win].map(g => g.dealt), tot = dealt.reduce((a, b) => a + b, 0) || 1;
    const top = r.armies[win][dealt.indexOf(Math.max(...dealt))];
    out.push(`${who(win)} yıldızı ${tName(top.s.template)}: hasarın %${Math.round(100 * top.dealt / tot)}'i.`);
    const N = { dry: "kuru yerde zayıfladı", wet: "suda hızlandı", heavy_air: "ağır havada zor uçtu", light_air: "hafif havada rahat uçtu",
      grounded: "ince havada uçamadı", no_heat: "sıcakta yandı", no_cold: "soğukta dondu" };
    const seen = new Set();
    for (const side of [0, 1]) for (const g of r.armies[side]) for (const n of g.s.notes) {
      const key = side + n + g.s.template; if (!N[n] || seen.has(key)) continue; seen.add(key);
      out.push(`${who(side)} ${tName(g.s.template)} ${N[n]}.`);
    }
    for (const side of [0, 1]) { const e = r.armies[side][0].energy; if (e < 0.75) out.push(`${who(side)} ordusuna enerji yetmedi (%${Math.round(e * 100)}).`); }
    const bonus = Math.max(r.mult[0], r.mult[1]) - 1, fast = r.mult[0] > 1 ? 0 : 1;
    if (bonus > 0.03) out.push(`${who(fast)} hızlı birlikleri kaynakları önce kaptı (+%${Math.round(bonus * 100)}).`);
    if (r.choke) out.push("Dar geçit: yakın dövüşçüler sıkıştı.");
    return out.slice(0, 4);
  }

  let rateJob = 0;
  function rates() {
    const job = ++rateJob, keys = Object.keys(D.archetypes), res = [];
    $("wr").hidden = false; $("wrt").textContent = `Her rakibe karşı · ${WORLD[st.world][0]}`;
    const t = team(), w = W0();
    const paint = () => {
      const sorted = res.slice().sort((a, b) => b[1] - a[1]);
      $("wrows").innerHTML = sorted.map(([k, p]) => `<div class="wrow"><span>${D.archetypes[k].name_tr}</span><s style="--p:${p}%"></s><b>%${p}</b></div>`).join("") +
        (res.length < keys.length ? `<p class="note">Hesaplanıyor… ${res.length}/${keys.length}</p>` : "");
    };
    const next = i => {
      if (job !== rateJob) return;
      if (i >= keys.length) return paint();
      res.push([keys[i], Math.round(100 * S.winRate(t, D.archetypes[keys[i]].species, w, 30, 501))]);
      paint(); setTimeout(() => next(i + 1), 0);
    };
    paint(); setTimeout(() => next(0), 30);
  }

  /* ---------- boot, keep state across page updates ---------- */
  function start(data) {
    let saved = data && data.slots ? data : null;
    if (!saved) { try { saved = JSON.parse(localStorage.getItem("otherwise-genelab")); } catch (e) { saved = null; } }
    st = Object.assign(fresh(), saved || {});
    try { const w = JSON.parse(localStorage.getItem(WKEY)); if (w && typeof w.oz === "number") { st.oz = w.oz | 0; st.samples = w.samples | 0; } } catch (e) { /* storage off */ }
    if (/[?&]v=arena/.test(location.search)) st.view = "arena";
    else if (/[?&]v=lab/.test(location.search)) st.view = "lab";
    if (!Array.isArray(st.slots) || st.slots.length !== 3 || !st.slots.some(Boolean)) st.slots = fresh().slots;
    if (!st.slots[st.cur]) st.cur = st.slots.findIndex(Boolean);
    if (!D.worlds[st.world]) st.world = "ember";
    if (!D.archetypes[st.foe]) st.foe = "balanced";
    if (!st.research || typeof st.research !== "object") st.research = {};
    st.slots.forEach(d => d && clampTraits(d));
    st.slots.forEach((d, i) => { if (d && d.legend && !LEGENDS[d.legend]) st.slots[i] = d = baseDesign(); if (d && cost(d) > budget(d)) Object.assign(d, d.legend ? legendDesign(d.legend) : baseDesign()); });
    $("spd").textContent = st.speed + "×";
    renderLab(); save(); if (st.view === "arena") { renderFoes(); fit(); }
  }
  start({});
}
