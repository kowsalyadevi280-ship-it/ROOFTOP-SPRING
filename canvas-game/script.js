/**
 * Aether Pulse — Single-Screen 2D HTML5 Canvas Game
 *
 * Architecture:
 *  1. Responsive Canvas & DPR Scaling (ResizeObserver)
 *  2. Fixed-step / clamped-dt Animation Loop (requestAnimationFrame)
 *  3. Input System (Keyboard + Pointer)
 *  4. Update & Render Pipeline
 */

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const container = document.getElementById("stage-container");

const scoreEl = document.getElementById("score-el");
const bestEl = document.getElementById("best-el");
const pauseBtn = document.getElementById("pause-btn");
const restartBtn = document.getElementById("restart-btn");

// Logical world dimensions (scaled cleanly to any viewport)
const WORLD = {
  width: 960,
  height: 540,
};

const state = {
  running: true,
  score: 0,
  best: Number(localStorage.getItem("aether_pulse_best") || 0),
  lastTime: 0,
  viewport: {
    width: 960,
    height: 540,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
  },
  keys: new Set(),
  pointer: { active: false, x: WORLD.width / 2, y: WORLD.height / 2 },
  player: {
    x: WORLD.width / 2,
    y: WORLD.height / 2,
    radius: 16,
    speed: 340,
    vx: 0,
    vy: 0,
  },
  orb: {
    x: 200,
    y: 200,
    radius: 12,
    pulse: 0,
    type: "pure",
  },
  impureOrbs: [
    { x: 340, y: 260, radius: 13, pulse: 1.2 },
    { x: 600, y: 190, radius: 13, pulse: 2.4 },
  ],
  particles: [],
  alembicUnits: [
    { id: "U1", name: "Primary Boiler", x: 160, y: 170, r: 26, input: { x: 134, y: 170 }, output: { x: 186, y: 170 } },
    { id: "U2", name: "Condenser Coil", x: 420, y: 140, r: 26, input: { x: 394, y: 140 }, output: { x: 446, y: 140 } },
    { id: "U3", name: "Aether Separator", x: 650, y: 270, r: 26, input: { x: 624, y: 270 }, output: { x: 676, y: 270 } },
    { id: "U4", name: "Final Crucible", x: 820, y: 400, r: 26, input: { x: 794, y: 400 }, output: { x: 846, y: 400 } },
  ],
};

bestEl.textContent = String(state.best);

/**
 * Resizes the canvas to match the container with crisp devicePixelRatio scaling.
 */
function resizeCanvas() {
  const rect = container.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));

  const scale = Math.min(rect.width / WORLD.width, rect.height / WORLD.height);
  const offsetX = (rect.width - WORLD.width * scale) / 2;
  const offsetY = (rect.height - WORLD.height * scale) / 2;

  state.viewport = {
    width: rect.width,
    height: rect.height,
    dpr,
    scale,
    offsetX,
    offsetY,
  };
}

const resizeObserver = new ResizeObserver(resizeCanvas);
resizeObserver.observe(container);
resizeCanvas();

/**
 * Spawns the collectible orb at a random position inside the world bounds.
 */
function spawnOrb() {
  const margin = 48;
  state.orb.x = margin + Math.random() * (WORLD.width - margin * 2);
  state.orb.y = margin + Math.random() * (WORLD.height - margin * 2);
}

/**
 * Creates burst particles at (x, y).
 */
function spawnParticles(x, y, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
    const speed = 70 + Math.random() * 140;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.7,
      radius: 2 + Math.random() * 3,
      color,
    });
  }
}

/**
 * Resets the game state.
 */
function resetGame() {
  state.score = 0;
  state.player.x = WORLD.width / 2;
  state.player.y = WORLD.height / 2;
  state.particles = [];
  state.running = true;
  pauseBtn.textContent = "Pause";
  scoreEl.textContent = "0";
  spawnOrb();
}

/**
 * Toggles pause state.
 */
function togglePause() {
  state.running = !state.running;
  pauseBtn.textContent = state.running ? "Pause" : "Resume";
}

/**
 * Updates game entities using clamped delta time (seconds).
 */
