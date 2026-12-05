// =====================================================================
//  BUILDINGS, seen from above in the style of a 16-bit RPG map (chosen on 3 December 2026).
//  One drawing per status and level, roof + front wall (3/4 view), 16 px tiles.
//  BLD.draw(ctx, kind, cx, groundY)  -> draws with its bottom centre on (cx, groundY)
//  BLD.sprite(kind) / BLD.img(kind, maxH, maxW, maxScale, cls) -> cropped image for cards, legend, game screen
//  kinds : woodpile (not started), construction (building), cabin, creole, house, villa, mansion, estate (live levels), hq
// =====================================================================
window.BLD = (() => {
  let X;
  const R = (x, y, w, h, c) => { X.fillStyle = c; X.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const disc = (cx, cy, r, c) => { X.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); X.fillRect(Math.round(cx - w), Math.round(cy + j), w * 2 + 1, 1); } };
  const win = (x, y, lit) => { R(x, y, 8, 7, lit ? "#FFE48A" : "#7FD8F0"); R(x, y, 8, 1, "#2B3A55"); R(x + 3, y, 1, 7, "#2B3A55"); };

  // a house: sloped roof (stripes) above a front wall with a door and windows
  function house(x, y, W, H, o) {
    const rh = Math.round(H * (o.roofPart || .55));
    R(x + 3, y + H - 1, W, 3, "rgba(0,0,0,.18)");                                                     // ground shade
    R(x, y, W, rh, o.roof); for (let k = 3; k < rh; k += 4) R(x, y + k, W, 1, o.roofDark); R(x, y + rh - 2, W, 2, o.roofDark); R(x, y, W, 2, "rgba(255,255,255,.28)");
    if (o.lace) for (let k = 0; k < W; k += 4) R(x + k, y + rh, 2, 2, "#FFFFFF");                       // lambrequins (creole)
    R(x + 2, y + rh, W - 4, H - rh, o.wall); R(x + 2, y + H - 2, W - 4, 2, "rgba(0,0,0,.18)");
    if (o.floor) R(x + 2, y + rh + Math.round((H - rh) / 2), W - 4, 1, "rgba(0,0,0,.15)");
    const dx = x + W / 2 - 4; R(dx, y + H - 13, 8, 13, o.door || "#6E4420"); R(dx + 6, y + H - 7, 1, 1, "#FBC406");
    const rows = o.floor ? 2 : 1, n = Math.max(1, Math.floor((W - 16) / 16));
    for (let r = 0; r < rows; r++) for (let k = 0; k < n; k++) { const wx = x + 6 + k * ((W - 20) / Math.max(1, n - 1 || 1)); if (Math.abs(wx + 4 - (x + W / 2)) < 9) continue;
      const wy = y + rh + 4 + r * Math.round((H - rh) / 2); win(wx, wy, (k + r) % 2 === 0);
      if (o.shutters) { R(wx - 2, wy, 2, 7, o.shutters); R(wx + 8, wy, 2, 7, o.shutters); } }
    if (o.posts) for (let k = 0; k <= 4; k++) R(x + 3 + k * (W - 8) / 4, y + rh, 2, H - rh, "#FFFFFF");
    if (o.chimney) { R(x + W - 16, y - 6, 6, 9, "#8E3422"); R(x + W - 16, y - 6, 6, 2, "#6E2A1A"); }
  }

  // --- not started / building, redrawn on 5 December 2026 (mockup A) : real logs + a house frame, with a dark outline so they read at small size
  const line = (x0, y0, x1, y1, c, t = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) R(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, t, t, c); };
  const logBody = (cx, cy, r, len) => { R(cx, cy - r, len, r * 2 + 1, "#8A5A2B"); R(cx, cy - r, len, 1, "#A87040"); R(cx + 2, cy, len - 3, 1, "#6E4420"); };
  const logEnd = (cx, cy, r) => { disc(cx, cy, r, "#E8C68A"); disc(cx, cy, r - 2, "#C98A3A"); disc(cx, cy, Math.max(1, r - 3), "#E8C68A"); R(cx, cy, 1, 1, "#8A5A2B"); };
  function pile(cx, g, r) { const s = r * 2 + 1, len = r + 6, L = [[-s, 0], [0, 0], [s, 0], [-s / 2, -s + 1], [s / 2, -s + 1], [0, -2 * s + 2]];
    [...L].reverse().forEach(([a, b]) => logBody(cx + a, g - r - 1 + b, r, len)); L.forEach(([a, b]) => logEnd(cx + a, g - r - 1 + b, r)); }
  const ladder = (x0, y0, x1, y1) => { line(x0, y0, x1, y1, "#B37A30"); line(x0 + 5, y0, x1 + 5, y1, "#B37A30"); for (let k = 1; k < 6; k++) R(x0 + (x1 - x0) * k / 6, y0 + (y1 - y0) * k / 6, 6, 1, "#B37A30"); };
  const barrier = (x, y, w) => { R(x + 2, y + 4, 2, 6, "#8A8F9C"); R(x + w - 4, y + 4, 2, 6, "#8A8F9C"); for (let k = 0; k < w; k += 4) R(x + k, y, 4, 4, (k / 4) % 2 ? "#1A1A1A" : "#FBC406"); };
  // draws fn on its own little canvas, adds a 1 px dark outline, then pastes it
  function outlined(fn, cx, g) {
    const W = 120, H = 96, c = document.createElement("canvas"); c.width = W; c.height = H; const keep = X; X = c.getContext("2d"); fn(W / 2, H - 4);
    const im = X.getImageData(0, 0, W, H), d = im.data, a = i => d[i * 4 + 3] > 0, o = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!a(i) && (a(i - 1) || a(i + 1) || a(i - W) || a(i + W))) o.push(i); }
    o.forEach(i => { d[i * 4] = 42; d[i * 4 + 1] = 26; d[i * 4 + 2] = 16; d[i * 4 + 3] = 255; }); X.putImageData(im, 0, 0);
    X = keep; const s = X.imageSmoothingEnabled; X.imageSmoothingEnabled = false; X.drawImage(c, Math.round(cx - W / 2), Math.round(g - H + 4)); X.imageSmoothingEnabled = s;
  }

  const D = {
    woodpile: (cx, g) => outlined((cx, g) => { pile(cx - 6, g, 4);
      R(cx + 16, g - 7, 10, 7, "#8A5A2B"); R(cx + 16, g - 7, 10, 2, "#E8C68A"); line(cx + 21, g - 7, cx + 15, g - 17, "#C98A3A", 2); R(cx + 19, g - 10, 5, 4, "#B8BEC8"); }, cx, g),
    construction: (cx, g) => outlined((cx, g) => { const x = cx - 26;
      R(x, g - 4, 52, 4, "#9AA3B0"); R(x + 2, g - 16, 48, 12, "#C98A3A"); for (let k = g - 13; k < g - 4; k += 3) R(x + 2, k, 48, 1, "#A8702A");
      for (let k = 0; k < 4; k++) R(x + 2 + k * 15, g - 36, 3, 32, "#8A5A22"); R(x, g - 38, 52, 3, "#8A5A22");
      line(x, g - 38, x + 25, g - 54, "#8A5A22", 2); line(x + 51, g - 38, x + 26, g - 54, "#8A5A22", 2); R(x + 25, g - 54, 2, 16, "#8A5A22");
      for (let k = 0; k < 8; k++) R(x + 2 + k * 1.5, g - 40 - k * 1.7, 22 - k * 2.2, 2, k % 2 ? "#9E3A20" : "#C2502F");      // first roof tiles
      ladder(x + 56, g, x + 46, g - 30); barrier(x - 2, g - 4, 26); }, cx, g),
    cabin: (cx, g) => house(cx - 24, g - 44, 48, 44, { roof: "#C2502F", roofDark: "#9E3A20", wall: "#C98A3A" }),
    hq: (cx, g) => house(cx - 40, g - 64, 80, 64, { roof: "#C2502F", roofDark: "#9E3A20", wall: "#C98A3A", chimney: true }),
    creole: (cx, g) => house(cx - 40, g - 60, 80, 60, { roof: "#C2502F", roofDark: "#9E3A20", wall: "#F5F1E6", lace: true, posts: true, shutters: "#2E9A6A", door: "#2E9A6A" }),
    house: (cx, g) => house(cx - 40, g - 78, 80, 78, { roof: "#3E6FB0", roofDark: "#2B4F85", wall: "#F2D27A", floor: true, roofPart: .45, chimney: true }),
    villa: (cx, g) => { const x = cx - 56, y = g - 64;
      R(x + 3, y + 63, 112, 3, "rgba(0,0,0,.18)");
      R(x, y, 112, 26, "#E6E9EE"); R(x, y, 112, 2, "#FFFFFF"); R(x, y + 24, 112, 2, "#B9C0C8"); R(x + 70, y + 6, 30, 12, "#D3D8DF");          // flat roofs
      R(x + 2, y + 26, 108, 38, "#FAFAF7");
      for (let k = 0; k < 5; k++) { R(x + 8 + k * 20, y + 32, 14, 16, "#7FD8F0"); R(x + 8 + k * 20, y + 32, 14, 1, "#2B3A55"); }
      R(x + 50, y + 50, 10, 14, "#6E4420"); R(x - 28, y + 46, 24, 16, "#2BC4C8"); R(x - 28, y + 46, 24, 2, "#BDEFF5"); R(x - 30, y + 44, 28, 2, "#E6E9EE"); },
    mansion: (cx, g) => { house(cx - 72, g - 96, 144, 96, { roof: "#4A5873", roofDark: "#3A465E", wall: "#FFFBF2", floor: true, roofPart: .42 });
      const x = cx, y = g - 96 + 40; for (let k = 0; k < 12; k++) R(x - 30 + k * 2.5, y - 4 - k, 60 - k * 5, 1, "#F2EBDD");        // pediment
      for (let k = 0; k < 6; k++) R(x - 26 + k * 10, y, 3, 56, "#FFFFFF"), R(x - 23 + k * 10, y, 1, 56, "#D8CDB3");
      R(x - 12, g - 3, 24, 3, "#D8CDB3"); },
    estate: (cx, g) => { D.mansion(cx, g); [-84, 84].forEach(d => { const x = cx + d - 14, y = g - 104;
      R(x, y + 30, 28, 74, "#FFFBF2"); disc(x + 14, y + 26, 15, "#3A465E"); disc(x + 14, y + 24, 13, "#4A5873"); R(x + 13, y, 2, 12, "#6E6A5A"); R(x + 15, y, 9, 5, "#FBC406"); win(x + 10, y + 46, true); win(x + 10, y + 70, false); }); },
  };
  const draw = (ctx, kind, cx, ground) => { X = ctx; D[kind](cx, ground); };
  const cache = {};
  function sprite(kind) {
    if (cache[kind]) return cache[kind];
    const CW = 240, CH = 150, c = document.createElement("canvas"); c.width = CW; c.height = CH; draw(c.getContext("2d"), kind, CW / 2, CH - 6);
    const d = c.getContext("2d").getImageData(0, 0, CW, CH).data; let x0 = CW, y0 = CH, x1 = 0, y1 = 0;
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (d[(y * CW + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, o = document.createElement("canvas"); o.width = w; o.height = h; o.getContext("2d").drawImage(c, -x0, -y0);
    return (cache[kind] = { url: o.toDataURL(), w, h, left: CW / 2 - x0, top: CH - 6 - y0 });
  }
  function img(kind, maxH, maxW = 999, maxScale = 3, cls = "sprite") {
    const s = sprite(kind), k = Math.min(maxScale, maxH / s.h, maxW / s.w);
    return `<img class="${cls}" src="${s.url}" width="${Math.round(s.w * k)}" height="${Math.round(s.h * k)}" alt="" style="image-rendering:pixelated">`;
  }
  return { draw, sprite, img };
})();
