// =====================================================================
//  TROPICAL PLANTS : one pixel drawing per level, drawn on a canvas.
//  TROP.draw(ctx, kind, cx, groundY)  -> draws on any canvas (the island)
//  TROP.img(kind, maxH, maxW, maxScale) -> <img> tag for cards, legend, game screen
//  kinds: coconut (seed), sprout, hibiscus, banana, youngpalm, coconutpalm,
//         palmduo, traveller, flamboyant, ghost
// =====================================================================
window.TROP = (() => {
  let X, G;
  const R = (x, y, w, h, c) => { X.fillStyle = c; X.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const disc = (cx, cy, r, c) => { X.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); X.fillRect(Math.round(cx - w), Math.round(cy + j), w * 2 + 1, 1); } };
  const oval = (cx, cy, rx, ry, c) => { X.fillStyle = c; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / ry) ** 2)); X.fillRect(Math.round(cx - w), Math.round(cy + j), w * 2 + 1, 1); } };
  const line = (x0, y0, x1, y1, w, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2; for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w, c); };
  const trunkCurve = (cx, h, w, bend) => { for (let i = 0; i < h; i++) R(cx - w / 2 + Math.round(Math.sin(i / h * 2.2) * bend), G - i, w, 1, i % 4 ? "#9A6332" : "#7A4A22"); return [cx + Math.round(Math.sin(2.2) * bend), G - h - 1]; };
  const fronds = (tx, ty, span, droop) => { [[-1, .5], [1, .5], [-.75, .9], [.75, .9], [-1.05, 0], [1.05, 0], [-.3, .8], [.3, .8]].forEach(([a, b]) => {
      line(tx, ty, tx + a * span / 2, ty - span / 4, 3, "#2E9A4E"); line(tx + a * span / 2, ty - span / 4, tx + a * span, ty + b * droop, 3, "#3FAE57"); line(tx + a * span / 2, ty - span / 4 - 1, tx + a * span * .9, ty + b * droop - 1, 1, "#6FD26A"); });
    disc(tx, ty, 4, "#2E9A4E"); };
  const coconuts = (tx, ty) => { disc(tx - 3, ty + 3, 2, "#7A4A22"); disc(tx + 3, ty + 4, 2, "#7A4A22"); disc(tx, ty + 5, 2, "#9A6332"); };
  const GHOST = ["...WWWWW...", ".WWwwwwwWW.", "WwwwwwwwwwW", "Wwwnnwwnnww", "Wwwnnwwnnww", "Wwwwwwwwwww", "Wwwwwnnwwww", "Wwwwwwwwwww", "Wwwwwwwwwww", "WwwWwwwWwwW", ".W...W...W."];
  const GC = { W: "#DDE6FF", w: "#FFFFFF", n: "#0E1030" };

  const D = {
    coconut: cx => { R(cx - 7, G - 1, 14, 2, "#7A4A22"); disc(cx, G - 4, 4, "#7A4A22"); disc(cx - 1, G - 5, 3, "#9A6332"); R(cx - 2, G - 7, 1, 1, "#C98A3A"); R(cx + 1, G - 9, 1, 3, "#6FD26A"); },
    sprout: cx => { R(cx, G - 14, 2, 14, "#3FAE57"); R(cx - 7, G - 15, 7, 3, "#8BE07A"); R(cx - 5, G - 17, 4, 2, "#C2F2A0"); R(cx + 2, G - 11, 7, 3, "#6FD26A"); },
    hibiscus: cx => { R(cx, G - 18, 1, 18, "#3FAE57"); R(cx - 6, G - 10, 6, 3, "#3FAE57"); R(cx + 1, G - 7, 6, 3, "#6FD26A");
      [[0, -5], [5, -1], [3, 4], [-3, 4], [-5, -1]].forEach(([a, b]) => disc(cx + a, G - 22 + b, 3, "#D8333F")); disc(cx, G - 22, 2, "#A81F2E"); R(cx, G - 25, 1, 4, "#FBC406"); },
    banana: cx => { R(cx - 1, G - 14, 3, 14, "#7DBF5A"); R(cx + 1, G - 14, 1, 14, "#5A9A40");
      [[-14, -30], [14, -32], [-10, -38], [9, -40], [0, -42]].forEach(([a, b]) => { line(cx, G - 12, cx + a, G + b + 12, 4, "#3FAE57"); line(cx, G - 12, cx + a * .9, G + b + 13, 1, "#8BE07A"); }); disc(cx + 3, G - 16, 2, "#7A2E5A"); },
    youngpalm: cx => { const [tx, ty] = trunkCurve(cx, 26, 4, 2); fronds(tx, ty, 18, 10); },
    coconutpalm: cx => { const [tx, ty] = trunkCurve(cx, 52, 5, 5); fronds(tx, ty, 26, 16); coconuts(tx, ty); },
    palmduo: cx => { let [tx, ty] = trunkCurve(cx - 12, 40, 5, -4); fronds(tx, ty, 22, 14); coconuts(tx, ty);
      [tx, ty] = trunkCurve(cx + 9, 66, 5, 5); fronds(tx, ty, 28, 18); coconuts(tx, ty); },
    traveller: cx => { R(cx - 4, G - 30, 8, 30, "#8E8A78"); R(cx + 1, G - 30, 3, 30, "#6E6A5A"); for (let i = 0; i < 30; i += 5) R(cx - 4, G - i, 8, 1, "#6E6A5A");
      const ty = G - 32; for (let k = 0; k < 13; k++) { const a = Math.PI * (1.05 + k * .9 / 12), L = 40 - Math.abs(k - 6) * 2, ex = cx + Math.cos(a) * L, ey = ty + Math.sin(a) * L;
        line(cx, ty, ex, ey, 5, k % 2 ? "#2E9A4E" : "#3FAE57"); line(cx, ty, (cx + ex) / 2 + Math.cos(a) * 8, (ty + ey) / 2 + Math.sin(a) * 8, 1, "#C2F2A0"); R(ex - 1, ey - 1, 2, 2, "#6FD26A"); }
      oval(cx, ty, 6, 3, "#2E7A40"); },
    flamboyant: cx => { R(cx - 5, G - 58, 10, 58, "#9A6332"); R(cx + 1, G - 58, 4, 58, "#6E4420"); line(cx, G - 50, cx - 16, G - 70, 4, "#9A6332"); line(cx, G - 50, cx + 16, G - 72, 4, "#7A4A22");
      oval(cx, G - 82, 33, 16, "#1E7A3E"); oval(cx, G - 85, 31, 14, "#3FAE57"); oval(cx - 11, G - 90, 14, 6, "#6FD26A");
      for (let k = 0; k < 130; k++) { const a = (k * 37) % 63 - 31, b = (k * 53) % 31 - 15; if ((a / 31) ** 2 + (b / 15) ** 2 < 1) R(cx + a, G - 84 + b, 2, 2, k % 3 ? "#E8452C" : "#FF8A3A"); } },
    ghost: cx => { const s = 2, w = GHOST[0].length, h = GHOST.length; GHOST.forEach((row, j) => [...row].forEach((c, i) => { if (GC[c]) R(cx - w * s / 2 + i * s, G - h * s + j * s, s, s, GC[c]); })); },
  };

  function draw(ctx, kind, cx, ground) { X = ctx; G = ground; (D[kind] || D.sprout)(cx); }

  // offscreen render + crop, cached
  const cache = {};
  function sprite(kind) {
    if (cache[kind]) return cache[kind];
    const c = document.createElement("canvas"); c.width = 130; c.height = 140; draw(c.getContext("2d"), kind, 65, 136);
    const d = c.getContext("2d").getImageData(0, 0, 130, 140).data; let x0 = 130, y0 = 140, x1 = 0, y1 = 0;
    for (let y = 0; y < 140; y++) for (let x = 0; x < 130; x++) if (d[(y * 130 + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, o = document.createElement("canvas"); o.width = w; o.height = h; o.getContext("2d").drawImage(c, -x0, -y0);
    return (cache[kind] = { url: o.toDataURL(), w, h, left: 65 - x0, below: y1 - 136 });
  }
  function img(kind, maxH, maxW = 999, maxScale = 3, cls = "sprite") {
    const s = sprite(kind), k = Math.min(maxScale, maxH / s.h, maxW / s.w);
    return `<img class="${cls}" src="${s.url}" width="${Math.round(s.w * k)}" height="${Math.round(s.h * k)}" alt="" style="image-rendering:pixelated">`;
  }
  return { draw, sprite, img };
})();