function update(dt) {
  if (!state.running) return;

  const p = state.player;
  let dx = 0;
  let dy = 0;

  if (state.keys.has("ArrowUp") || state.keys.has("KeyW")) dy -= 1;
  if (state.keys.has("ArrowDown") || state.keys.has("KeyS")) dy += 1;
  if (state.keys.has("ArrowLeft") || state.keys.has("KeyA")) dx -= 1;
  if (state.keys.has("ArrowRight") || state.keys.has("KeyD")) dx += 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    p.x += (dx / len) * p.speed * dt;
    p.y += (dy / len) * p.speed * dt;
  } else if (state.pointer.active) {
    const tx = state.pointer.x - p.x;
    const ty = state.pointer.y - p.y;
    const dist = Math.hypot(tx, ty);
    if (dist > 4) {
      const step = Math.min(dist, p.speed * dt);
      p.x += (tx / dist) * step;
      p.y += (ty / dist) * step;
    }
  }

  // Clamp player inside world bounds
  p.x = Math.max(p.radius, Math.min(WORLD.width - p.radius, p.x));
  p.y = Math.max(p.radius, Math.min(WORLD.height - p.radius, p.y));

  // Animate orb pulse
  state.orb.pulse += dt * 4;

  // Check pure elixir collection (+25 points)
  const distToOrb = Math.hypot(p.x - state.orb.x, p.y - state.orb.y);
  if (distToOrb < p.radius + state.orb.radius) {
    state.score += 25;
    scoreEl.textContent = String(state.score);
    if (state.score > state.best) {
      state.best = state.score;
      bestEl.textContent = String(state.best);
      localStorage.setItem("aether_pulse_best", String(state.best));
    }
    spawnParticles(state.orb.x, state.orb.y, "#fbbf24", 16);
    spawnOrb();
  }

  // Check impure vapor collision (-10 points, respawns elsewhere)
  for (const imp of state.impureOrbs) {
    imp.pulse += dt * 3;
    const distToImpure = Math.hypot(p.x - imp.x, p.y - imp.y);
    if (distToImpure < p.radius + imp.radius) {
      state.score = Math.max(0, state.score - 10);
      scoreEl.textContent = String(state.score);
      spawnParticles(imp.x, imp.y, "#94a3b8", 12);
      imp.x = 48 + Math.random() * (WORLD.width - 96);
      imp.y = 48 + Math.random() * (WORLD.height - 96);
    }
  }

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.life -= dt;
    if (pt.life <= 0) {
      state.particles.splice(i, 1);
    }
  }
}

/**
 * Pre-renders the antique nautical cartographer sea-chart background
 * onto an offscreen canvas for crisp, zero-overhead 60fps rendering.
 */
const chartBuffer = document.createElement("canvas");
chartBuffer.width = WORLD.width;
chartBuffer.height = WORLD.height;
const chartCtx = chartBuffer.getContext("2d");

