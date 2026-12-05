// =====================================================================
//  THE CASH MACHINE, drawn in pixel art on a canvas (no image files).
//  CM.mount(canvas, revenueUSD, { scale, still })
//   - revenue > 0 : the machine runs, its speed follows the revenue (log scale)
//   - revenue = 0 : the machine is off and a little character tinkers with it
//  Logical size 168 x 84 px, drawn at `scale` (3 by default).
// =====================================================================
window.CM = (() => {
  const W = 168, H = 84, OY = 12;   // OY : room above the machine for the smoke
  const C = { body: "#2E9A6A", bodyDk: "#1F7550", bodyLt: "#4CC08A", trim: "#FBC406", trimDk: "#C99A00", navy: "#0E1030",
    steel: "#B8BFCC", steelDk: "#7D8597", bill: "#6CC24A", billDk: "#3F8F2C", billLt: "#B6EB8F", coin: "#FBC406", coinDk: "#C99A00", off: "#3A3F5C" };

  // speed: bills per second, from the monthly revenue
  const rateOf = rev => rev <= 0 ? 0 : Math.min(6, Math.max(0.3, 0.6 + 2.3 * (Math.log10(rev) - 2.7)));

  function mount(cv, rev, o = {}) {
    const S = o.scale || 3; cv.width = W * S; cv.height = H * S; cv.style.imageRendering = "pixelated";
    const x = cv.getContext("2d"); x.imageSmoothingEnabled = false;
    const R = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a) * S, (Math.round(b) + OY) * S, Math.max(1, Math.round(w)) * S, Math.max(1, Math.round(h)) * S); };
    const disc = (cx, cy, r, c) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); R(cx - w, cy + j, w * 2 + 1, 1, c); } };
    const rate = rateOf(rev), running = rate > 0;
    const pile = running ? Math.min(8, Math.max(1, Math.round(rate * 1.6))) : 0;   // stacks of bills on the floor
    const bills = [], coins = [], puffs = [];
    let t = 0, nextBill = 0, nextPuff = 0, last = performance.now();

    function machine(ph) {
      const mx = 44, my = 14, mw = 56, mh = 48;
      R(mx + 2, my + mh, mw, 3, "rgba(0,0,0,.25)");                                          // floor shade
      // chimney + smoke
      R(mx + 8, my - 10, 8, 12, running ? C.steelDk : C.off); R(mx + 7, my - 12, 10, 3, running ? C.steel : C.off);
      // body
      R(mx, my, mw, mh, running ? C.body : C.off); R(mx, my, mw, 3, running ? C.bodyLt : "#4A5070"); R(mx, my + mh - 4, mw, 4, running ? C.bodyDk : "#2A2E46");
      R(mx, my + 3, 2, mh - 7, running ? C.bodyLt : "#4A5070");
      R(mx - 2, my + mh - 2, mw + 4, 3, C.trim); R(mx - 2, my + mh - 2, mw + 4, 1, "#FFE48A");
      // screen with the counter
      R(mx + 6, my + 7, 26, 11, C.navy); R(mx + 6, my + 7, 26, 1, "#2A2D5A");
      if (running) { const s = rev >= 1000 ? "$" + Math.floor(rev / 1000) + "K" : "$" + Math.round(rev);
        x.fillStyle = Math.floor(t * 2) % 2 && rate > 3 ? "#FFE48A" : C.trim; x.font = `${6 * S}px "Press Start 2P", monospace`; x.textBaseline = "top"; x.fillText(s, (mx + 8) * S, (my + 10 + OY) * S); }
      else { R(mx + 9, my + 12, 20, 1, "#2A2D5A"); }
      // gauge (needle follows the speed)
      const gx = mx + 44, gy = my + 16; disc(gx, gy, 7, C.steel); disc(gx, gy, 6, "#F5F1E6");
      R(gx - 6, gy + 1, 13, 6, running ? C.body : C.off);
      const a = Math.PI * (1 - Math.min(1, rate / 6)) + (running ? Math.sin(t * 30) * 0.06 : 0);
      for (let k = 0; k < 6; k++) R(gx + Math.cos(a) * k, gy - Math.sin(a) * k, 1, 1, k > 3 ? "#E2553A" : C.navy);
      // lights
      [0, 1, 2].forEach(k => R(mx + 7 + k * 6, my + 22, 3, 3, running ? ((Math.floor(t * (2 + rate)) + k) % 3 === 0 ? "#FF6FB1" : "#7FD8F0") : "#2A2E46"));
      // gear on the side
      const gcx = mx + 14, gcy = my + 35, ang = running ? t * rate * 1.6 : 0;
      for (let k = 0; k < 8; k++) { const aa = ang + k * Math.PI / 4; R(gcx + Math.cos(aa) * 8 - 1.5, gcy + Math.sin(aa) * 8 - 1.5, 3, 3, running ? C.trim : "#6A6F8A"); }
      disc(gcx, gcy, 7, running ? C.trim : "#6A6F8A"); disc(gcx, gcy, 5, running ? C.trimDk : "#4A5070"); disc(gcx, gcy, 2, C.navy);
      // output slot on the right
      R(mx + mw - 4, my + 30, 6, 10, C.navy); R(mx + mw - 3, my + 31, 5, 2, running ? "#1A1F40" : "#111");
      // big lever on top
      const lv = running ? Math.round(Math.sin(t * rate * 2) * 2) : 3;
      R(mx + 40, my - 6 + lv, 2, 8 - lv, C.steelDk); disc(mx + 41, my - 7 + lv, 2, "#E2553A");
      if (!running) { // open hatch with wires: being repaired
        R(mx + 30, my + 26, 18, 14, "#1A1D33"); R(mx + 48, my + 26, 3, 14, "#4A5070");
        R(mx + 32, my + 29, 12, 1, "#E2553A"); R(mx + 33, my + 32, 10, 1, "#7FD8F0"); R(mx + 31, my + 35, 14, 1, C.trim);
      }
      return { slotX: mx + mw + 2, slotY: my + 35, chimX: mx + 12, chimY: my - 13 };
    }
    function bill(bx, by, tilt) { R(bx, by, 9, 5, C.billDk); R(bx, by + (tilt ? 1 : 0), 9, 4, C.bill); R(bx + 3, by + 1, 3, 3, C.billLt); R(bx + 4, by + 2, 1, 1, C.billDk); }
    function pileDraw() { const px = 118, gy = 62;
      for (let s = 0; s < pile; s++) { const sx = px + (s % 4) * 10 + (s > 3 ? 5 : 0), h = 2 + ((s * 7) % 4) + pile, base = s > 3 ? gy - 3 : gy;
        for (let k = 0; k < h; k++) { R(sx, base - k * 1 - 1, 9, 1, k % 2 ? C.billDk : C.bill); } R(sx + 3, base - h, 3, 1, C.billLt); }
      if (pile >= 5) [[-5, -2], [42, -2], [47, -3], [20, -pile - 8]].forEach(([a, b]) => coinDraw(px + a, gy + b, 0)); }
    function coinDraw(cx, cy, ph) { disc(cx, cy, 3, C.coinDk); disc(cx, cy, 2, ph % 2 ? "#FFE48A" : C.coin); R(cx - 1, cy - 2, 1, 1, "#FFF6C2"); }
    function tinkerer(ph) { // the little builder, hitting the machine with a wrench
      const hx = 18, hy = 40, up = ph % 4 < 2;
      R(hx + 3, hy + 1, 10, 3, "#E8C66A"); R(hx + 1, hy + 4, 14, 2, "#E8C66A"); R(hx + 4, hy + 6, 8, 6, "#F2C9A0"); R(hx + 3, hy + 6, 2, 8, "#5E3A1C"); R(hx + 11, hy + 6, 2, 8, "#5E3A1C");
      R(hx + 9, hy + 8, 1, 2, C.navy); R(hx + 4, hy + 12, 8, 7, "#FF6FB1"); R(hx + 3, hy + 13, 1, 4, "#F2C9A0");
      R(hx + 5, hy + 19, 2, 3, C.navy); R(hx + 9, hy + 19, 2, 3, C.navy); R(hx + 3, hy + 22, 10, 1, "rgba(0,0,0,.25)");
      // arm + wrench
      if (up) { R(hx + 12, hy + 10, 3, 2, "#F2C9A0"); R(hx + 15, hy + 4, 2, 8, C.steel); R(hx + 14, hy + 2, 4, 3, C.steel); }
      else { R(hx + 12, hy + 13, 6, 2, "#F2C9A0"); R(hx + 17, hy + 12, 8, 2, C.steel); R(hx + 24, hy + 10, 3, 5, C.steel);
        [[0, -3], [3, -1], [2, 3], [-1, 4], [4, 2]].forEach(([a, b], k) => { if ((ph + k) % 2) R(hx + 29 + a, hy + 12 + b, 1, 1, k % 2 ? "#FFE48A" : "#FFFFFF"); }); }
      // toolbox
      R(hx - 10, hy + 16, 12, 7, "#E2553A"); R(hx - 10, hy + 16, 12, 2, "#FF7A5C"); R(hx - 7, hy + 13, 6, 1, C.steelDk); R(hx - 7, hy + 13, 1, 3, C.steelDk); R(hx - 2, hy + 13, 1, 3, C.steelDk);
    }

    function frame(now) {
      const dt = o.still ? 0 : Math.min(0.1, (now - last) / 1000); last = now; t += dt;
      if (o.still && t === 0) { t = 1.75; // a nice frozen moment for screenshots
        if (running) { const n = Math.min(7, Math.ceil(rate * 1.2)); for (let k = 0; k < n; k++) { const p = (k + .5) / n;   // bills along their arc
          bills.push({ x: 102 + p * 44, y: 45 - Math.sin(p * Math.PI) * (8 + rate * 3), vx: 0, vy: 0, tilt: k % 2 }); }
          if (rate > 3) [[112, 20], [126, 12], [140, 18], [150, 30]].forEach(([a, b]) => coins.push({ x: a, y: b, vx: 0, vy: 0 }));
          puffs.push({ x: 57, y: -4, r: 3, life: .8 }, { x: 62, y: -9, r: 4, life: .5 }); }
        else puffs.push({ x: 57, y: -3, r: 2, life: .6, grey: true }); }
      const ph = Math.floor(t * 8);
      x.clearRect(0, 0, cv.width, cv.height);
      R(0, 62, W, 10, "#1A1D3A"); R(0, 62, W, 1, "#2A2D5A");                                   // floor
      const m = machine(ph);
      if (running && !o.still) {
        if (t >= nextBill) { bills.push({ x: m.slotX - 6, y: m.slotY - 2, vx: 10 + Math.random() * 10 + rate * 3, vy: -6 - Math.random() * 8 - rate, tilt: Math.random() < .5 });
          if (rate > 3 && Math.random() < .5) coins.push({ x: m.slotX - 4, y: m.slotY - 4, vx: 6 + Math.random() * 18, vy: -22 - Math.random() * 10 });
          nextBill = t + 1 / rate; }
        if (t >= nextPuff) { puffs.push({ x: m.chimX, y: m.chimY, r: 2, life: 1 }); nextPuff = t + 1.4 / Math.sqrt(rate + .5); }
      }
      if (!running && !o.still && t >= nextPuff) { puffs.push({ x: m.chimX, y: m.chimY, r: 1, life: .6, grey: true }); nextPuff = t + 2.5; }
      puffs.forEach(p => { p.y -= dt * 8; p.x += dt * 3; p.r += dt * 2; p.life -= dt * .5; disc(p.x, p.y, Math.round(p.r), p.grey ? "rgba(140,140,160,.5)" : `rgba(255,255,255,${Math.max(0, p.life) * .7})`); });
      pileDraw();
      bills.forEach(b => { b.vy += dt * 40; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > 57) { b.y = 57; b.vx *= .5; b.vy = 0; b.dead = (b.dead || 0) + dt; } bill(b.x, b.y, b.tilt); });
      coins.forEach(c => { c.vy += dt * 60; c.x += c.vx * dt; c.y += c.vy * dt; if (c.y > 60) { c.y = 60; c.vx = 0; c.vy = 0; c.dead = (c.dead || 0) + dt; }
        coinDraw(c.x, c.y, ph); });
      for (const arr of [bills, coins, puffs]) for (let i = arr.length - 1; i >= 0; i--) if ((arr[i].dead || 0) > .5 || arr[i].x > W + 10 || arr[i].life < 0) arr.splice(i, 1);
      if (!running) tinkerer(ph);
      if (!o.still && cv.isConnected) cv._raf = requestAnimationFrame(frame);   // stops by itself once the game screen is replaced
    }
    cancelAnimationFrame(cv._raf); cv._raf = requestAnimationFrame(frame);
  }
  return { mount, rateOf };
})();
