/**
 * Compass Alembic — Alchemical Logic Puzzle
 *
 * Tile types:
 *  - "source"   : Alembic flask emitting essence (locked)
 *  - "receiver" : Crucible target that must receive essence
 *  - "straight" : 2-way straight conduit (N-S at rot=0)
 *  - "elbow"    : 90-degree elbow conduit (N-E at rot=0)
 *  - "tee"      : 3-way T-junction (N-E-W at rot=0)
 *  - "cross"    : 4-way cross conduit (N-E-S-W)
 *  - "stone"    : Solid obsidian blocker (no connections)
 */

const DIRS = ["N", "E", "S", "W"];

const DELTA = {
  N: { dr: -1, dc: 0, opposite: "S" },
  E: { dr: 0, dc: 1, opposite: "W" },
  S: { dr: 1, dc: 0, opposite: "N" },
  W: { dr: 0, dc: -1, opposite: "E" },
};

const BASE_CONNECTIONS = {
  source: ["E"],
  receiver: ["W"],
  straight: ["N", "S"],
  elbow: ["N", "E"],
  tee: ["N", "E", "W"],
  cross: ["N", "E", "S", "W"],
  stone: [],
};

const LEVELS = [
  {
    title: "Apprentice's First Drop",
    hint: "Rotate the brass conduits to guide the golden essence from the Alembic to the Crucible.",
    targetAzimuth: 90,
    size: 4,
    grid: [
      [
        { type: "source", rot: 0, locked: true },
        { type: "straight", rot: 0 },
        { type: "elbow", rot: 0 },
        { type: "stone", locked: true },
      ],
      [
        { type: "stone", locked: true },
        { type: "stone", locked: true },
        { type: "straight", rot: 1 },
        { type: "stone", locked: true },
      ],
      [
        { type: "stone", locked: true },
        { type: "elbow", rot: 2 },
        { type: "elbow", rot: 1 },
        { type: "stone", locked: true },
      ],
      [
        { type: "stone", locked: true },
        { type: "straight", rot: 1 },
        { type: "elbow", rot: 0 },
        { type: "receiver", rot: 0, locked: true },
      ],
    ],
  },
  {
    title: "Cardinal Alignment",
    hint: "Use the T-junction to split the flow, or route around the obsidian pillars.",
    size: 4,
    grid: [
      [
        { type: "source", rot: 1, locked: true },
        { type: "stone", locked: true },
        { type: "receiver", rot: 2, locked: true },
        { type: "stone", locked: true },
      ],
      [
        { type: "elbow", rot: 2 },
        { type: "tee", rot: 2 },
        { type: "elbow", rot: 0 },
        { type: "stone", locked: true },
      ],
      [
        { type: "stone", locked: true },
        { type: "straight", rot: 1 },
        { type: "stone", locked: true },
        { type: "stone", locked: true },
      ],
      [
        { type: "stone", locked: true },
        { type: "elbow", rot: 1 },
        { type: "straight", rot: 0 },
        { type: "receiver", rot: 0, locked: true },
      ],
    ],
  },
  {
    title: "Twin Crucibles",
    hint: "Both crucibles must be energized simultaneously to complete the distillation.",
    size: 5,
    grid: [
      [
        { type: "stone", locked: true },
        { type: "stone", locked: true },
        { type: "source", rot: 1, locked: true },
        { type: "stone", locked: true },
        { type: "stone", locked: true },
      ],
      [
        { type: "receiver", rot: 2, locked: true },
        { type: "elbow", rot: 0 },
        { type: "tee", rot: 0 },
        { type: "elbow", rot: 1 },
        { type: "receiver", rot: 0, locked: true },
      ],
      [
        { type: "straight", rot: 1 },
        { type: "stone", locked: true },
        { type: "straight", rot: 1 },
        { type: "stone", locked: true },
        { type: "straight", rot: 1 },
      ],
      [
        { type: "elbow", rot: 1 },
        { type: "straight", rot: 0 },
        { type: "tee", rot: 2 },
        { type: "straight", rot: 0 },
        { type: "elbow", rot: 2 },
      ],
      [
        { type: "stone", locked: true },
        { type: "stone", locked: true },
        { type: "stone", locked: true },
        { type: "stone", locked: true },
        { type: "stone", locked: true },
      ],
    ],
  },
  {
    title: "The Brass Labyrinth",
    hint: "A central cross-conduit can bridge four directions at once.",
    size: 5,
    grid: [
      [
        { type: "source", rot: 0, locked: true },
        { type: "elbow", rot: 1 },
        { type: "stone", locked: true },
        { type: "elbow", rot: 3 },
        { type: "receiver", rot: 0, locked: true },
      ],
      [
        { type: "stone", locked: true },
        { type: "straight", rot: 1 },
        { type: "stone", locked: true },
        { type: "straight", rot: 1 },
        { type: "stone", locked: true },
      ],
      [
        { type: "receiver", rot: 2, locked: true },
        { type: "tee", rot: 1 },
        { type: "cross", rot: 0 },
        { type: "tee", rot: 3 },
        { type: "stone", locked: true },
      ],
      [
        { type: "stone", locked: true },
        { type: "stone", locked: true },
        { type: "straight", rot: 1 },
        { type: "stone", locked: true },
        { type: "stone", locked: true },
      ],
      [
        { type: "stone", locked: true },
        { type: "stone", locked: true },
        { type: "elbow", rot: 1 },
        { type: "straight", rot: 0 },
        { type: "receiver", rot: 0, locked: true },
      ],
    ],
  },
  {
    title: "Grand Alembic",
    hint: "Energize all three crucibles around the locked compass core.",
    size: 5,
    grid: [
      [
        { type: "receiver", rot: 2, locked: true },
        { type: "elbow", rot: 0 },
        { type: "tee", rot: 1 },
        { type: "elbow", rot: 2 },
        { type: "receiver", rot: 0, locked: true },
      ],
      [
        { type: "stone", locked: true },
        { type: "stone", locked: true },
        { type: "straight", rot: 1 },
        { type: "stone", locked: true },
        { type: "stone", locked: true },
      ],
      [
        { type: "source", rot: 0, locked: true },
        { type: "straight", rot: 1 },
        { type: "cross", rot: 0, locked: true },
        { type: "straight", rot: 1 },
        { type: "receiver", rot: 0, locked: true },
      ],
      [
        { type: "stone", locked: true },
        { type: "stone", locked: true },
        { type: "straight", rot: 1 },
        { type: "stone", locked: true },
        { type: "stone", locked: true },
      ],
      [
        { type: "stone", locked: true },
        { type: "stone", locked: true },
        { type: "stone", locked: true },
        { type: "stone", locked: true },
        { type: "stone", locked: true },
      ],
    ],
  },
];

