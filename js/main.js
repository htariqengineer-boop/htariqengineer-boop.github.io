// ===================== footer year =====================
document.getElementById("year").textContent = new Date().getFullYear();

// ===================== work filters =====================
document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    const f = chip.dataset.filter;
    document.querySelectorAll("#workGrid .card").forEach(card => {
      const cats = card.dataset.cat.split(" ");
      card.classList.toggle("hidden", f !== "all" && !cats.includes(f));
    });
  });
});

// ===================== tower drawing (shared) =====================
const COLORS = { ink: "#1d2433", accent: "#d9622b", line: "#cfc8bb", ground: "#8a8275" };

// Make a canvas sharp on high-DPI screens; returns CSS-pixel width/height.
function fitCanvas(cv) {
  const r = cv.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(r.width * dpr);
  cv.height = Math.round(r.height * dpr);
  const ctx = cv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w: r.width, h: r.height, ctx };
}

// First-mode shape of a cantilever (schematic): 0 at the ground, 1 at the roof.
const modeShape = s => 1 - Math.cos((Math.PI / 2) * s);

// Draw a tower of `stories` floors, roof moved sideways by `roofDx` pixels.
function drawTower(ctx, w, h, stories, roofDx, opts = {}) {
  const groundY = h - 34;
  const maxH = h - 70;
  const towerH = opts.fixedHeight ? maxH : maxH * Math.min(1, 0.25 + stories / 110);
  const towerW = Math.min(w * 0.28, 120);
  const cx = w / 2;
  const n = stories;

  // ground
  ctx.strokeStyle = COLORS.ground; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - towerW * 1.6, groundY); ctx.lineTo(cx + towerW * 1.6, groundY); ctx.stroke();
  ctx.lineWidth = 1;
  for (let x = cx - towerW * 1.6; x < cx + towerW * 1.6; x += 12) {
    ctx.beginPath(); ctx.moveTo(x, groundY); ctx.lineTo(x - 8, groundY + 9); ctx.stroke();
  }

  // undeformed outline (dashed ghost)
  if (opts.ghost) {
    ctx.setLineDash([5, 5]); ctx.strokeStyle = COLORS.line; ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - towerW / 2, groundY - towerH, towerW, towerH);
    ctx.setLineDash([]);
  }

  // floors: pick a drawing step so very tall towers don't turn into a solid block
  const step = Math.max(1, Math.ceil(n / 45));
  const pt = (side, i) => {
    const s = i / n;
    return [cx + side * towerW / 2 + roofDx * modeShape(s), groundY - towerH * s];
  };

  ctx.strokeStyle = COLORS.line; ctx.lineWidth = 1;
  for (let i = step; i < n; i += step) {
    const [x1, y1] = pt(-1, i), [x2, y2] = pt(1, i);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }

  // the two edges (columns), drawn as smooth curves
  ctx.strokeStyle = opts.color || COLORS.ink; ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const [x, y] = pt(side, i);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // roof
  const [rx1, ry] = pt(-1, n), [rx2] = pt(1, n);
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(rx1, ry); ctx.lineTo(rx2, ry); ctx.stroke();

  return { roofX: (rx1 + rx2) / 2, roofY: ry, towerW };
}

// ===================== hero: gentle endless sway =====================
(function hero() {
  const cv = document.getElementById("heroTower");
  if (!cv) return;
  let size = fitCanvas(cv);
  window.addEventListener("resize", () => { size = fitCanvas(cv); });
  const T = 4; // seconds (40 stories, rule of thumb)
  function frame(t) {
    const { w, h, ctx } = size;
    ctx.clearRect(0, 0, w, h);
    const dx = 18 * Math.sin((2 * Math.PI * t) / 1000 / T);
    drawTower(ctx, w, h, 40, dx, { fixedHeight: true, color: COLORS.ink });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

// ===================== demo: push a building =====================
(function demo() {
  const cv = document.getElementById("demoTower");
  if (!cv) return;
  const slider = document.getElementById("stories");
  const out = {
    stories: document.getElementById("storiesOut"),
    period: document.getElementById("periodOut"),
    freq: document.getElementById("freqOut"),
  };
  const zeta = 0.02;           // 2% damping
  let size = fitCanvas(cv);
  window.addEventListener("resize", () => { size = fitCanvas(cv); });

  let stories = +slider.value;
  let u = 0, v = 0;            // roof sway (px) and speed (px/s)
  let pushFlash = 0;

  const period = () => stories / 10;             // rule of thumb: T ≈ N / 10 seconds
  const omega = () => (2 * Math.PI) / period();  // radians per second

  function updateReadout() {
    out.stories.textContent = stories;
    out.period.textContent = period().toFixed(1) + " s";
    out.freq.textContent = (1 / period()).toFixed(2);
  }

  slider.addEventListener("input", () => { stories = +slider.value; updateReadout(); });
  document.getElementById("pushBtn").addEventListener("click", () => {
    // same visual kick whatever the height: speed = omega x target amplitude
    v += omega() * Math.min(size.w * 0.12, 70);
    pushFlash = 1;
  });
  updateReadout();

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    // damped free vibration: u'' + 2*zeta*w*u' + w^2*u = 0   (semi-implicit Euler, 4 sub-steps)
    const w0 = omega();
    for (let k = 0; k < 4; k++) {
      const h = dt / 4;
      v += (-2 * zeta * w0 * v - w0 * w0 * u) * h;
      u += v * h;
    }

    const { w, h, ctx } = size;
    ctx.clearRect(0, 0, w, h);
    const geo = drawTower(ctx, w, h, stories, u, { ghost: true, color: COLORS.ink });

    // push arrow, fading out
    if (pushFlash > 0) {
      ctx.globalAlpha = pushFlash;
      ctx.strokeStyle = COLORS.accent; ctx.fillStyle = COLORS.accent; ctx.lineWidth = 4;
      const y = geo.roofY + 14, x2 = geo.roofX - geo.towerW / 2 - 8, x1 = x2 - 60;
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2 - 10, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x2, y); ctx.lineTo(x2 - 14, y - 8); ctx.lineTo(x2 - 14, y + 8); ctx.fill();
      ctx.globalAlpha = 1;
      pushFlash = Math.max(0, pushFlash - dt * 1.5);
    }

    // label
    ctx.fillStyle = COLORS.ink; ctx.font = "600 15px Jost, sans-serif";
    ctx.fillText(stories + " stories", 14, 24);
    ctx.fillStyle = "#5d6576"; ctx.font = "13px Jost, sans-serif";
    ctx.fillText("schematic · sway exaggerated", 14, 44);

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