function buildNauticalChart() {
  const w = WORLD.width;
  const h = WORLD.height;
  const c = chartCtx;

  // 1. Aged parchment base gradient
  const bgGrad = c.createRadialGradient(w * 0.5, h * 0.5, 60, w * 0.5, h * 0.5, w * 0.72);
  bgGrad.addColorStop(0, "#e9d8b4");
  bgGrad.addColorStop(0.65, "#d8c092");
  bgGrad.addColorStop(1, "#b89660");
  c.fillStyle = bgGrad;
  c.fillRect(0, 0, w, h);

  // 2. Vintage paper grain & age spots
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const alpha = Math.random() * 0.06;
    c.fillStyle = Math.random() > 0.5 ? `rgba(74, 52, 28, ${alpha})` : `rgba(255, 248, 230, ${alpha})`;
    c.fillRect(x, y, 2, 2);
  }
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 18 + Math.random() * 48;
    const spot = c.createRadialGradient(x, y, 2, x, y, r);
    spot.addColorStop(0, "rgba(120, 82, 40, 0.07)");
    spot.addColorStop(1, "rgba(120, 82, 40, 0)");
    c.fillStyle = spot;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  // 3. Latitude / Longitude cartographic grid
  c.strokeStyle = "rgba(82, 58, 34, 0.16)";
  c.lineWidth = 1;
  const step = 60;
  c.beginPath();
  for (let x = step; x < w; x += step) {
    c.moveTo(x, 18);
    c.lineTo(x, h - 18);
  }
  for (let y = step; y < h; y += step) {
    c.moveTo(18, y);
    c.lineTo(w - 18, y);
  }
  c.stroke();

  // 4. Rhumb lines radiating from compass rose center
  const roseX = w * 0.22;
  const roseY = h * 0.68;
  c.strokeStyle = "rgba(82, 58, 34, 0.14)";
  c.lineWidth = 0.9;
  for (let i = 0; i < 16; i++) {
    const ang = (Math.PI * 2 * i) / 16;
    c.beginPath();
    c.moveTo(roseX, roseY);
    c.lineTo(roseX + Math.cos(ang) * w, roseY + Math.sin(ang) * w);
    c.stroke();
  }

  // 5. Ocean waves (hand-drawn style undulating crests)
  c.strokeStyle = "rgba(64, 88, 102, 0.28)";
  c.lineWidth = 1.4;
  const waveRows = [
    { x: 110, y: 120, count: 4 },
    { x: 560, y: 110, count: 5 },
    { x: 700, y: 270, count: 4 },
    { x: 410, y: 410, count: 5 },
    { x: 760, y: 440, count: 3 },
  ];
  for (const row of waveRows) {
    c.beginPath();
    for (let i = 0; i < row.count; i++) {
      const wx = row.x + i * 26;
      const wy = row.y + (i % 2 === 0 ? 0 : 4);
      c.moveTo(wx, wy);
      c.quadraticCurveTo(wx + 7, wy - 6, wx + 14, wy);
      c.quadraticCurveTo(wx + 20, wy + 5, wx + 26, wy);
    }
    c.stroke();
  }

  // 6. Navigation paths (dashed ink routes + waypoints)
  const routes = [
    [
      { x: 120, y: 170 },
      { x: 310, y: 140 },
      { x: 490, y: 230 },
      { x: 720, y: 190 },
      { x: 840, y: 310 },
    ],
    [
      { x: 210, y: 370 },
      { x: 380, y: 330 },
      { x: 560, y: 380 },
      { x: 770, y: 350 },
    ],
  ];

  for (const route of routes) {
    c.save();
    c.strokeStyle = "rgba(110, 46, 32, 0.55)";
    c.lineWidth = 2;
    c.setLineDash([8, 6]);
    c.beginPath();
    route.forEach((pt, idx) => {
      if (idx === 0) c.moveTo(pt.x, pt.y);
      else c.lineTo(pt.x, pt.y);
    });
    c.stroke();
    c.restore();

    // Waypoint markers
    for (const pt of route) {
      c.fillStyle = "#6e2e20";
      c.beginPath();
      c.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "rgba(110, 46, 32, 0.65)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(pt.x, pt.y, 8, 0, Math.PI * 2);
      c.stroke();
    }
  }

  // 7. Antique Compass Rose
  drawCompassRose(c, roseX, roseY, 64);

  // 8. Cartographic border frame with degree ticks
  c.strokeStyle = "#4a331d";
  c.lineWidth = 3;
  c.strokeRect(10, 10, w - 20, h - 20);
  c.lineWidth = 1.2;
  c.strokeRect(18, 18, w - 36, h - 36);

  c.fillStyle = "#4a331d";
  for (let x = 30; x < w - 30; x += 30) {
    c.fillRect(x, 10, 2, 8);
    c.fillRect(x, h - 18, 2, 8);
  }
  for (let y = 30; y < h - 30; y += 30) {
    c.fillRect(10, y, 8, 2);
    c.fillRect(w - 18, y, 8, 2);
  }
}

function drawCompassRose(c, cx, cy, radius) {
  c.save();
  c.translate(cx, cy);

  // Outer degree rings
  c.strokeStyle = "rgba(74, 51, 29, 0.7)";
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(0, 0, radius, 0, Math.PI * 2);
  c.stroke();

  c.beginPath();
  c.arc(0, 0, radius * 0.84, 0, Math.PI * 2);
  c.stroke();

  // 8-point star
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const isCardinal = i % 2 === 0;
    const len = isCardinal ? radius * 0.95 : radius * 0.68;
    const width = isCardinal ? 10 : 7;

    c.save();
    c.rotate(angle);

    // Dark half
    c.fillStyle = "#4a331d";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(len, 0);
    c.lineTo(0, width);
    c.closePath();
    c.fill();

    // Light half
    c.fillStyle = "#f4e6c8";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(len, 0);
    c.lineTo(0, -width);
    c.closePath();
    c.fill();

    c.strokeStyle = "#4a331d";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, -width);
    c.lineTo(len, 0);
    c.lineTo(0, width);
    c.stroke();

    c.restore();
  }

  // Center pin
  c.fillStyle = "#6e2e20";
  c.beginPath();
  c.arc(0, 0, 5, 0, Math.PI * 2);
  c.fill();

  // Cardinal labels
  c.fillStyle = "#4a331d";
  c.font = "bold 12px Georgia, serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText("N", 0, -radius - 11);
  c.fillText("S", 0, radius + 11);
  c.fillText("E", radius + 11, 0);
  c.fillText("W", -radius - 11, 0);

  c.restore();
}

buildNauticalChart();

/**
 * Renders the entire scene to the canvas.
 */