// Application State
let currentLevelIndex = 0;
let moves = 0;
let gridState = [];
let hasWon = false;
let soundEnabled = true;

let score = 0;
let timeLeft = 60;
let flaskTemp = 320;
let purity = 0;
let combo = 1;
let lives = 3;
let timerInterval = null;

// Lightweight Web Audio synth for UI & tile feedback
let audioCtx = null;
function playTone(freq, duration = 0.08, type = "sine") {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}

// DOM Elements
const boardEl = document.getElementById("board");
const levelDisplayEl = document.getElementById("level-display");
const timerDisplayEl = document.getElementById("timer-display");
const scoreDisplayEl = document.getElementById("score-display");
const tempDisplayEl = document.getElementById("temp-display");
const purityDisplayEl = document.getElementById("purity-display");
const comboDisplayEl = document.getElementById("combo-display");
const livesDisplayEl = document.getElementById("lives-display");
const movesDisplayEl = document.getElementById("moves-display");
const receiversDisplayEl = document.getElementById("receivers-display");
const levelTitleEl = document.getElementById("level-title");
const levelHintEl = document.getElementById("level-hint");
const statusMessageEl = document.getElementById("status-message");

const prevLevelBtn = document.getElementById("prev-level-btn");
const nextLevelBtn = document.getElementById("next-level-btn");
const resetBtn = document.getElementById("reset-btn");
const howToBtn = document.getElementById("how-to-btn");
const menuBtn = document.getElementById("menu-btn");

const mainMenuModal = document.getElementById("main-menu-modal");
const menuPlayBtn = document.getElementById("menu-play-btn");
const menuLevelsBtn = document.getElementById("menu-levels-btn");
const menuInstructionsBtn = document.getElementById("menu-instructions-btn");
const menuSoundBtn = document.getElementById("menu-sound-btn");
const menuRestartBtn = document.getElementById("menu-restart-btn");

const levelSelectModal = document.getElementById("level-select-modal");
const levelGridEl = document.getElementById("level-grid");
const closeLevelsBtn = document.getElementById("close-levels-btn");

const azimuthDialEl = document.getElementById("azimuth-dial");
const azimuthNeedleEl = document.getElementById("azimuth-needle");
const azimuthDegEl = document.getElementById("azimuth-deg");

