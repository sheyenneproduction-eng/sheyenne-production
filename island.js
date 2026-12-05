// =====================================================================
//  THE ISLAND : a 16-bit RPG map seen from above (chosen on 3 December 2026).
//  45 x 28 tiles of 16 px (720 x 450, shown 2x). The HQ sits on a plateau with stairs,
//  businesses stand along the paths, Sheyenne's character waits at the crossroads.
//  Uses globals from index.html: all, LEVELS, esc, usd, dot, pctTxt, live, build, and BLD (buildings.js).
//  The previous version (side view with a mountain) is kept in maquettes/island-village-profil.js.
// =====================================================================
(() => {
  const cv = document.getElementById("islc"); if (!cv) return;
  const T = 16, W = 720, H = 450, NX = 45, NY = 28;
  cv.width = W; cv.height = H;
  const X = cv.getContext("2d");
  let ctx = X;
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const disc = (cx, cy, r, c) => { ctx.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); ctx.fillRect(Math.round(cx - w), Math.round(cy + j), w * 2 + 1, 1); } };
  const rnd = (i, j, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };

  /* ---------- tiles ---------- */
  const tile = {
    grass: (i, j) => { R(i * T, j * T, T, T, "#7CCB5C"); for (let k = 0; k < 3; k++) { const a = rnd(i, j, k); if (a > .5) R(i * T + Math.floor(a * 13), j * T + Math.floor(rnd(j, i, k) * 13), 2, 1, "#5FB04A"); } },
    tall: (i, j) => { R(i * T, j * T, T, T, "#4E9E3E"); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const bx = i * T + x * 8 + 1, by = j * T + y * 8 + 2; R(bx, by + 4, 6, 2, "#2F7A2E"); R(bx + 1, by + 1, 1, 4, "#8EE070"); R(bx + 3, by, 1, 5, "#8EE070"); R(bx + 5, by + 2, 1, 3, "#8EE070"); } },
    path: (i, j) => { R(i * T, j * T, T, T, "#E8D39A"); if (rnd(i, j) > .6) R(i * T + 4 + Math.floor(rnd(j, i) * 8), j * T + 5, 2, 1, "#CDB57A"); },
    sand: (i, j) => { R(i * T, j * T, T, T, "#F3E2A6"); if (rnd(i, j, 3) > .5) R(i * T + 6, j * T + 9, 1, 1, "#DCC584"); },
    water: (i, j, ph) => { R(i * T, j * T, T, T, "#3EA8E0"); if ((i + j + ph) % 3 === 0) { R(i * T + 3 + ph * 2, j * T + 5, 5, 1, "#8FD3F5"); R(i * T + 9 - ph * 2, j * T + 11, 4, 1, "#8FD3F5"); } },
    flower: (i, j) => { tile.grass(i, j); [[3, 4, "#FF6FB1"], [10, 3, "#FFFFFF"], [6, 10, "#FBC406"], [12, 11, "#FF6FB1"]].forEach(([a, b, c]) => { R(i * T + a, j * T + b, 2, 2, c); R(i * T + a, j * T + b + 2, 1, 1, "#3F8F34"); }); },
    ledge: (i, j) => { R(i * T, j * T, T, T, "#7CCB5C"); R(i * T, j * T + 10, T, 4, "#5A9A45"); R(i * T, j * T + 13, T, 3, "#3E7A34"); },
    plateau: (i, j) => { R(i * T, j * T, T, T, "#8BD86A"); if (rnd(i, j, 5) > .6) R(i * T + 5, j * T + 6, 2, 1, "#6CBE53"); },
    stairs: (i, j) => { R(i * T, j * T, T, T, "#C9B48A"); for (let y = 0; y < 4; y++) R(i * T + 2, j * T + y * 4 + 1, 12, 2, "#A8936A"); },
  };
  const tree = (i, j) => { const x = i * T, y = j * T; R(x + 13, y + 22, 6, 9, "#7A4A22"); disc(x + 16, y + 14, 13, "#2E7A34"); disc(x + 15, y + 12, 11, "#3E9A44"); disc(x + 11, y + 9, 5, "#5CBC5A"); R(x + 8, y + 6, 2, 2, "#8EE070"); };
  const palm = (i, j) => { const x = i * T, y = j * T; R(x + 14, y + 12, 4, 19, "#9A6332"); [[-12, 4], [12, 4], [-8, -6], [8, -6], [0, -9]].forEach(([a, b]) => { for (let t = 0; t <= 1; t += .1) R(x + 16 + a * t, y + 10 + b * t + 6 * t * t, 3, 3, "#3E9A44"); }); };
  const fence = (x0, x1, y) => { for (let x = x0; x < x1; x += 16) { R(x, y + 6, 16, 2, "#FFFFFF"); R(x + 2, y + 3, 2, 10, "#FFFFFF"); R(x + 10, y + 3, 2, 10, "#FFFFFF"); R(x, y + 11, 16, 1, "#B9C0C8"); } };
  const signpost = (x, y) => { R(x + 7, y + 8, 2, 8, "#7A4A22"); R(x + 2, y + 2, 12, 8, "#C98A3A"); R(x + 2, y + 9, 12, 1, "#7A4A22"); R(x + 4, y + 4, 8, 1, "#7A4A22"); R(x + 4, y + 6, 6, 1, "#7A4A22"); };
  // Sheyenne's character: a small explorer with a straw hat (original design)
  const hero = (x, y) => { y -= 22;
    R(x + 3, y + 1, 10, 3, "#E8C66A"); R(x + 1, y + 4, 14, 2, "#E8C66A"); R(x + 4, y + 6, 8, 6, "#F2C9A0"); R(x + 3, y + 6, 2, 8, "#5E3A1C"); R(x + 11, y + 6, 2, 8, "#5E3A1C");
    R(x + 6, y + 8, 1, 2, "#0E1030"); R(x + 9, y + 8, 1, 2, "#0E1030"); R(x + 4, y + 12, 8, 7, "#FF6FB1"); R(x + 3, y + 13, 1, 4, "#F2C9A0"); R(x + 12, y + 13, 1, 4, "#F2C9A0");
    R(x + 5, y + 19, 2, 3, "#0E1030"); R(x + 9, y + 19, 2, 3, "#0E1030"); R(x + 3, y + 22, 10, 1, "rgba(0,0,0,.25)"); };

  /* ---------- the map ---------- */
  const isWater = (i, j) => ((i - 22) / 23) ** 2 + ((j - 15) / 14.5) ** 2 > 1;
  const isSand = (i, j) => ((i - 22) / 21.5) ** 2 + ((j - 15) / 13) ** 2 > 1;
  const tall = (i, j) => (((i > 12 && i < 17) || (i > 28 && i < 32)) && j > 10 && j < 14) || (i > 2 && i < 6 && j > 20 && j < 24) || (i > 38 && i < 42 && j > 16 && j < 20);
  function ground(c, ph) {
    ctx = c;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      if (isWater(i, j)) tile.water(i, j, ph); else if (isSand(i, j)) tile.sand(i, j);
      else if (j >= 4 && j <= 8 && i >= 17 && i <= 27) tile.plateau(i, j);
      else if (j === 9 && i >= 17 && i <= 27) (i === 22 ? tile.stairs : tile.ledge)(i, j);
      else if (j === 16 && i >= 3 && i <= 42) tile.path(i, j);
      else if (i === 22 && j >= 10 && j <= 26) tile.path(i, j);
      else if (tall(i, j)) tile.tall(i, j);
      else if (rnd(i, j, 9) > .93) tile.flower(i, j); else tile.grass(i, j);
    }
    [[6, 4], [9, 3], [12, 4], [30, 3], [33, 4], [36, 5], [41, 9], [27, 23], [17, 24]].forEach(([i, j]) => tree(i, j));
    [[2, 18], [41, 13], [12, 24], [33, 25]].forEach(([i, j]) => palm(i, j));
  }

  /* ---------- where each business stands (bottom-centre, in px) ---------- */
  const SLOTS = {
    live: [[136, 240], [568, 240], [168, 336], [600, 328]],
    build: [[248, 318], [408, 318], [504, 334], [248, 382], [408, 382], [568, 392]],
    idea: [[72, 416], [640, 384], [200, 416], [328, 416], [460, 420]],
  };
  const used = { live: 0, build: 0, idea: 0 };
  const items = all.map((g, i) => [g, i])
    .sort((p, q) => p[0].status === "build" && q[0].status === "build" ? (q[0].lastActive || "").localeCompare(p[0].lastActive || "") || p[1] - q[1] : p[1] - q[1])
    .map(([g, i]) => { const st = g.status, slot = SLOTS[st] && SLOTS[st][used[st]++]; if (!slot) return null;
      const kind = st === "live" ? LEVELS[g.lv].id : st === "build" ? "construction" : "woodpile";
      const sub = st === "live" ? (g.known ? usd(g.revenue) + "/mo" : "") : st === "build" ? pctTxt(g) : "";
      return { i, st, kind, name: esc(g.name).toUpperCase(), sub, x: slot[0], y: slot[1] }; }).filter(Boolean);

  // two pre-drawn frames (the water moves), then buildings on top
  const frames = [0, 1].map(ph => { const c = document.createElement("canvas"); c.width = W; c.height = H; const cx = c.getContext("2d");
    ground(cx, ph); ctx = cx; signpost(25 * T, 7 * T); BLD.draw(cx, "hq", 22 * T + 8, 8 * T + 14);
    items.forEach(it => { if (it.kind === "mansion" || it.kind === "estate") { ctx = cx; fence(it.x - 80, it.x + 80, it.y); } BLD.draw(cx, it.kind, it.x, it.y); });
    return c; });

  // clickable buildings + labels
  const lay = document.getElementById("islItems"), pc = (v, t) => (v / t * 100) + "%";
  const hit = (x, y, w, h, attrs) => `<a class="hit" ${attrs} style="left:${pc(x, W)};top:${pc(y, H)};width:${pc(w, W)};height:${pc(h, H)}"></a>`;
  const labelAt = (x, y, inner, attrs, cls = "") => `<a class="rpglab ${cls}" ${attrs} style="left:${pc(x, W)};top:${pc(y, H)}">${inner}</a>`;
  let html = "";
  items.forEach(it => { const sp = BLD.sprite(it.kind);
    html += hit(it.x - sp.left, it.y - sp.top, sp.w, sp.h, `data-i="${it.i}" href="javascript:void 0" aria-label="${it.name}"`);
    html += labelAt(it.x, it.y - sp.top - 3, `${dot(it.st)}${it.name}${it.sub ? `<span>${it.sub}</span>` : ""}`, `data-i="${it.i}" href="javascript:void 0"`, it.st); });
  const hq = BLD.sprite("hq");
  html += hit(22 * T + 8 - hq.left, 8 * T + 14 - hq.top, hq.w, hq.h, 'href="#hq" aria-label="My projects"');
  html += labelAt(22 * T + 8, 8 * T + 14 - hq.top - 3, `${dot("live")}HQ · MY PROJECTS`, 'href="#hq"', "hqlab");
  const dialog = `<div class="rpgdialog">Welcome to <b>THE ISLAND</b>! ${live.length} business${live.length > 1 ? "es are" : " is"} open, ${build.length} under construction. Click a house to visit it.<span>▼</span></div>`;
  document.getElementById("islScroll").insertAdjacentHTML("afterend", dialog);
  lay.innerHTML = html;

  /* ---------- animation : the water moves, the character breathes (about 3 frames a second) ---------- */
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || location.search.includes("still");
  let f = 0, last = 0;
  function frame(t) {
    if (!still) requestAnimationFrame(frame);
    if (t - last < 330 && f > 0) return; last = t; f++;
    if (f > 1 && !document.getElementById("v-island").classList.contains("on")) return;
    X.drawImage(frames[still ? 0 : f % 2], 0, 0); ctx = X;
    hero(22 * T, 16 * T + 8 - (still ? 0 : f % 4 === 0 ? 1 : 0));
  }
  requestAnimationFrame(frame);
})();
