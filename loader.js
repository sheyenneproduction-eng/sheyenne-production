// =====================================================================
//  LOADING SCREEN : Sheyenne sails to the island at sunset, then the site opens.
//  Chosen on 4 December 2026 (mockup C). Shown once per browser session.
//  Skipped for screenshots (?still, ?open=N), and on click / key press.
// =====================================================================
(() => {
  const el = document.getElementById("loader"); if (!el) return;
  const q = location.search;
  if (q.includes("still") || q.includes("open=") || sessionStorage.getItem("island-sailed")) { el.remove(); return; }
  sessionStorage.setItem("island-sailed", "1");
  document.documentElement.style.overflow = "hidden";

  const cv = el.querySelector("canvas"), x = cv.getContext("2d");
  const DUR = matchMedia("(prefers-reduced-motion: reduce)").matches ? 900 : 2900;   // ms of sailing
  let W, H, S, HZ, portrait;
  function size() {
    const vw = innerWidth, vh = innerHeight; portrait = vw < vh;
    W = portrait ? 160 : Math.max(240, Math.round(150 * vw / vh)); H = Math.round(W * vh / vw);
    S = Math.max(1, Math.ceil(vw / W)); cv.width = W * S; cv.height = H * S; HZ = Math.round(H * (portrait ? .62 : .64));
    x.imageSmoothingEnabled = false;
  }
  size(); addEventListener("resize", size);

  const R = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a) * S, Math.round(b) * S, Math.max(1, Math.round(w)) * S, Math.max(1, Math.round(h)) * S); };
  const disc = (cx, cy, r, c) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); R(cx - w, cy + j, w * 2 + 1, 1, c); } };
  const ell = (cx, cy, rx, ry, c) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / ry) ** 2)); R(cx - w, cy + j, w * 2 + 1, 1, c); } };
  // fixed random sparkles on the sea (positions in 0..1)
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const SP = Array.from({ length: 90 }, () => [rnd(), rnd(), 3 + rnd() * 5, rnd() * 6.28]);

  function island(cx, base, sc) {
    ell(cx, base, 46 * sc, 7 * sc, "#F3D58A"); ell(cx, base - 2 * sc, 40 * sc, 5 * sc, "#6FD26A");
    for (let k = 0; k < 26 * sc; k++) { const w = Math.round((26 * sc - k) * 1.2); R(cx - w + 6 * sc, base - 4 * sc - k, w * 2 - 4, 1, k % 4 ? "#5E8C5A" : "#547F50"); }
    const hx = cx + 6 * sc, hy = base - 30 * sc;
    R(hx - 5 * sc, hy - 2 * sc, 10 * sc, 4 * sc, "#C2502F"); R(hx - 4 * sc, hy + 2 * sc, 8 * sc, 4 * sc, "#C98A3A"); R(hx - 1 * sc, hy + 3 * sc, 2 * sc, 3 * sc, "#5E3A1C");
    [[-30, 0], [-22, 1], [26, 0], [34, 1]].forEach(([d, e]) => { const px = cx + d * sc, py = base - 4 * sc + e;
      R(px, py - 10 * sc, sc + 1, 10 * sc, "#8A5A2B"); [[-4, -1], [4, -1], [-3, 1], [3, 1], [0, -2]].forEach(([a, b]) => R(px + a * sc - 2, py - 11 * sc + b * sc, 5 * sc, 2 * sc, "#3FAE57")); });
  }
  function hero(hx, hy, blink) { const r = (a, b, w, h, c) => R(hx + a, hy + b, w, h, c);
    r(3, 1, 10, 3, "#E8C66A"); r(1, 4, 14, 2, "#E8C66A"); r(4, 6, 8, 6, "#F2C9A0"); r(3, 6, 2, 8, "#5E3A1C"); r(11, 6, 2, 8, "#5E3A1C");
    if (!blink) { r(6, 8, 1, 2, "#0E1030"); r(9, 8, 1, 2, "#0E1030"); } else { r(6, 9, 1, 1, "#0E1030"); r(9, 9, 1, 1, "#0E1030"); }
    r(4, 12, 8, 7, "#FF6FB1"); r(3, 13, 1, 4, "#F2C9A0"); r(12, 13, 1, 4, "#F2C9A0"); r(5, 19, 2, 3, "#0E1030"); r(9, 19, 2, 3, "#0E1030"); }

  const t0 = performance.now(); let done = false;
  function frame(now) {
    const t = now - t0, p = Math.min(1, t / DUR), e = 1 - (1 - p) ** 2;                  // ease out: the boat slows down near the shore
    // sky
    for (let y = 0; y < HZ; y++) { const k = y / HZ; R(0, y, W, 1, `rgb(${Math.round(255)},${Math.round(140 + 74 * k)},${Math.round(90 + 50 * k)})`); }
    const sunX = portrait ? W * .62 : W * .7; disc(sunX, HZ - 4, portrait ? 12 : 16, "#FFE48A"); R(0, HZ, W, 1, "#FFB070");
    // sea + shimmering sparkles + sun path
    R(0, HZ + 1, W, H - HZ, "#2B7FA8");
    SP.forEach(([a, b, w, ph], i) => { const on = Math.sin(t / 300 + ph) > -.2; if (on) R(a * W, HZ + 3 + b * (H - HZ - 4), w, 1, i % 3 ? "#4FA8C8" : "#FFD27A"); });
    for (let k = 0; k < 8; k++) R(sunX - 12 + (k % 3) * 2 + Math.sin(t / 250 + k) * 1.5, HZ + 4 + k * 5, 24 - k * 2, 1, "#FFD27A");
    // island
    const isc = portrait ? .55 : .8, ix = portrait ? W - 34 : W * .82; island(ix, HZ + 8, isc);
    // boat : from the left edge to the shore
    const x0 = portrait ? -20 : -30, x1 = ix - (portrait ? 46 : 70), bx = x0 + (x1 - x0) * e, by = HZ + (portrait ? 26 : 22) + Math.round(Math.sin(t / 220));
    for (let k = 0; k < 6; k++) if (p < 1 || k < 2) R(bx - 14 - k * 6 - (t / 60) % 6, by + 4 + (k % 2), 5, 1, "#BDEFF5");                   // wake
    R(bx - 12, by, 28, 4, "#8A5A2B"); R(bx - 10, by + 4, 24, 2, "#6E4420"); R(bx - 12, by, 28, 1, "#C98A3A");
    R(bx + 1, by - 26, 1, 26, "#5E3A1C"); for (let k = 0; k < 20; k++) R(bx + 2, by - 25 + k, Math.round(k * .7), 1, "#F5F1E6");
    R(bx + 2, by - 28, 6 + (Math.floor(t / 150) % 2), 3, "#FBC406");                                                // flag in the wind
    hero(bx - 10, by - 20, Math.floor(t / 1400) % 3 === 2 && (t % 1400) < 140);
    // dots of the caption
    const d = el.querySelector(".dots"); if (d) d.textContent = ".".repeat(1 + Math.floor(t / 350) % 3);
    if (p >= 1 && !done) { done = true; setTimeout(leave, 350); }
    if (el.isConnected) requestAnimationFrame(frame);
  }
  function leave() { if (!el.isConnected) return; el.classList.add("out"); document.documentElement.style.overflow = "";
    setTimeout(() => el.remove(), 600); }
  el.addEventListener("click", leave); addEventListener("keydown", leave, { once: true });
  requestAnimationFrame(frame);
})();