let azimuthAngle = 0;
let isDraggingAzimuth = false;
let vaporCondensed = false;

function getCardinalLabel(deg) {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

function setAzimuthAngle(deg) {
  azimuthAngle = ((deg % 360) + 360) % 360;
  const rounded = Math.round(azimuthAngle) % 360;
  azimuthNeedleEl.style.transform = `rotate(${azimuthAngle}deg)`;

  const target = LEVELS[currentLevelIndex].targetAzimuth ?? 90;
  const diff = Math.abs(((rounded - target + 540) % 360) - 180);

  if (diff <= 10) {
    azimuthDegEl.textContent = `${String(rounded).padStart(3, "0")}° ${getCardinalLabel(rounded)} ✓`;
    azimuthDegEl.style.color = "var(--success)";
    if (!vaporCondensed) {
      vaporCondensed = true;
      score += 50 * combo;
      combo++;
      scoreDisplayEl.textContent = String(score);
      comboDisplayEl.textContent = `x${combo}`;
      statusMessageEl.textContent = `Vapor condensed at ${target}° ${getCardinalLabel(target)}! (+${50 * (combo - 1)} pts)`;
      playTone(660, 0.14, "sine");
    }
  } else {
    azimuthDegEl.style.color = "var(--essence)";
    azimuthDegEl.textContent = `${String(rounded).padStart(3, "0")}° ${getCardinalLabel(rounded)} (Target: ${target}°)`;
  }
}

function updateAzimuthFromPointer(e) {
  const rect = azimuthDialEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const rad = Math.atan2(e.clientY - cy, e.clientX - cx);
  const deg = (rad * 180) / Math.PI + 90;
  setAzimuthAngle(deg);
}

azimuthDialEl.addEventListener("pointerdown", (e) => {
  isDraggingAzimuth = true;
  updateAzimuthFromPointer(e);
});

window.addEventListener("pointermove", (e) => {
  if (isDraggingAzimuth) updateAzimuthFromPointer(e);
});

window.addEventListener("pointerup", () => {
  isDraggingAzimuth = false;
});

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "q" || e.key === "Q") {
    setAzimuthAngle(azimuthAngle - 5);
  } else if (e.key === "ArrowRight" || e.key === "e" || e.key === "E") {
    setAzimuthAngle(azimuthAngle + 5);
  }
});

const victoryModal = document.getElementById("victory-modal");
const victorySummaryEl = document.getElementById("victory-summary");
const replayLevelBtn = document.getElementById("replay-level-btn");
const modalNextBtn = document.getElementById("modal-next-btn");

const rulesModal = document.getElementById("rules-modal");
const closeRulesBtn = document.getElementById("close-rules-btn");

/**
 * Returns the active cardinal directions for a tile given its type and rotation (0..3).
 */
function getConnections(tile) {
  const base = BASE_CONNECTIONS[tile.type] || [];
  const rot = ((tile.rot || 0) % 4 + 4) % 4;
  return base.map((dir) => {
    const idx = DIRS.indexOf(dir);
    return DIRS[(idx + rot) % 4];
  });
}

/**
 * Loads a level by index, clones its grid, and renders the board.
 */
function loadLevel(index) {
  currentLevelIndex = Math.max(0, Math.min(index, LEVELS.length - 1));
  const level = LEVELS[currentLevelIndex];

  moves = 0;
  hasWon = false;
  vaporCondensed = false;
  timeLeft = 60;
  flaskTemp = 320;
  setAzimuthAngle(azimuthAngle);
  gridState = level.grid.map((row) =>
    row.map((cell) => ({
      type: cell.type,
      rot: cell.rot || 0,
      locked: Boolean(cell.locked),
      energized: false,
    }))
  );

  victoryModal.classList.add("hidden");
  levelTitleEl.textContent = level.title;
  levelHintEl.textContent = level.hint;
  statusMessageEl.textContent = "Click any rotatable brass tile to turn it 90° clockwise.";

  prevLevelBtn.disabled = currentLevelIndex === 0;
  nextLevelBtn.disabled = currentLevelIndex === LEVELS.length - 1;

  evaluateFlow();
  renderBoard();
}

/**
 * Breadth-first search from all source tiles to determine which tiles are energized.
 */