function render() {
  const { dpr, scale, offsetX, offsetY } = state.viewport;

  // Clear full physical canvas
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#1a140d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Transform into logical world coordinates
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, offsetX * dpr, offsetY * dpr);

  // Draw pre-rendered antique nautical sea-chart background
  ctx.drawImage(chartBuffer, 0, 0);

  // Connected Alembic Units & Navigation Paths (output -> input)
  drawAlembicNetwork(ctx);

  // Pure Elixir Orb (golden)
  const orbScale = 1 + Math.sin(state.orb.pulse) * 0.14;
  ctx.save();
  ctx.translate(state.orb.x, state.orb.y);
  ctx.scale(orbScale, orbScale);
  ctx.beginPath();
  ctx.arc(0, 0, state.orb.radius, 0, Math.PI * 2);
  ctx.fillStyle = "#fbbf24";
  ctx.shadowColor = "#fbbf24";
  ctx.shadowBlur = 18;
  ctx.fill();
  ctx.restore();

  // Impure Vapor Orbs (smoky slate)
  for (const imp of state.impureOrbs) {
    const impScale = 1 + Math.sin(imp.pulse) * 0.1;
    ctx.save();
    ctx.translate(imp.x, imp.y);
    ctx.scale(impScale, impScale);
    ctx.beginPath();
    ctx.arc(0, 0, imp.radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(100, 116, 139, 0.85)";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Particles
  for (const pt of state.particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Player
  ctx.save();
  ctx.beginPath();
  ctx.arc(state.player.x, state.player.y, state.player.radius, 0, Math.PI * 2);
  ctx.fillStyle = "#38bdf8";
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 20;
  ctx.fill();
  ctx.restore();

  // Pause Overlay
  if (!state.running) {
    ctx.fillStyle = "rgba(7, 10, 16, 0.65)";
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    ctx.fillStyle = "#e6edf7";
    ctx.font = "bold 36px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PAUSED", WORLD.width / 2, WORLD.height / 2);
  }
}

/**
 * Main animation loop.
 */
function loop(timestamp) {
  if (!state.lastTime) state.lastTime = timestamp;
  const dt = Math.min((timestamp - state.lastTime) / 1000, 0.05);
  state.lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(loop);
}

/**
 * Draws multiple Alembic units connected via navigation paths from output to input points.
 */
function drawAlembicNetwork(c) {
  const units = state.alembicUnits;

  // Navigation paths connecting unit[i].output -> unit[i+1].input
  c.save();
  c.strokeStyle = "rgba(110, 46, 32, 0.78)";
  c.lineWidth = 2.5;
  c.setLineDash([8, 6]);
  for (let i = 0; i < units.length - 1; i++) {
    const from = units[i].output;
    const to = units[i + 1].input;
    c.beginPath();
    c.moveTo(from.x, from.y);
    c.quadraticCurveTo((from.x + to.x) / 2, from.y - 35, to.x, to.y);
    c.stroke();
  }
  c.restore();

  // Draw each Alembic unit with its input and output points
  for (const u of units) {
    // Unit body
    c.save();
    c.fillStyle = "#2b1f14";
    c.strokeStyle = "#d4a64a";
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(u.x, u.y, u.r, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Label
    c.fillStyle = "#f4e6c8";
    c.font = "bold 11px Georgia, serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(u.id, u.x, u.y);

    c.fillStyle = "#3a2818";
    c.font = "bold 11px Georgia, serif";
    c.fillText(u.name, u.x, u.y + u.r + 14);

    // Input port (left)
    c.fillStyle = "#38bdf8";
    c.beginPath();
    c.arc(u.input.x, u.input.y, 5, 0, Math.PI * 2);
    c.fill();

    // Output port (right)
    c.fillStyle = "#fbbf24";
    c.beginPath();
    c.arc(u.output.x, u.output.y, 5, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
}

// Input Listeners
window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    togglePause();
    return;
  }
  state.keys.add(e.code);
});

window.addEventListener("keyup", (e) => {
  state.keys.delete(e.code);
});

function updatePointerPosition(e) {
  const rect = canvas.getBoundingClientRect();
  const { scale, offsetX, offsetY } = state.viewport;
  state.pointer.x = (e.clientX - rect.left - offsetX) / scale;
  state.pointer.y = (e.clientY - rect.top - offsetY) / scale;
}

canvas.addEventListener("pointerdown", (e) => {
  state.pointer.active = true;
  updatePointerPosition(e);
});

canvas.addEventListener("pointermove", (e) => {
  if (state.pointer.active) updatePointerPosition(e);
});

window.addEventListener("pointerup", () => {
  state.pointer.active = false;
});

pauseBtn.addEventListener("click", togglePause);
restartBtn.addEventListener("click", resetGame);

// Start
spawnOrb();
requestAnimationFrame(loop);
