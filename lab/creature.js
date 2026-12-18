/* OTHERWISE Gene Lab: draws a species as an SVG creature from its design.
   Version 2: each body plan has its own hand-drawn silhouette (outlined, lit from the top left, with glowing
   markings), and every trait, adaptation, ability and cosmetic part still changes the drawing
   (GDD §5.1 parts, §10.4 visible upgrades, D9 low text). Legendary warriors (d.legend) get gold trim,
   crystals and an aura. Creature faces right, ground line at y = 40, viewBox -64 -66 128 120. */
(function (root) {
  "use strict";
  const GROUND = 40;
  let uid = 0;
  const HUES = [168, 200, 275, 32, 345, 95];

  /* Each plan is drawn in local coordinates. Legged plans have the hip line at y = 0 and are lifted by the leg length.
     spine: points along the back (for plates, fur, markings); hips: leg roots; eye: [x, y, r]; tip: tail tip. */
  const PLANS = {
    charger: { len: 22, lw: 5.5,
      body: "M-30 -4C-35 -17 -20 -26 -4 -24C9 -23 19 -29 28 -23C35 -18 37 -10 32 -4C23 2 -20 4 -30 -4Z",
      head: "M27 -20C33 -33 48 -34 56 -27L62 -22C56 -17 45 -15 33 -13Z",
      tail: "M-29 -9C-43 -11 -53 -21 -61 -32C-54 -17 -43 -3 -27 0Z",
      detail: (c) => `<path d="M42 -31C48 -46 61 -46 67 -35C59 -39 51 -37 47 -28Z" fill="${c.bone}" stroke="${c.line}" stroke-width="1.4"/><path d="M50 -21h9" stroke="${c.line}" stroke-width="1.5" stroke-linecap="round"/>`,
      spine: [[-24, -20], [-12, -24], [0, -24], [12, -26], [24, -24]], hips: [-20, 22], eye: [47, -26, 3.4], tip: [-60, -31], mouth: [60, -21] },
    crawler: { len: 9, lw: 6.5, legs3: true,
      body: "M-40 0C-43 -21 -20 -33 4 -33C27 -33 43 -21 42 -4C42 3 -38 4 -40 0Z",
      head: "M34 -11C45 -18 57 -11 57 -2C52 4 40 4 33 0Z",
      tail: "M-37 -7L-53 -12L-49 -1Z",
      detail: (c) => `<path d="M-24 -27C-27 -14 -27 -4 -25 1M-8 -32C-10 -18 -10 -6 -9 2M8 -32C9 -18 9 -6 8 2M24 -27C27 -14 27 -4 25 1" stroke="${c.line}" stroke-width="1.6" fill="none" opacity=".75"/><path d="M55 -3l7 -3l-3 6zM55 1l6 3l-6 1z" fill="${c.bone}" stroke="${c.line}"/>`,
      spine: [[-30, -22], [-15, -30], [0, -33], [15, -32], [30, -25]], hips: [-26, 0, 26], eye: [48, -8, 3], tip: [-53, -12], mouth: [57, -1] },
    skitter: { len: 20, lw: 2.6, spider: true,
      body: "M-26 -8C-27 -18 -12 -22 -2 -18C6 -22 16 -20 16 -12C16 -6 6 -3 -2 -5C-10 -1 -25 -1 -26 -8Z",
      head: "M13 -19L26 -22L22 -11L14 -11Z",
      tail: "M-25 -9L-33 -12L-30 -5Z",
      detail: (c) => `<path d="M16 -16L27 -34L33 -19L28 -23Z" fill="${c.bone}" stroke="${c.line}" stroke-width="1.3"/><path d="M20 -20L29 -32" stroke="${c.line}" stroke-width="1"/>`,
      spine: [[-18, -16], [-8, -18], [2, -19], [10, -19]], hips: [-12, -2, 8], eye: [21, -18, 2.4], tip: [-33, -12], mouth: [25, -14] },
    glider: { fly: true, ty: 2,
      body: "M-26 -2C-18 -11 10 -13 24 -9C31 -7 33 -2 29 0C10 4 -16 4 -26 -2Z",
      head: "M24 -9C32 -13 40 -10 44 -5L36 -1C32 0 27 0 25 -1Z",
      tail: "M-25 -3C-40 -1 -52 6 -63 3L-58 -3C-48 -1 -38 -5 -25 0Z",
      far: (c) => `<path d="M-2 -6C-2 -30 -16 -48 -40 -54C-31 -42 -26 -26 -14 -3Z" fill="${c.dark}" stroke="${c.line}" stroke-width="1.4"/>`,
      near: (c) => `<path d="M6 -6C6 -32 -8 -50 -34 -58C-25 -44 -20 -30 -12 -4C-4 -1 2 -2 6 -6Z" fill="url(#${c.id}m)" stroke="${c.line}" stroke-width="1.6"/><path d="M4 -8C0 -28 -10 -42 -28 -52M2 -6C-4 -22 -10 -32 -20 -40" stroke="${c.line}" stroke-width="1.1" fill="none" opacity=".6"/>`,
      spine: [[-16, -6], [-4, -10], [8, -11], [18, -10]], hips: [], eye: [34, -7, 2.6], tip: [-62, 0], mouth: [43, -4] },
    diver: { swim: true, ty: 18,
      body: "M-34 0C-26 -12 0 -16 24 -12C38 -10 46 -4 48 0C40 6 20 10 -4 8C-20 7 -30 4 -34 0Z",
      head: "M30 -10C40 -10 47 -5 49 0C44 4 38 6 31 6Z",
      tail: "M-32 0L-52 -18C-46 -5 -46 5 -52 18Z",
      far: (c) => `<path d="M8 4C4 12 -2 18 -10 22C-6 14 -4 8 -2 4Z" fill="${c.dark}" stroke="${c.line}" stroke-width="1.2"/>`,
      near: (c) => `<path d="M14 5C10 14 2 20 -8 24C-2 15 0 9 2 5Z" fill="${c.mid}" stroke="${c.line}" stroke-width="1.4"/>`,
      detail: (c) => `<path d="M-4 -14L4 -30L14 -13Z" fill="${c.mid}" stroke="${c.line}" stroke-width="1.4"/><path d="M38 3l2 -3l2 3l2 -3l2 3" stroke="#fff" stroke-width="1.1" fill="none"/>`,
      spine: [[-20, -9], [-6, -13], [8, -14], [22, -12]], hips: [], eye: [39, -4, 2.6], tip: [-52, 0], mouth: [47, 1] },
    rooted: { pivot: 40, headFirst: true,
      body: "M-26 -12C-28 -34 -10 -46 4 -44C20 -44 30 -30 26 -12C20 -4 -20 -4 -26 -12Z",
      head: "M-13 40C-11 20 -9 2 -7 -8L7 -8C9 2 11 20 13 40Z",
      tail: "M-12 38C-24 36 -32 40 -40 41L-8 41ZM12 38C24 36 32 40 40 41L8 41Z",
      detail: (c) => `<path d="M20 -26L40 -34L42 -28L22 -20Z" fill="${c.dark}" stroke="${c.line}" stroke-width="1.4"/><circle cx="41" cy="-31" r="3.4" fill="${c.glow}"/>` +
        [[-16, -36], [-4, -46], [9, -45], [20, -36]].map(([x, y], i) => `<path d="M${x - 3} ${y + 4}L${x + i - 1} ${y - 11}L${x + 3} ${y + 4}Z" fill="${c.crystal}" stroke="${c.line}" stroke-width="1"/>`).join(""),
      spine: [[-18, -30], [-8, -40], [4, -44], [16, -38]], hips: [], eye: [10, -22, 3.4], tip: [-40, 41], mouth: [42, -31] },
    burrower: { pivot: 40,
      body: "M-34 40C-36 20 -18 10 2 10C20 10 34 22 34 40Z",
      head: "M28 24C36 18 46 22 48 30C46 36 38 38 30 36Z",
      tail: "M-28 26C-46 8 -40 -12 -22 -14L-18 -8C-30 -6 -34 10 -22 28Z",
      detail: (c) => `<path d="M-22 -14L-15 -22L-17 -10Z" fill="${c.toxin || c.bone}" stroke="${c.line}"/><path d="M44 26C54 18 62 24 60 32L54 30L56 36C50 38 46 34 44 30Z" fill="${c.bone}" stroke="${c.line}" stroke-width="1.3"/>`,
      spine: [[-20, 16], [-6, 11], [8, 11], [22, 16]], hips: [], eye: [38, 25, 2.8], tip: [-17, -22], mouth: [48, 32] },
    grazer: { len: 24, lw: 4.2,
      body: "M-28 -4C-31 -18 -16 -24 0 -22C14 -22 26 -21 28 -10C28 -2 -20 2 -28 -4Z",
      head: "M17 -18C23 -34 27 -45 33 -51L41 -48C35 -39 31 -26 28 -12ZM31 -53C37 -59 48 -57 53 -50C49 -45 40 -44 33 -46Z",
      tail: "M-27 -12C-35 -16 -38 -10 -36 -4C-33 -7 -30 -8 -27 -6Z",
      detail: (c) => `<path d="M36 -56C34 -64 28 -66 24 -64M36 -56C38 -64 44 -66 46 -62M30 -62l-4 -4M42 -63l3 -4" stroke="${c.heal}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
        [[-12, -22], [-2, -23], [8, -23]].map(([x, y]) => `<path d="M${x} ${y}q-5 -12 3 -18q4 10 -3 18" fill="${c.heal}" opacity=".9"/>`).join(""),
      spine: [[-20, -18], [-8, -22], [4, -22], [16, -20]], hips: [-20, 20], eye: [44, -52, 2.6], tip: [-36, -10], mouth: [52, -49] },
    spitter: { len: 14, lw: 4.4,
      body: "M-28 -2C-30 -14 -14 -20 2 -18C16 -17 24 -14 26 -6C26 0 -20 2 -28 -2Z",
      head: "M17 -12C24 -22 28 -26 34 -29L38 -24C32 -20 28 -14 24 -8ZM32 -33C40 -37 50 -33 52 -27C46 -22 38 -22 32 -24Z",
      tail: "M-27 -6C-42 -6 -52 -2 -60 6C-48 2 -38 2 -26 1Z",
      detail: (c) => `<ellipse cx="40" cy="-19" rx="6" ry="4.5" fill="${c.glow}" stroke="${c.line}" stroke-width="1.2"/>` +
        [[-14, -18], [-4, -19], [6, -18]].map(([x, y]) => `<path d="M${x} ${y}v-6" stroke="${c.line}" stroke-width="3"/><circle cx="${x}" cy="${y - 8}" r="3.2" fill="${c.glow}" stroke="${c.line}" stroke-width="1"/>`).join(""),
      spine: [[-18, -14], [-6, -18], [6, -18], [16, -15]], hips: [-18, 16], eye: [42, -30, 2.8], tip: [-60, 6], mouth: [52, -27] },
    spore: { len: 8, lw: 6.5, legs3: true,
      body: "M-30 -10C-32 -34 -10 -44 4 -44C22 -44 34 -32 30 -10C24 -4 -24 -4 -30 -10Z",
      head: "M-14 -8L-12 1L12 1L14 -8Z",
      tail: "M-26 -9C-27 -2 -28 4 -26 10M-14 -6C-15 0 -15 6 -13 12M18 -6C19 0 19 6 17 12M28 -9C29 -2 30 4 28 10",
      tailStroke: true,
      detail: (c) => `<path d="M-24 -10C-18 -14 18 -14 24 -10" stroke="${c.line}" stroke-width="1.2" fill="none" opacity=".6"/>` +
        [[-18, -36], [-4, -44], [10, -42], [22, -32], [2, -30], [-10, -26], [16, -22]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i < 4 ? 4.2 : 3}" fill="${c.glow}" stroke="${c.line}" stroke-width="1"/><circle cx="${x - 1.2}" cy="${y - 1.2}" r="1.2" fill="#fff" opacity=".75"/>`).join(""),
      spine: [[-20, -32], [-8, -42], [6, -43], [18, -36]], hips: [-14, 0, 14], eye: [6, -4, 2.4], tip: [-26, 10], mouth: [12, 0] },
  };

  /* Legendary warriors: fixed look extras (the stats stay a normal design inside a bigger budget). */
  const LEGEND_LOOK = {
    aurelion: { gold: "#f6cf62", crown: true },
    nyxara: { gold: "#d9c2ff", stars: true },
    thalassor: { gold: "#7ff3ff", crown: true },
    sylvara: { gold: "#f9e7a1", stars: true },
  };

  const f = n => Math.round(n * 10) / 10;

  function svg(d, opt = {}) {
    const id = "c" + (++uid);
    const pl = PLANS[d.template] || PLANS.charger;
    const hue = d.hue != null ? d.hue : HUES[0];
    const leg = d.legend ? LEGEND_LOOK[d.legend] : null;
    const c = {
      id, line: `hsl(${hue} 45% 9%)`, dark: `hsl(${hue} 42% 22%)`, mid: `hsl(${hue} 52% 40%)`, light: `hsl(${hue} 62% 62%)`,
      glow: leg ? leg.gold : `hsl(${(hue + 150) % 360} 95% 66%)`, bone: leg ? leg.gold : "#e6dfc7", crystal: leg ? leg.gold : "#bff3ff",
      heal: "#7dffb0", toxin: d.ability === "toxin" ? "#c35cff" : null,
    };
    const sp = d.speed || 0, du = d.durability || 0, arm = d.armour || 0, size = d.size || 0;
    const sx = 1 + 0.03 * du, sy = (1 + 0.07 * du) * (1 - 0.04 * sp);
    const L = pl.len ? pl.len * (1 + 0.16 * sp) : 0;
    const pivot = pl.pivot || 0, ty = pl.len ? GROUND - L : (pl.ty || 0);
    const P = ([x, y]) => [x * sx, pivot + (y - pivot) * sy + ty];
    const T = `translate(0 ${f(ty)}) translate(0 ${pivot}) scale(${f(sx * 100) / 100} ${f(sy * 100) / 100}) translate(0 ${-pivot})`;
    const out = [], add = s => out.push(s);
    const fill = `url(#${id}g)`;
    const stroke = `stroke="${c.line}" stroke-width="1.8" stroke-linejoin="round"`;

    // ---- behind ----
    const low = pl.fly ? 0.65 : 1.1;
    if (!pl.swim) add(`<ellipse cx="0" cy="${GROUND + 2}" rx="${f(34 * low * sx)}" ry="${pl.fly ? 3 : 5}" fill="#000" opacity="${pl.fly ? 0.18 : 0.32}"/>`);
    if (leg) add(`<ellipse cx="0" cy="${f(P([0, (pl.spine[1] || [0, 0])[1]])[1] + 8)}" rx="58" ry="50" fill="url(#${id}l)"/>`);
    if (d.ability === "regenerate") add(`<ellipse cx="0" cy="${f(P(pl.spine[1])[1] + 12)}" rx="54" ry="40" fill="url(#${id}r)"/>`);
    if (d.ability === "pack_hunt") for (const [dx, k] of [[-34, 0.5], [-22, 0.64]])
      add(`<g opacity=".4" transform="translate(${dx} ${f(GROUND * (1 - k))}) scale(${k})"><g transform="${T}"><path d="${pl.body}" fill="${c.dark}"/><path d="${pl.head}" fill="${c.dark}"/></g></g>`);
    if (pl.swim) add(`<rect x="-64" y="${GROUND - 30}" width="128" height="50" fill="url(#${id}w)"/>`);
    for (let i = 0; i < sp; i++) {
      const [x, y] = P(pl.spine[0]);
      add(`<path d="M${f(x - 12 - i * 4)} ${f(y + 6 + i * 6)} h${-16 + i * 3}" stroke="${c.glow}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`);
    }

    // ---- legs ----
    const hipY = 0, footY = GROUND;
    const legPath = (hx, far) => {
      const [x, y] = P([hx, hipY - 2]), Lr = footY - y, o = far ? 6 : 0;
      if (pl.spider) return `M${f(x + o)} ${f(y)} L${f(x + o + Lr * 0.45)} ${f(y - Lr * 0.55)} L${f(x + o + Lr * 0.8)} ${footY}`;
      return `M${f(x + o)} ${f(y)} L${f(x + o + Lr * 0.28)} ${f(y + Lr * 0.42)} L${f(x + o - Lr * 0.12)} ${f(y + Lr * 0.8)} L${f(x + o + Lr * 0.12)} ${footY}`;
    };
    const lw = (pl.lw || 4) * (1 - 0.08 * sp) * (1 + 0.1 * du);
    const drawLegs = far => (pl.hips || []).forEach(hx => {
      const p = legPath(hx, far);
      add(`<path d="${p}" stroke="${c.line}" stroke-width="${f(lw + 3)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
      add(`<path d="${p}" stroke="${far ? c.dark : c.mid}" stroke-width="${f(lw)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
      if (!pl.spider) { const fx = Number(p.split(" ").slice(-2)[0].replace("L", "")); add(`<path d="M${f(fx - 1)} ${footY - 1}l6 1l-6 1z" fill="${c.bone}"/>`); }
      if (pl.spider && !far) { const [x] = P([hx, 0]); const q = `M${f(x - 2 + (far ? 6 : 0))} ${f(P([hx, -2])[1])} L${f(x - 12)} ${f(P([hx, -2])[1] - 10)} L${f(x - 18)} ${footY}`;
        add(`<path d="${q}" stroke="${c.line}" stroke-width="${f(lw + 3)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${q}" stroke="${far ? c.dark : c.mid}" stroke-width="${f(lw)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`); }
    });
    drawLegs(true);
    if (pl.far) add(`<g transform="${T}">${pl.far(c)}</g>`);

    // ---- body (tail, torso, head) with outline and light ----
    const tailAttr = pl.tailStroke ? `fill="none" stroke="${c.mid}" stroke-width="3.2" stroke-linecap="round"` : `fill="${c.mid}" ${stroke}`;
    add(`<g transform="${T}">`);
    if (pl.tailStroke) add(`<path d="${pl.tail}" fill="none" stroke="${c.line}" stroke-width="5.6" stroke-linecap="round"/>`);
    add(`<path d="${pl.tail}" ${tailAttr}/>`);
    const parts = pl.headFirst ? [pl.head, pl.body] : [pl.body, pl.head];
    parts.forEach(p => add(`<path d="${p}" fill="${fill}" ${stroke}/>`));
    add(`<clipPath id="${id}k"><path d="${pl.body}"/><path d="${pl.head}"/></clipPath>`);
    const clip = `clip-path="url(#${id}k)"`;
    add(`<g ${clip}>`);
    // lower shadow plane
    const ys = pl.spine.map(p => p[1]), top = Math.min(...ys);
    add(`<rect x="-70" y="${f(top + 22)}" width="140" height="80" fill="#000" opacity=".26"/>`);
    // pattern
    if (d.pattern === "spots") pl.spine.forEach(([x, y], i) => add(`<circle cx="${x + 2}" cy="${y + 8 + (i % 2) * 5}" r="${2.4 + (i % 3)}" fill="${c.dark}" opacity=".6"/>`));
    if (d.pattern === "stripes") pl.spine.forEach(([x, y]) => add(`<path d="M${x + 3} ${y - 2}l-5 18" stroke="${c.dark}" stroke-width="3.4" opacity=".55"/>`));
    if (d.ability === "ambush") pl.spine.forEach(([x, y], i) => add(`<path d="M${x - 4} ${y}q6 8 -1 16" stroke="#3a5a2a" stroke-width="5" fill="none" opacity="${i % 2 ? 0.6 : 0.45}"/>`));
    add(`</g>`);
    // glowing marking line along the body (the creature's "signature")
    const mk = pl.spine.map(([x, y]) => [x, y + 9]);
    add(`<path d="M${mk.map(p => p.join(" ")).join(" L")}" stroke="${c.glow}" stroke-width="${leg ? 2.4 : 1.6}" fill="none" stroke-linecap="round" opacity=".85" ${clip}/>`);
    // rim light along the back
    add(`<path d="M${pl.spine.map(([x, y]) => `${x} ${y + 1.6}`).join(" L")}" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".35" ${clip}/>`);
    if (pl.detail) add(pl.detail(c));
    add(`</g>`);

    // ---- traits on top (screen coordinates so they keep their shape) ----
    const S = pl.spine.map(P);
    const eff = d.efficiency || 0;
    for (let i = 0; i < eff * 3; i++) {
      const a = S[i % S.length], b = S[(i + 1) % S.length], k = ((i * 0.37) % 1);
      add(`<circle cx="${f(a[0] + (b[0] - a[0]) * k)}" cy="${f(a[1] + 13 + (i % 2) * 4)}" r="1.8" fill="${c.glow}"/>`);
    }
    if (d.adaptation === "heat") S.slice(1, 4).forEach(([x, y]) => add(`<rect x="${f(x - 1.6)}" y="${f(y + 8)}" width="3.2" height="9" rx="1.6" fill="#ff8a3d" stroke="${c.line}" stroke-width=".8"/>`));
    if (d.adaptation === "aquatic") { const [x, y] = P(pl.eye); for (let i = 0; i < 3; i++) add(`<path d="M${f(x - 8 - i * 3.5)} ${f(y + 1)} q-2.5 4 0 8" stroke="${c.line}" stroke-width="1.6" fill="none"/>`); }
    if (d.ability === "shell") {
      const a = S[0], b = S[S.length - 1], m = S[Math.floor(S.length / 2)];
      add(`<path d="M${f(a[0] - 6)} ${f(a[1] + 8)} Q${f(m[0])} ${f(m[1] - 26)} ${f(b[0] + 6)} ${f(b[1] + 8)} Z" fill="${c.bone}" stroke="${c.line}" stroke-width="1.8"/><path d="M${f(m[0] - 8)} ${f(m[1] + 6)} L${f(m[0] - 5)} ${f(m[1] - 10)} M${f(m[0] + 8)} ${f(m[1] + 6)} L${f(m[0] + 6)} ${f(m[1] - 10)}" stroke="${c.line}" stroke-width="1.2" opacity=".6"/>`);
    }
    for (let i = 0; i < arm * 2; i++) {
      const t = (i + 0.5) / (arm * 2) * (S.length - 1), j = Math.min(S.length - 2, Math.floor(t)), k = t - j;
      const x = S[j][0] + (S[j + 1][0] - S[j][0]) * k, y = S[j][1] + (S[j + 1][1] - S[j][1]) * k;
      add(`<path d="M${f(x - 5.5)} ${f(y + 3)} L${f(x + 1)} ${f(y - 8 - arm * 1.5)} L${f(x + 5.5)} ${f(y + 3)} Z" fill="${c.bone}" stroke="${c.line}" stroke-width="1.4" stroke-linejoin="round"/>`);
    }
    if (d.adaptation === "cold") for (let i = 0; i < 8; i++) {
      const t = i / 7 * (S.length - 1), j = Math.min(S.length - 2, Math.floor(t)), k = t - j;
      const x = S[j][0] + (S[j + 1][0] - S[j][0]) * k, y = S[j][1] + (S[j + 1][1] - S[j][1]) * k;
      add(`<path d="M${f(x - 3)} ${f(y + 2)} L${f(x - 1)} ${f(y - 7)} L${f(x + 3)} ${f(y + 2)}" fill="#eef8ff" stroke="#9fc4dc" stroke-width="1"/>`);
    }
    if (d.adaptation === "thin_air") S.slice(1, 4).forEach(([x, y], i) => add(`<circle cx="${f(x)}" cy="${f(y - 5 - i % 2 * 2)}" r="${6 + (i % 2) * 2}" fill="#c4ecff" opacity=".5" stroke="#fff" stroke-width="1"/>`));
    if (d.adaptation === "aquatic" && !pl.swim) { const [x, y] = S[1]; add(`<path d="M${f(x - 9)} ${f(y + 2)} Q${f(x - 2)} ${f(y - 16)} ${f(x + 9)} ${f(y + 2)} Z" fill="hsl(195 75% 55%)" stroke="${c.line}" stroke-width="1.2"/>`); }
    if (d.ability === "area_burst") S.forEach(([x, y]) => add(`<path d="M${f(x)} ${f(y)} L${f(x)} ${f(y - 11)}" stroke="#ffd84d" stroke-width="2.6" stroke-linecap="round"/><circle cx="${f(x)}" cy="${f(y - 12)}" r="2.6" fill="#fff3b0" stroke="${c.line}" stroke-width=".8"/>`));
    if (d.ability === "toxin") { const [x, y] = P(pl.tip); add(`<path d="M${f(x)} ${f(y)} l-5 -7 l9 2 z" fill="#c35cff" stroke="${c.line}"/><circle cx="${f(x - 2)}" cy="${f(y + 6)}" r="2" fill="#c35cff"/><circle cx="${f(x)}" cy="${f(y + 12)}" r="1.4" fill="#c35cff"/>`); }

    drawLegs(false);
    if (pl.near) add(`<g transform="${T}">${pl.near(c)}</g>`);

    // ---- face: eyes, crest ----
    const [ex, ey] = P(pl.eye), er = pl.eye[2] * (1 + 0.05 * du);
    if (d.crest === "horn") add(`<path d="M${f(ex - 4)} ${f(ey - er)} L${f(ex - 1)} ${f(ey - er - 13)} L${f(ex + 3)} ${f(ey - er)} Z" fill="${c.bone}" stroke="${c.line}" stroke-width="1.3"/>`);
    if (d.crest === "frill") add(`<path d="M${f(ex - 6)} ${f(ey + 2)} Q${f(ex - 20)} ${f(ey - 18)} ${f(ex - 2)} ${f(ey - 16)} Q${f(ex - 8)} ${f(ey - 8)} ${f(ex - 2)} ${f(ey - 4)} Z" fill="${c.glow}" stroke="${c.line}" stroke-width="1.2" opacity=".95"/>`);
    const n = d.eyes || 2, ec = d.ability === "ambush" ? "#ffe14d" : leg ? leg.gold : c.glow;
    add(`<path d="M${f(ex - er * 2.2 - (n - 1) * er * 1.5)} ${f(ey - er * 1.5)} L${f(ex + er * 1.6)} ${f(ey - er * 0.9)}" stroke="${c.line}" stroke-width="${f(Math.max(1.6, er * 0.7))}" stroke-linecap="round"/>`);
    for (let i = n - 1; i >= 0; i--) {
      const x = ex - i * er * 1.9, y = ey - (i % 2) * er * 0.5;
      add(`<g transform="rotate(-10 ${f(x)} ${f(y)})"><path d="M${f(x - er * 1.2)} ${f(y)} Q${f(x)} ${f(y - er * 1.1)} ${f(x + er * 1.2)} ${f(y)} Q${f(x)} ${f(y + er * 0.9)} ${f(x - er * 1.2)} ${f(y)} Z" fill="${ec}" stroke="${c.line}" stroke-width="1.1"/><ellipse cx="${f(x + er * 0.2)}" cy="${f(y)}" rx="${f(er * 0.22)}" ry="${f(er * 0.62)}" fill="#0a0a0a"/><circle cx="${f(x - er * 0.35)}" cy="${f(y - er * 0.25)}" r="${f(er * 0.18)}" fill="#fff" opacity=".9"/></g>`);
    }

    // ---- legendary extras ----
    if (leg) {
      const [hx, hy] = P(pl.eye);
      if (leg.crown) add(`<path d="M${f(hx - 9)} ${f(hy - 8)} L${f(hx - 7)} ${f(hy - 18)} L${f(hx - 3)} ${f(hy - 11)} L${f(hx)} ${f(hy - 21)} L${f(hx + 3)} ${f(hy - 11)} L${f(hx + 7)} ${f(hy - 18)} L${f(hx + 8)} ${f(hy - 8)} Z" fill="${leg.gold}" stroke="${c.line}" stroke-width="1.2"/>`);
      if (leg.stars) [[-44, -46], [36, -54], [-20, -58], [50, -14]].forEach(([x, y], i) => add(`<path d="M${x} ${y - 4}L${x + 1.2} ${y - 1.2}L${x + 4} ${y}L${x + 1.2} ${y + 1.2}L${x} ${y + 4}L${x - 1.2} ${y + 1.2}L${x - 4} ${y}L${x - 1.2} ${y - 1.2}Z" fill="${leg.gold}" opacity="${0.6 + (i % 2) * 0.3}"/>`));
      S.forEach(([x, y], i) => { if (i % 2 === 0) add(`<path d="M${f(x - 3)} ${f(y + 1)} L${f(x)} ${f(y - 9)} L${f(x + 3)} ${f(y + 1)} Z" fill="${leg.gold}" stroke="${c.line}" stroke-width="1"/>`); });
    }

    // ---- in front ----
    if (pl.pivot && d.template === "burrower") add(`<path d="M-60 ${GROUND + 4} Q-44 ${GROUND - 10} -26 ${GROUND - 2} Q0 ${GROUND + 6} 26 ${GROUND - 2} Q46 ${GROUND - 10} 62 ${GROUND + 4} Z" fill="#6b4a2c" stroke="#3a2715" stroke-width="1.4"/>`);
    if (pl.swim) add(`<path d="M-64 ${GROUND - 2} q8 -3 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" stroke="#bdf2ff" stroke-width="1.2" fill="none" opacity=".5"/>`);

    const defs = `<defs>
      <linearGradient id="${id}g" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${c.light}"/><stop offset=".55" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.dark}"/></linearGradient>
      <linearGradient id="${id}m" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.light}" stop-opacity=".85"/></linearGradient>
      <radialGradient id="${id}r"><stop offset=".55" stop-color="#5dff9a" stop-opacity="0"/><stop offset=".85" stop-color="#5dff9a" stop-opacity=".4"/><stop offset="1" stop-color="#5dff9a" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}l"><stop offset="0" stop-color="${leg ? leg.gold : "#fff"}" stop-opacity=".38"/><stop offset=".7" stop-color="${leg ? leg.gold : "#fff"}" stop-opacity=".08"/><stop offset="1" stop-color="${leg ? leg.gold : "#fff"}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb6d9" stop-opacity=".2"/><stop offset="1" stop-color="#1a5f8f" stop-opacity=".75"/></linearGradient>
    </defs>`;
    const scale = 1 + 0.1 * size;
    const inner = `<g transform="translate(-5 ${GROUND}) scale(${f(scale * 100) / 100}) translate(0 ${-GROUND})">${out.join("")}</g>`;
    const flip = opt.flip ? ` transform="scale(-1 1)"` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-72 -74 144 132"${opt.cls ? ` class="${opt.cls}"` : ""} role="img" aria-label="${opt.label || "yaratık"}">${defs}<g${flip}>${inner}</g></svg>`;
  }

  root.Creature = { svg, HUES, PLANS };
})(typeof self !== "undefined" ? self : this);
