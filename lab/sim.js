/* OTHERWISE Phase 0 Stage A: JavaScript port of sim/rules.py + sim/battle.py.
   Same rules, same numbers (read from data.js, generated from data/*.csv by sim/build_web.py).
   Random numbers differ from Python, so single battles differ; win rates match (see tests/parity.mjs).
   Works in the browser (window.OtherwiseSim) and in Node (module.exports). */
(function (root) {
  "use strict";
  const LEVEL_COST = [0, 1, 3, 6];
  const TRAITS = ["size", "speed", "durability", "armour", "efficiency"];

  function make(D) {
    const C = D.consts, T = D.templates, R = D.world_rules, AB = D.abilities;

    function rng(seed) { // mulberry32
      let a = Math.imul((seed >>> 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0; // scramble so nearby seeds give unrelated streams
      const next = () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      return {
        random: next,
        uniform: (lo, hi) => lo + (hi - lo) * next(),
        gauss: (mu, s) => mu + s * Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next()),
      };
    }

    function species(d) {
      return Object.assign({ size: 0, speed: 0, durability: 0, armour: 0, efficiency: 0, ability: null,
        adaptation: "auto", spare: "durability", share: 1 / 3 }, d);
    }

    function maxLevel(tid, t) { const m = D.templates[tid]["max_" + t]; return m === undefined ? 3 : +m; }
    function geneCost(d) {
      let c = TRAITS.reduce((s, t) => s + LEVEL_COST[d[t] || 0], 0);
      if (d.adaptation !== "none") c += C.ADAPTATION_COST;
      if (d.ability) c += C.ABILITY_COST;
      return c;
    }

    function neededAdaptation(d, w) {
      const move = T[d.template].move;
      if (w.temperature === 1) return "cold";
      if (w.temperature === 5) return "heat";
      if (w.atmosphere === 1 && move === "air") return "thin_air";
      if (move === "aquatic" && w.water <= 2) return "aquatic";
      if (w.temperature === 2) return "cold";
      if (w.temperature === 4) return "heat";
      if (w.water >= 4 && move === "ground") return "aquatic";
      return null;
    }

    function resolve(d, w) {
      if (d.adaptation !== "auto") return d;
      const need = neededAdaptation(d, w);
      if (need) return Object.assign({}, d, { adaptation: need });
      const r = Object.assign({}, d, { adaptation: "none" });
      const order = [d.spare].concat(["durability", "armour", "size", "speed", "efficiency"].filter(t => t !== d.spare));
      const budget = C.GENE_BUDGET - geneCost(r);
      for (const t of order) {
        const l = r[t] || 0;
        if (l < maxLevel(r.template, t) && LEVEL_COST[l + 1] - LEVEL_COST[l] <= budget) { r[t] = l + 1; return r; }
      }
      return r;
    }

    function derive(d0, w) {
      const d = resolve(species(d0), w), t = T[d.template];
      const g = w.gravity, a = w.atmosphere, temp = w.temperature, wa = w.water;
      const notes = [];
      let hp = t.hp, dmg = t.damage, range = t.range, spd = t.speed, armour = t.base_armour;
      let cost = t.biomass_cost, slots = t.melee_slots, move = t.move;
      hp *= 1 + 0.3 * d.size; dmg *= 1 + 0.2 * d.size; spd -= 0.4 * d.size; cost *= 1 + 0.25 * d.size; slots += d.size;
      spd *= 1 + 0.2 * d.speed; if (d.speed >= 3) hp *= 0.9;
      hp *= 1 + 0.2 * d.durability;
      armour += C.ARMOUR_PER_LEVEL * d.armour; spd *= 1 - 0.1 * d.armour;
      const usesEnergy = !!d.ability && AB[d.ability].uses_energy === "yes";
      let upkeep = 0.2 + 0.1 * d.armour + (usesEnergy ? 0.3 : 0) + (t.innate === "healer" ? 0.3 : 0);
      if (temp === 1 || temp === 5) {
        const need = temp === 1 ? "cold" : "heat";
        if (d.adaptation !== need) { hp *= R.extreme_temp_hp; dmg *= R.extreme_temp_dmg; notes.push("no_" + need); }
      } else if (temp === 2 || temp === 4) {
        const need = temp === 2 ? "cold" : "heat";
        if (d.adaptation !== need) { hp *= R.mild_temp_mult; dmg *= R.mild_temp_mult; }
      }
      if (a === 1 && d.adaptation !== "thin_air") dmg *= R.thin_air_dmg;
      const toxin = 0.5 + 0.25 * (a - 1);
      if (move === "air") {
        if (a === 1 && d.adaptation !== "thin_air") { move = "ground"; spd *= 0.5; hp *= 0.7; notes.push("grounded"); }
        else {
          hp *= 1 + R.flyer_hp_per_gravity * (g - 3);
          spd *= (1 + R.flyer_speed_per_gravity * (g - 3)) * (1 + R.flyer_speed_per_atmosphere * (a - 3));
          upkeep += 0.3 + 0.15 * (g - 1);
          if (g >= 4) notes.push("heavy_air"); else if (g <= 2) notes.push("light_air");
        }
      }
      spd -= 0.1 * d.size * Math.max(0, g - 3);
      armour = Math.max(0, armour + R.armour_per_high_gravity * d.armour * (g - 3));
      if (range >= C.RANGED_MIN) range *= 1 + R.range_per_low_gravity * (3 - g);
      let flank = false;
      if (move === "aquatic") {
        if (wa <= 2) {
          let p = wa <= 1 ? [0.35, 0.6, 0.7] : [0.7, 0.85, 0.85];
          if (d.adaptation === "aquatic") { p = p.map(x => (1 + x) / 2); notes.push("amphibious"); }
          spd *= p[0]; hp *= p[1]; dmg *= p[2]; notes.push("dry");
        } else if (wa >= 4) { spd *= 1.2; flank = true; notes.push("wet"); }
      } else if (d.adaptation === "aquatic" && wa >= 4 && move === "ground") { flank = true; spd *= 1.05; }
      upkeep *= 1 - 0.25 * d.efficiency;
      return { template: d.template, move, hp, damage: dmg, range, speed: Math.max(0.5, spd),
        interval: t.attack_interval, armour, cost, slots, innate: t.innate, ability: d.ability,
        adaptation: d.adaptation, upkeep, toxin, flank, notes, ranged: range >= C.RANGED_MIN, resolved: d };
    }

    function armySize(designs, w, mult) {
      const stats = designs.map(d => derive(d, w));
      const biomass = (R.biomass_base + R.biomass_per_water_band * w.water) * (mult || 1);
      const tot = designs.reduce((s, d) => s + species(d).share, 0);
      let counts = designs.map((d, i) => Math.max(1, Math.floor(biomass * species(d).share / tot / stats[i].cost)));
      const used = counts.reduce((s, c, i) => s + c * T[designs[i].template].supply, 0);
      if (used > R.unit_cap) { const k = R.unit_cap / used; counts = counts.map(c => Math.max(1, Math.floor(c * k))); }
      const demand = counts.reduce((s, c, i) => s + c * stats[i].upkeep, 0);
      const supply = R.energy_supply_per_band * w.energy;
      return { stats, counts, energy: demand > 0 ? Math.min(1, supply / demand) : 1 };
    }

    function raceSpeed(designs, w) {
      const { stats, counts } = armySize(designs, w);
      let num = 0, den = 0;
      stats.forEach((s, i) => {
        if (s.speed > 1.5) {
          const v = s.speed * (s.move === "burrow" ? C.BURROW_SPEED : 1), wt = counts[i] * s.cost;
          num += v * wt; den += wt;
        }
      });
      return den ? num / den : 0;
    }

    const alive = g => g.hp <= 1e-9 ? 0 : Math.ceil(g.hp / g.s.hp - 1e-9);
    const flanker = g => g.s.move === "air" || g.s.flank || g.hidden;
    const value = g => Math.max(0, g.hp) / g.s.hp * g.s.cost;

    function pickTarget(g, enemies, r, cur) {
      let best = null, bs = 1e18;
      for (const e of enemies) {
        if (!alive(e) || e.hidden) continue;
        let sc = Math.abs(g.x - e.x);
        if (g.s.innate === "anti_air" && e.s.move === "air") sc -= 15;
        if (!g.s.ranged && g.s.move !== "air" && e.s.move === "air") sc += 10;
        if (g.s.innate === "area" || g.s.ability === "area_burst") sc -= alive(e) * 0.5;
        if ((flanker(g) || g.s.move === "burrow") && (e.s.ranged || e.s.innate === "healer")) sc -= C.DIVE_BONUS;
        if (e === cur) sc -= C.STICKY;
        sc += r.uniform(0, 1);
        if (sc < bs) { best = e; bs = sc; }
      }
      return best;
    }

    function damageTo(g, t, now, choke, r) {
      const s = g.s, ts = t.s, melee = !s.ranged;
      let n = alive(g);
      if (melee && s.move !== "air" && ts.move !== "air") {
        let cap = alive(t) * ts.slots;
        if (choke && !flanker(g)) cap = Math.min(cap, C.CHOKE_FRONT);
        n = Math.min(n, cap);
      }
      if (n <= 0) return 0;
      let d = s.damage * r.uniform(0.85, 1.15);
      const since = g.contact !== null ? now - g.contact : 0;
      let fs = 1;
      if (s.innate === "charge" && since < 2) fs = Math.max(fs, 1.8);
      if (s.innate === "ambush" && since < 2) fs = Math.max(fs, 1.6);
      if (s.ability === "ambush" && since < 3) fs = Math.max(fs, 1.5);
      d *= fs;
      if (s.innate === "anti_air" && ts.move === "air") d *= 1.5;
      if (melee && s.move !== "air" && ts.move === "air") d *= 0.5;
      let pierce = 1;
      if (s.innate === "pack" || s.ability === "pack_hunt") {
        d *= 1 + Math.min(0.4, 0.05 * Math.floor(n / 2));
        pierce = s.innate === "pack" ? 0.25 : 0.5;
      }
      let hit = Math.max(C.MIN_DAMAGE_SHARE * d, d - ts.armour * pierce);
      if (s.innate === "area") hit *= C.AREA_BASE * (1 + C.AREA_SPLASH * (Math.min(alive(t), 5) - 1));
      else if (s.ability === "area_burst") hit *= 1 + C.AREA_BURST * g.energy * (Math.min(alive(t), 5) - 1);
      let total = n * hit;
      if (s.ability === "toxin") total += n * d * C.TOXIN * s.toxin * g.energy;
      total *= C.DT / s.interval;
      if (ts.ability === "shell") total *= 1 - C.SHELL * t.energy;
      return total;
    }

    /* Battle as a step-by-step object so the page can animate it. */
    function battle(designsA, designsB, w, seed) {
      const r = rng(seed);
      const choke = r.random() < C.CHOKE_CHANCE;
      const form = [0, 1].map(() => Math.max(0.5, r.gauss(1, C.EXECUTION_SIGMA)));
      const gap = raceSpeed(designsA, w) - raceSpeed(designsB, w);
      const bonus = C.SITE_RACE_MAX * Math.min(1, Math.abs(gap) / C.SITE_RACE_SPEED_GAP);
      const mult = gap > 0 ? [1 + bonus, 1] : [1, 1 + bonus];
      const armies = [designsA, designsB].map((ds, side) => {
        const { stats, counts, energy } = armySize(ds, w, mult[side]);
        return stats.map((s, i) => ({
          side, idx: i, s, count0: counts[i], hp: counts[i] * s.hp,
          x: (side ? C.START_GAP : 0) + r.uniform(-2, 2) + (side ? 1 : -1) * (s.ranged ? 2 : 0),
          energy, hidden: s.move === "burrow", contact: null, target: null, dealt: 0, healed: 0, flash: 0,
        }));
      });
      const v0 = armies.map(a => a.reduce((s, g) => s + value(g), 0));
      const st = { armies, now: 0, done: false, choke, form, mult, events: [], winner: undefined };

      st.step = function () {
        if (st.done) return;
        const over = !armies[0].some(alive) || !armies[1].some(alive) || st.now >= C.MAX_TIME;
        if (over) return finish();
        const incoming = new Map();
        // phase 1: all groups pick targets, then all move from the same start-of-tick positions,
        // so neither side reacts to the other's move first
        const sx = new Map();
        for (const a of armies) for (const g of a) { g.flash = 0; sx.set(g, g.x); }
        for (const side of [0, 1]) for (const g of armies[side])
          if (alive(g)) g.target = pickTarget(g, armies[1 - side], r, g.target);
        const moved = new Map();
        for (const side of [0, 1]) for (const g of armies[side]) {
          if (!alive(g)) continue;
          const t = g.target; let x = sx.get(g);
          if (!t) { moved.set(g, x + (side ? -1 : 1) * g.s.speed * C.DT); continue; }
          let speed = g.s.speed * (g.hidden ? C.BURROW_SPEED : 1);
          if (g.s.ranged && !t.s.ranged) speed *= C.RANGED_ADVANCE;
          const tx = sx.get(t), dist = Math.abs(x - tx);
          if (dist > g.s.range) {
            const room = !t.s.ranged && t.target === g ? (dist - g.s.range) / 2 : dist - g.s.range;
            const stp = Math.min(speed * C.DT, room);
            x += tx > x ? stp : -stp;
          }
          moved.set(g, x);
        }
        for (const [g, x] of moved) g.x = x;
        // phase 2: everyone in range attacks; damage lands at the end of the tick
        for (const side of [0, 1]) for (const g of armies[side]) {
          const t = g.target;
          if (!alive(g) || !t) continue;
          if (Math.abs(g.x - t.x) <= g.s.range + 0.5) {
            if (g.contact === null) { g.contact = st.now; st.events.push({ t: st.now, side, idx: g.idx, kind: "contact" }); }
            const dmg = damageTo(g, t, st.now, choke, r) * form[side];
            g.dealt += dmg; g.flash = dmg;
            incoming.set(t, (incoming.get(t) || 0) + dmg);
            if (g.hidden) st.events.push({ t: st.now, side, idx: g.idx, kind: "surface" });
            g.hidden = false;
          }
        }
        for (const side of [0, 1]) for (const g of armies[side])
          if (g.hidden && armies[1 - side].some(e => alive(e) && Math.abs(e.x - g.x) <= C.DETECT_RANGE)) g.hidden = false;
        for (const a of armies) for (const g of a) g.healed = 0;
        for (const side of [0, 1]) for (const g of armies[side]) {
          if (!alive(g)) continue;
          if (g.s.ability === "regenerate")
            g.hp = Math.min(alive(g) * g.s.hp, g.hp + 0.015 * g.s.hp * alive(g) * g.energy * C.DT);
          if (g.s.innate === "healer") {
            let pool = C.HEAL_PER_GRAZER * alive(g) * (0.5 + 0.5 * g.energy) * C.DT;
            const hurt = armies[side].filter(a => alive(a) && Math.abs(a.x - g.x) <= 4)
              .sort((p, q) => (p.hp - alive(p) * p.s.hp) - (q.hp - alive(q) * q.s.hp));
            for (const a of hurt) {
              const room = Math.min(alive(a) * a.s.hp - a.hp, C.HEAL_CAP_SHARE * alive(a) * a.s.hp * C.DT - a.healed);
              const amt = Math.max(0, Math.min(pool, room));
              a.hp += amt; a.healed += amt; pool -= amt;
              if (pool <= 0) break;
            }
          }
        }
        for (const [g, dmg] of incoming) {
          const before = alive(g);
          g.hp -= dmg;
          if (before && !alive(g)) st.events.push({ t: st.now, side: g.side, idx: g.idx, kind: "wiped" });
        }
        st.now += C.DT;
      };

      function finish() {
        const v = armies.map(a => a.reduce((s, g) => s + value(g), 0));
        st.frac = [v[0] / v0[0], v[1] / v0[1]];
        st.winner = Math.abs(st.frac[0] - st.frac[1]) < 0.02 ? null : (st.frac[0] > st.frac[1] ? 0 : 1);
        st.done = true;
      }

      st.run = function () { while (!st.done) st.step(); return st; };
      return st;
    }

    function winRate(a, b, w, reps, seed0) {
      let s = 0;
      for (let i = 0; i < reps; i++) {
        if (i % 2 === 0) { const r = battle(a, b, w, (seed0 || 0) + i).run(); s += r.winner === 0 ? 1 : r.winner === null ? 0.5 : 0; }
        else { const r = battle(b, a, w, (seed0 || 0) + i).run(); s += r.winner === 1 ? 1 : r.winner === null ? 0.5 : 0; }
      }
      return s / reps;
    }

    return { derive, armySize, geneCost, maxLevel, battle, winRate, alive, species, TRAITS, LEVEL_COST };
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { make };
  else root.OtherwiseSim = { make };
})(typeof self !== "undefined" ? self : this);