function evaluateFlow() {
  const size = gridState.length;
  const queue = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      gridState[r][c].energized = false;
      if (gridState[r][c].type === "source") {
        gridState[r][c].energized = true;
        queue.push({ r, c });
      }
    }
  }

  while (queue.length > 0) {
    const { r, c } = queue.shift();
    const current = gridState[r][c];
    const conns = getConnections(current);

    for (const dir of conns) {
      const { dr, dc, opposite } = DELTA[dir];
      const nr = r + dr;
      const nc = c + dc;

      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;

      const neighbor = gridState[nr][nc];
      if (neighbor.energized) continue;

      const neighborConns = getConnections(neighbor);
      if (neighborConns.includes(opposite)) {
        neighbor.energized = true;
        queue.push({ r: nr, c: nc });
      }
    }
  }

  updateHudAndCheckWin();
}

/**
 * Updates HUD counters and checks if all receivers are energized.
 */
function updateHudAndCheckWin() {
  let totalReceivers = 0;
  let energizedReceivers = 0;

  for (const row of gridState) {
    for (const tile of row) {
      if (tile.type === "receiver") {
        totalReceivers++;
        if (tile.energized) energizedReceivers++;
      }
    }
  }

  levelDisplayEl.textContent = `${currentLevelIndex + 1} / ${LEVELS.length}`;
  timerDisplayEl.textContent = `${timeLeft}s`;
  scoreDisplayEl.textContent = String(score);
  tempDisplayEl.textContent = `${flaskTemp}°C`;
  purity = totalReceivers > 0 ? Math.round((energizedReceivers / totalReceivers) * 100) : 0;
  purityDisplayEl.textContent = `${purity}%`;
  comboDisplayEl.textContent = `x${combo}`;
  livesDisplayEl.textContent = "❤️".repeat(Math.max(0, lives)) || "0";
  movesDisplayEl.textContent = String(moves);
  receiversDisplayEl.textContent = `${energizedReceivers} / ${totalReceivers}`;

  if (totalReceivers > 0 && energizedReceivers === totalReceivers && !hasWon) {
    hasWon = true;
    score += (100 + timeLeft * 2) * combo;
    combo++;
    scoreDisplayEl.textContent = String(score);
    comboDisplayEl.textContent = `x${combo}`;
    statusMessageEl.textContent = "All crucibles energized! Distillation complete.";
    victorySummaryEl.textContent = `You aligned "${LEVELS[currentLevelIndex].title}" in ${moves} move${moves === 1 ? "" : "s"}.`;
    modalNextBtn.style.display = currentLevelIndex < LEVELS.length - 1 ? "inline-block" : "none";
    setTimeout(() => {
      victoryModal.classList.remove("hidden");
    }, 260);
  }
}

/**
 * Renders the puzzle grid into #board.
 */
function renderBoard() {
  const size = gridState.length;
  boardEl.style.gridTemplateColumns = `repeat(${size}, auto)`;
  boardEl.innerHTML = "";

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const tile = gridState[r][c];
      const tileEl = document.createElement("button");
      tileEl.type = "button";
      tileEl.className = "tile";
      if (tile.locked) tileEl.classList.add("locked");
      if (tile.type === "stone") tileEl.classList.add("stone");
      if (tile.energized) tileEl.classList.add("energized");

      tileEl.setAttribute("aria-label", `Row ${r + 1} Column ${c + 1}, ${tile.type}`);

      const innerEl = document.createElement("div");
      innerEl.className = "tile-inner";
      innerEl.style.transform = `rotate(${tile.rot * 90}deg)`;

      // Draw base pipe arms (rotation is handled by .tile-inner transform)
      const baseArms = BASE_CONNECTIONS[tile.type] || [];
      for (const dir of baseArms) {
        const arm = document.createElement("div");
        arm.className = `pipe-arm arm-${dir}`;
        innerEl.appendChild(arm);
      }

      if (baseArms.length > 0) {
        const hub = document.createElement("div");
        hub.className = "pipe-hub";
        innerEl.appendChild(hub);
      }

      tileEl.appendChild(innerEl);

      if (tile.type === "source") {
        const badge = document.createElement("span");
        badge.className = "tile-badge";
        badge.textContent = "⚗️";
        tileEl.appendChild(badge);
      } else if (tile.type === "receiver") {
        const badge = document.createElement("span");
        badge.className = "tile-badge";
        badge.textContent = "🏺";
        tileEl.appendChild(badge);
      } else if (tile.locked && tile.type !== "stone") {
        const pin = document.createElement("span");
        pin.className = "lock-pin";
        pin.textContent = "🔒";
        tileEl.appendChild(pin);
      }

      if (!tile.locked && tile.type !== "stone") {
        tileEl.addEventListener("click", () => handleTileClick(r, c));
      }

      boardEl.appendChild(tileEl);
    }
  }
}

function countEnergizedTiles() {
  let count = 0;
  for (const row of gridState) {
    for (const tile of row) {
      if (tile.energized) count++;
    }
  }
  return count;
}

/**
 * Rotates a tile 90 degrees clockwise and re-evaluates essence flow.
 */
function handleTileClick(r, c) {
  if (hasWon) return;
  const tile = gridState[r][c];
  if (tile.locked || tile.type === "stone") return;

  const prevEnergized = countEnergizedTiles();
  tile.rot = (tile.rot + 1) % 4;
  moves++;
  playTone(420, 0.06, "triangle");
  evaluateFlow();
  const nextEnergized = countEnergizedTiles();

  // Correct operation maintains/cools safe temperature; incorrect operation increases temperature
  if (nextEnergized > prevEnergized) {
    flaskTemp = Math.max(320, flaskTemp - 10);
    tempDisplayEl.style.color = "var(--success)";
  } else {
    flaskTemp = Math.min(460, flaskTemp + 15);
    tempDisplayEl.style.color = flaskTemp >= 420 ? "#f87171" : "var(--essence)";
  }
  tempDisplayEl.textContent = `${flaskTemp}°C`;

  if (flaskTemp >= 450 && !hasWon) {
    lives = Math.max(0, lives - 1);
    combo = 1;
    if (lives === 0) {
      score = 0;
      lives = 3;
      statusMessageEl.textContent = "Flask overheated! Out of lives — restarting from Level 1.";
      loadLevel(0);
    } else {
      statusMessageEl.textContent = "Flask overheated (450°C)! Lost 1 life.";
      loadLevel(currentLevelIndex);
    }
    return;
  }

  renderBoard();
}

function startTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (hasWon || !mainMenuModal.classList.contains("hidden")) return;
    timeLeft = Math.max(0, timeLeft - 1);
    timerDisplayEl.textContent = `${timeLeft}s`;
    if (timeLeft === 0) {
      lives = Math.max(0, lives - 1);
      combo = 1;
      if (lives === 0) {
        score = 0;
        lives = 3;
        statusMessageEl.textContent = "Out of lives! Restarting from Level 1.";
        loadLevel(0);
      } else {
        statusMessageEl.textContent = "Time expired! Lost 1 life.";
        loadLevel(currentLevelIndex);
      }
    }
  }, 1000);
}

function renderLevelSelect() {
  levelGridEl.innerHTML = "";
  LEVELS.forEach((lvl, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-secondary level-item-btn";
    btn.innerHTML = `<span>${idx + 1}. ${lvl.title}</span><span>${lvl.size}x${lvl.size}</span>`;
    btn.addEventListener("click", () => {
      levelSelectModal.classList.add("hidden");
      mainMenuModal.classList.add("hidden");
      loadLevel(idx);
    });
    levelGridEl.appendChild(btn);
  });
}

// Event Listeners
prevLevelBtn.addEventListener("click", () => loadLevel(currentLevelIndex - 1));
nextLevelBtn.addEventListener("click", () => loadLevel(currentLevelIndex + 1));
resetBtn.addEventListener("click", () => loadLevel(currentLevelIndex));
replayLevelBtn.addEventListener("click", () => loadLevel(currentLevelIndex));
modalNextBtn.addEventListener("click", () => loadLevel(currentLevelIndex + 1));

howToBtn.addEventListener("click", () => rulesModal.classList.remove("hidden"));
closeRulesBtn.addEventListener("click", () => rulesModal.classList.add("hidden"));

menuBtn.addEventListener("click", () => mainMenuModal.classList.remove("hidden"));
menuPlayBtn.addEventListener("click", () => mainMenuModal.classList.add("hidden"));
menuLevelsBtn.addEventListener("click", () => {
  renderLevelSelect();
  levelSelectModal.classList.remove("hidden");
});
closeLevelsBtn.addEventListener("click", () => levelSelectModal.classList.add("hidden"));
menuInstructionsBtn.addEventListener("click", () => rulesModal.classList.remove("hidden"));
menuSoundBtn.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  menuSoundBtn.textContent = soundEnabled ? "🔊 Sound: On" : "🔇 Sound: Off";
  if (soundEnabled) playTone(560, 0.08, "sine");
});
menuRestartBtn.addEventListener("click", () => {
  mainMenuModal.classList.add("hidden");
  score = 0;
  combo = 1;
  lives = 3;
  loadLevel(0);
});

// Initialize game
loadLevel(0);
startTimer();
