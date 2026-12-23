const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const timerEl = document.getElementById("timerDisplay");
const distanceEl = document.getElementById("distanceDisplay");
const coinsEl = document.getElementById("coinsDisplay");
const livesEl = document.getElementById("livesDisplay");
const energyEl = document.getElementById("energyDisplay");
const levelEl = document.getElementById("levelDisplay");
const stateEl = document.getElementById("gameState");

const titleScreen = document.getElementById("titleScreen");
const menuButtons = document.querySelector(".menu-buttons");
const playBtn = document.getElementById("playBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const levelSelectBtn = document.getElementById("levelSelectBtn");
const soundBtn = document.getElementById("soundBtn");

const instructionsPanel = document.getElementById("instructionsPanel");
const closeInstructionsBtn = document.getElementById("closeInstructionsBtn");
const levelSelectPanel = document.getElementById("levelSelectPanel");
const closeLevelSelectBtn = document.getElementById("closeLevelSelectBtn");
const levelOptions = document.querySelectorAll(".level-option");

const levelCompleteScreen = document.getElementById("levelCompleteScreen");
const levelCompleteStats = document.getElementById("levelCompleteStats");
const nextLevelBtn = document.getElementById("nextLevelBtn");
const replayLevelBtn = document.getElementById("replayLevelBtn");
const backToMenuBtn = document.getElementById("backToMenuBtn");

const GAME_STATES = {
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  GAME_OVER: "GAME_OVER",
  VICTORY: "VICTORY",
};

const game = {
  state: GAME_STATES.MENU,
  score: 0,
  timer: 60,
  distance: 0,
  coins: 0,
  lives: 3,
  energy: 100,
  level: 1,
  soundEnabled: true,
  lastTime: 0,
};

const GRAVITY = 1500;
const FALL_GRAVITY_MULTIPLIER = 1.35;
const MAX_FALL_SPEED = 900;
const WORLD_WIDTH = 3200;

const camera = {
  x: 0,
};

// Distant parallax city buildings
const bgBuildings = [
  { x: 40, w: 90, h: 240, color: "#0f172a" },
  { x: 150, w: 120, h: 310, color: "#131c31" },
  { x: 300, w: 80, h: 200, color: "#0f172a" },
  { x: 410, w: 140, h: 340, color: "#131c31" },
  { x: 580, w: 100, h: 260, color: "#0f172a" },
  { x: 710, w: 130, h: 290, color: "#131c31" },
  { x: 870, w: 110, h: 230, color: "#0f172a" },
  { x: 1010, w: 150, h: 350, color: "#131c31" },
  { x: 1190, w: 95, h: 270, color: "#0f172a" },
  { x: 1320, w: 135, h: 300, color: "#131c31" },
];

// Active level data (populated by loadLevel)
let buildings = [];
let platforms = [];
let obstacles = [];
let ladders = [];
let coins = [];
let routeGuides = [];
let switches = [];
let gatedPlatforms = [];

function loadLevel(level) {
  if (level === 1) {
    game.timer = 60;
    game.lives = 3;
    buildings = [
      { x: 0, y: 480, w: 420, color: "#1e293b", ledge: "#475569" },
      { x: 460, y: 455, w: 380, color: "#263349", ledge: "#64748b" },
      { x: 885, y: 475, w: 400, color: "#1e293b", ledge: "#475569" },
      { x: 1330, y: 440, w: 420, color: "#263349", ledge: "#64748b" },
      { x: 1795, y: 460, w: 420, color: "#1e293b", ledge: "#475569" },
      { x: 2260, y: 430, w: 420, color: "#263349", ledge: "#64748b" },
      { x: 2725, y: 450, w: 475, color: "#1e293b", ledge: "#475569" },
    ];
    platforms = [
      { x: 380, y: 420, w: 120, h: 14 },
      { x: 810, y: 415, w: 120, h: 14 },
      { x: 1260, y: 400, w: 120, h: 14 },
      { x: 1720, y: 405, w: 120, h: 14 },
      { x: 2190, y: 390, w: 120, h: 14 },
      { x: 2655, y: 395, w: 120, h: 14 },
    ];
    obstacles = [
      { x: 640, y: 455 - 24, w: 28, h: 24, type: "ac" },
      { x: 1080, y: 475 - 24, w: 26, h: 24, type: "vent" },
      { x: 1540, y: 440 - 24, w: 28, h: 24, type: "ac" },
      { x: 2000, y: 460 - 24, w: 26, h: 24, type: "vent" },
      { x: 2470, y: 430 - 24, w: 28, h: 24, type: "ac" },
    ];
    ladders = [
      { x: 390, y: 420, w: 28, h: 60 },
      { x: 820, y: 415, w: 28, h: 40 },
      { x: 1270, y: 400, w: 28, h: 75 },
      { x: 1730, y: 405, w: 28, h: 35 },
      { x: 2200, y: 390, w: 28, h: 70 },
      { x: 2665, y: 395, w: 28, h: 35 },
    ];
    routeGuides = [
      { x: 340, y: 445, label: "JUMP ➜" },
      { x: 775, y: 425, label: "STEP ➜" },
      { x: 1220, y: 440, label: "CLIMB ▲" },
      { x: 1685, y: 410, label: "JUMP ➜" },
      { x: 2155, y: 425, label: "HOP ➜" },
      { x: 2620, y: 400, label: "SPRINT ➜" },
    ];
    switches = [];
    gatedPlatforms = [];
  } else {
    // Harder stage (Level 2+): narrower rooftops, wider gaps, environmental switches, limited resources
    game.timer = 45;
    game.lives = 2;
    buildings = [
      { x: 0, y: 480, w: 300, color: "#1e293b", ledge: "#475569" },
      { x: 460, y: 420, w: 260, color: "#263349", ledge: "#64748b" },
      { x: 860, y: 480, w: 260, color: "#1e293b", ledge: "#475569" },
      { x: 1290, y: 390, w: 240, color: "#263349", ledge: "#64748b" },
      { x: 1720, y: 450, w: 280, color: "#1e293b", ledge: "#475569" },
      { x: 2180, y: 380, w: 260, color: "#263349", ledge: "#64748b" },
      { x: 2620, y: 430, w: 580, color: "#1e293b", ledge: "#475569" },
    ];
    platforms = [
      { x: 340, y: 440, w: 90, h: 14 },
      { x: 1160, y: 410, w: 90, h: 14 },
      { x: 2040, y: 400, w: 95, h: 14 },
    ];
    obstacles = [
      { x: 540, y: 420 - 30, w: 30, h: 30, type: "ac" },
      { x: 960, y: 480 - 32, w: 28, h: 32, type: "vent" },
      { x: 1380, y: 390 - 30, w: 30, h: 30, type: "ac" },
      { x: 1830, y: 450 - 32, w: 28, h: 32, type: "vent" },
      { x: 2290, y: 380 - 30, w: 30, h: 30, type: "ac" },
      { x: 2780, y: 430 - 32, w: 30, h: 32, type: "vent" },
    ];
    ladders = [
      { x: 1180, y: 410, w: 28, h: 70 },
      { x: 2060, y: 400, w: 28, h: 50 },
    ];
    routeGuides = [
      { x: 230, y: 445, label: "SWITCH ➜" },
      { x: 1580, y: 415, label: "BRIDGE ▲" },
    ];
    switches = [
      { id: "s1", x: 240, y: 480 - 22, w: 24, h: 22, active: false, wasTouching: false },
      { id: "s2", x: 1460, y: 390 - 22, w: 24, h: 22, active: false, wasTouching: false },
    ];
    gatedPlatforms = [
      { switchId: "s1", x: 740, y: 445, w: 100, h: 14, invert: false },
      { switchId: "s1", x: 340, y: 380, w: 90, h: 14, invert: true },
      { switchId: "s2", x: 1560, y: 415, w: 130, h: 14, invert: false },
      { switchId: "s2", x: 1160, y: 360, w: 90, h: 14, invert: true },
    ];
  }

  coins = [
    { x: 220, y: 440, collected: false },
    { x: 540, y: 370, collected: false },
    { x: 900, y: 430, collected: false },
    { x: 1380, y: 340, collected: false },
    { x: 1830, y: 400, collected: false },
    { x: 2290, y: 330, collected: false },
    { x: 2700, y: 380, collected: false },
  ];
}

const player = {
  x: 120,
  y: 480 - 56,
  width: 36,
  height: 56,
  vx: 0,
  vy: 0,
  speed: 310,
  groundAccel: 2200,
  groundDecel: 2600,
  airAccel: 1400,
  airDecel: 600,
  jumpForce: -580,
  onGround: true,
  isClimbing: false,
  coyoteTimer: 0,
  jumpBufferTimer: 0,
  facing: 1,
  state: "idle", // "idle" | "running" | "jumping" | "landing"
  animTimer: 0,
  landingTimer: 0,
  color: "#38bdf8",
};

const dustParticles = [];

const keys = new Set();
const touchInput = {
  left: false,
  right: false,
  jump: false,
};

function bindTouchButton(btn, key) {
  const press = (e) => {
    e.preventDefault();
    touchInput[key] = true;
    btn.classList.add("pressed");
  };
  const release = (e) => {
    e.preventDefault();
    touchInput[key] = false;
    btn.classList.remove("pressed");
  };

  btn.addEventListener("pointerdown", press);
  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointercancel", release);
  btn.addEventListener("pointerleave", release);
}

bindTouchButton(document.getElementById("leftBtn"), "left");
bindTouchButton(document.getElementById("rightBtn"), "right");
bindTouchButton(document.getElementById("jumpBtn"), "jump");

window.addEventListener("keydown", (e) => {
  keys.add(e.code);

  if (e.code === "Space") {
    e.preventDefault();
    toggleGameState();
  }
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

function toggleGameState() {
  if (game.state === GAME_STATES.MENU || game.state === GAME_STATES.GAME_OVER || game.state === GAME_STATES.VICTORY) {
    resetGame();
    game.state = GAME_STATES.PLAYING;
  } else if (game.state === GAME_STATES.PLAYING) {
    game.state = GAME_STATES.PAUSED;
  } else if (game.state === GAME_STATES.PAUSED) {
    game.state = GAME_STATES.PLAYING;
  }
  updateHud();
}

const FINISH_X = WORLD_WIDTH - 140;

function resetGame() {
  game.score = 0;
  game.distance = 0;
  game.coins = 0;
  game.energy = 100;
  loadLevel(game.level);
  respawnPlayer();
  updateHud();
}

function respawnPlayer() {
  camera.x = 0;
  dustParticles.length = 0;
  player.x = 120;
  player.y = 480 - player.height;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.isClimbing = false;
  player.coyoteTimer = 0;
  player.jumpBufferTimer = 0;
  player.facing = 1;
  player.state = "idle";
  player.animTimer = 0;
  player.landingTimer = 0;
}

function loseLife() {
  game.lives -= 1;
  if (game.lives <= 0) {
    game.lives = 0;
    game.state = GAME_STATES.GAME_OVER;
  } else {
    respawnPlayer();
  }
  updateHud();
}

playBtn.addEventListener("click", () => {
  resetGame();
  game.state = GAME_STATES.PLAYING;
  updateHud();
});

instructionsBtn.addEventListener("click", () => {
  menuButtons.classList.add("hidden");
  instructionsPanel.classList.remove("hidden");
});

closeInstructionsBtn.addEventListener("click", () => {
  instructionsPanel.classList.add("hidden");
  menuButtons.classList.remove("hidden");
});

levelSelectBtn.addEventListener("click", () => {
  menuButtons.classList.add("hidden");
  levelSelectPanel.classList.remove("hidden");
});

closeLevelSelectBtn.addEventListener("click", () => {
  levelSelectPanel.classList.add("hidden");
  menuButtons.classList.remove("hidden");
});

levelOptions.forEach((btn) => {
  btn.addEventListener("click", () => {
    levelOptions.forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    game.level = Number(btn.dataset.level);
    updateHud();
  });
});

soundBtn.addEventListener("click", () => {
  game.soundEnabled = !game.soundEnabled;
  soundBtn.textContent = `Sound: ${game.soundEnabled ? "ON" : "OFF"}`;
});

nextLevelBtn.addEventListener("click", () => {
  game.level = game.level < 3 ? game.level + 1 : 1;
  levelOptions.forEach((b) => {
    b.classList.toggle("selected", Number(b.dataset.level) === game.level);
  });
  resetGame();
  game.state = GAME_STATES.PLAYING;
  updateHud();
});

replayLevelBtn.addEventListener("click", () => {
  resetGame();
  game.state = GAME_STATES.PLAYING;
  updateHud();
});

backToMenuBtn.addEventListener("click", () => {
  game.state = GAME_STATES.MENU;
  updateHud();
});

function updateHud() {
  scoreEl.textContent = game.score;
  timerEl.textContent = `${Math.ceil(game.timer)}s`;
  distanceEl.textContent = `${game.distance}m`;
  coinsEl.textContent = game.coins;
  livesEl.textContent = game.lives;
  energyEl.textContent = `${Math.round(game.energy)}%`;
  levelEl.textContent = game.level;
  stateEl.textContent = game.state;
  titleScreen.classList.toggle("hidden", game.state !== GAME_STATES.MENU);
  levelCompleteScreen.classList.toggle("hidden", game.state !== GAME_STATES.VICTORY);
  if (game.state === GAME_STATES.VICTORY) {
    levelCompleteStats.textContent = `Level ${game.level} Cleared — Score: ${game.score} | Coins: ${game.coins}`;
  }
}

function spawnLandingDust(x, y) {
  for (let i = 0; i < 6; i++) {
    dustParticles.push({
      x: x + (Math.random() - 0.5) * 16,
      y: y - 2,
      vx: (Math.random() - 0.5) * 120,
      vy: -20 - Math.random() * 50,
      life: 0.25 + Math.random() * 0.15,
      maxLife: 0.4,
      size: 3 + Math.random() * 3,
    });
  }
}

function update(dt) {
  if (game.state !== GAME_STATES.PLAYING) return;

  // Countdown timer
  game.timer = Math.max(0, game.timer - dt);
  if (game.timer <= 0) {
    game.state = GAME_STATES.GAME_OVER;
    updateHud();
    return;
  }

  let moveDir = 0;
  if (keys.has("ArrowLeft") || keys.has("KeyA") || touchInput.left) moveDir -= 1;
  if (keys.has("ArrowRight") || keys.has("KeyD") || touchInput.right) moveDir += 1;

  // Smooth horizontal acceleration & deceleration
  const accel = player.onGround ? player.groundAccel : player.airAccel;
  const decel = player.onGround ? player.groundDecel : player.airDecel;

  if (moveDir !== 0) {
    player.facing = moveDir;
    const targetVx = moveDir * player.speed;
    const diff = targetVx - player.vx;
    const step = accel * dt;
    player.vx += Math.abs(diff) <= step ? diff : Math.sign(diff) * step;
  } else {
    const step = decel * dt;
    player.vx = Math.abs(player.vx) <= step ? 0 : player.vx - Math.sign(player.vx) * step;
  }

  // Check ladder overlap
  const playerCenterX = player.x + player.width / 2;
  const playerBottom = player.y + player.height;
  const activeLadder = ladders.find(
    (l) =>
      playerCenterX >= l.x &&
      playerCenterX <= l.x + l.w &&
      playerBottom >= l.y &&
      player.y <= l.y + l.h
  );

  const upPressed = keys.has("ArrowUp") || keys.has("KeyW") || touchInput.jump;
  const downPressed = keys.has("ArrowDown") || keys.has("KeyS");

  if (activeLadder && (upPressed || downPressed)) {
    player.isClimbing = true;
    player.onGround = false;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
  } else if (!activeLadder) {
    player.isClimbing = false;
  }

  if (player.isClimbing && activeLadder) {
    const climbSpeed = 200;
    player.vy = 0;
    if (upPressed) player.vy = -climbSpeed;
    if (downPressed) player.vy = climbSpeed;
    player.vx *= 0.6;
  } else {
    // Coyote time & jump buffer
    if (player.onGround) {
      player.coyoteTimer = 0.1;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (upPressed) {
      player.jumpBufferTimer = 0.12;
    } else {
      player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
    }

    if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0 && game.energy >= 12) {
      player.vy = player.jumpForce;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.jumpBufferTimer = 0;
      player.landingTimer = 0;
      game.energy = Math.max(0, game.energy - 12);
    }

    // Variable jump height (cut upward velocity if jump released early)
    if (!upPressed && player.vy < -180) {
      player.vy += GRAVITY * 1.8 * dt;
    }

    // Apply gravity (stronger when falling)
    const gravMultiplier = player.vy > 0 ? FALL_GRAVITY_MULTIPLIER : 1;
    player.vy = Math.min(MAX_FALL_SPEED, player.vy + GRAVITY * gravMultiplier * dt);
  }

  const prevBottom = player.y + player.height;

  // Move horizontally and resolve building side-wall collisions
  player.x += player.vx * dt;
  for (const b of buildings) {
    const overlapsY = player.y + player.height > b.y + 6 && player.y < canvas.height;
    const overlapsX = player.x + player.width > b.x && player.x < b.x + b.w;
    if (overlapsX && overlapsY) {
      if (player.vx > 0) {
        player.x = b.x - player.width;
      } else if (player.vx < 0) {
        player.x = b.x + b.w;
      }
    }
  }

  // Clamp player inside world horizontal & top boundaries
  player.x = Math.max(0, Math.min(WORLD_WIDTH - player.width, player.x));

  // Move vertically
  player.y += player.vy * dt;
  if (player.y < 0) {
    player.y = 0;
    player.vy = 0;
  }

  // Platform & rooftop collision (top-surface landing)
  const wasOnGround = player.onGround;
  player.onGround = false;

  if (player.vy >= 0) {
    const curBottom = player.y + player.height;
    const activeGated = gatedPlatforms.filter((gp) => {
      const sw = switches.find((s) => s.id === gp.switchId);
      const isSwitchedOn = sw ? sw.active : false;
      return gp.invert ? !isSwitchedOn : isSwitchedOn;
    });
    const surfaces = [...buildings, ...platforms, ...activeGated];

    for (const s of surfaces) {
      const withinX = player.x + player.width > s.x + 4 && player.x < s.x + s.w - 4;
      if (withinX && prevBottom <= s.y + 6 && curBottom >= s.y) {
        player.y = s.y - player.height;
        player.vy = 0;
        player.onGround = true;
        if (!wasOnGround) {
          player.landingTimer = 0.14;
          spawnLandingDust(player.x + player.width / 2, player.y + player.height);
        }
        break;
      }
    }
  }

  // Obstacle collision (AABB) -> Lose a life
  for (const obs of obstacles) {
    const hitX = player.x + player.width - 4 > obs.x && player.x + 4 < obs.x + obs.w;
    const hitY = player.y + player.height - 2 > obs.y && player.y + 4 < obs.y + obs.h;
    if (hitX && hitY) {
      loseLife();
      return;
    }
  }

  // Fall off bottom boundary -> Lose a life
  if (player.y > canvas.height + 80) {
    loseLife();
    return;
  }

  // Environmental switches (toggle on touch to activate/deactivate linked pathways)
  for (const sw of switches) {
    const hitX = player.x + player.width > sw.x && player.x < sw.x + sw.w;
    const hitY = player.y + player.height > sw.y && player.y < sw.y + sw.h;
    const touching = hitX && hitY;
    if (touching && !sw.wasTouching) {
      sw.active = !sw.active;
      game.score += 150;
    }
    sw.wasTouching = touching;
  }

  // Limited energy resource: drains while running/climbing, regenerates when idle
  if (player.isClimbing && (upPressed || downPressed)) {
    game.energy = Math.max(0, game.energy - 15 * dt);
  } else if (player.onGround && Math.abs(player.vx) > 20) {
    game.energy = Math.max(0, game.energy - 6 * dt);
  } else if (player.onGround) {
    game.energy = Math.min(100, game.energy + 22 * dt);
  }

  // Coin collection (restores +20 energy)
  for (const c of coins) {
    if (c.collected) continue;
    const dx = player.x + player.width / 2 - c.x;
    const dy = player.y + player.height / 2 - c.y;
    if (dx * dx + dy * dy < 28 * 28) {
      c.collected = true;
      game.coins += 1;
      game.score += 100;
      game.energy = Math.min(100, game.energy + 20);
    }
  }

  // Finish line reached -> Stage Clear
  if (player.x >= FINISH_X) {
    game.score += Math.ceil(game.timer) * 20;
    game.state = GAME_STATES.VICTORY;
    updateHud();
    return;
  }

  // Update distance & HUD
  const currentDist = Math.max(0, Math.floor((player.x - 120) / 10));
  if (currentDist > game.distance) {
    game.score += (currentDist - game.distance) * 5;
    game.distance = currentDist;
  }
  updateHud();

  // Smooth camera follow
  const targetCamX = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, player.x - canvas.width * 0.3));
  camera.x += (targetCamX - camera.x) * Math.min(1, dt * 8);

  // Update landing dust particles
  for (let i = dustParticles.length - 1; i >= 0; i--) {
    const p = dustParticles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) {
      dustParticles.splice(i, 1);
    }
  }

  // Update animation state
  if (player.isClimbing) {
    player.state = "climbing";
  } else if (player.landingTimer > 0) {
    player.landingTimer = Math.max(0, player.landingTimer - dt);
    player.state = "landing";
  } else if (!player.onGround) {
    player.state = "jumping";
  } else if (Math.abs(player.vx) > 20) {
    player.state = "running";
  } else {
    player.state = "idle";
  }

  player.animTimer += dt * (player.state === "running" || player.state === "climbing" ? 14 : 4);
}

function renderOverlay(title, subtitle) {
  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#f8fafc";
  ctx.textAlign = "center";
  ctx.font = "bold 36px system-ui, sans-serif";
  ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 12);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "18px system-ui, sans-serif";
  ctx.fillText(subtitle, canvas.width / 2, canvas.height / 2 + 26);
}

function drawPlayer() {
  const cx = player.x + player.width / 2;
  const bottomY = player.y + player.height;

  // Squash and stretch based on state
  let scaleX = 1;
  let scaleY = 1;
  let bobY = 0;

  if (player.state === "running") {
    bobY = Math.abs(Math.sin(player.animTimer)) * -4;
  } else if (player.state === "jumping") {
    scaleX = 0.88;
    scaleY = 1.12;
  } else if (player.state === "landing") {
    scaleX = 1.22;
    scaleY = 0.8;
  } else {
    bobY = Math.sin(player.animTimer) * 1.5;
  }

  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale(player.facing * scaleX, scaleY);

  // Leg swing angles
  let leftLegAngle = 0;
  let rightLegAngle = 0;
  let leftArmAngle = 0;
  let rightArmAngle = 0;

  if (player.state === "running") {
    const swing = Math.sin(player.animTimer) * 0.75;
    leftLegAngle = swing;
    rightLegAngle = -swing;
    leftArmAngle = -swing * 0.8;
    rightArmAngle = swing * 0.8;
  } else if (player.state === "climbing") {
    const climbSwing = Math.sin(player.animTimer) * 0.5;
    leftLegAngle = climbSwing;
    rightLegAngle = -climbSwing;
    leftArmAngle = -1.2 + climbSwing * 0.6;
    rightArmAngle = -1.2 - climbSwing * 0.6;
  } else if (player.state === "jumping") {
    leftLegAngle = -0.45;
    rightLegAngle = 0.35;
    leftArmAngle = -0.9;
    rightArmAngle = 0.4;
  } else if (player.state === "landing") {
    leftLegAngle = -0.25;
    rightLegAngle = 0.25;
    leftArmAngle = 0.5;
    rightArmAngle = -0.5;
  }

  const hipY = -20 + bobY;
  const shoulderY = -40 + bobY;

  // Back leg
  ctx.save();
  ctx.translate(-3, hipY);
  ctx.rotate(rightLegAngle);
  ctx.fillStyle = "#0284c7";
  ctx.fillRect(-4, 0, 8, 20);
  ctx.restore();

  // Back arm
  ctx.save();
  ctx.translate(-2, shoulderY);
  ctx.rotate(rightArmAngle);
  ctx.fillStyle = "#7dd3fc";
  ctx.fillRect(-3, 0, 6, 16);
  ctx.restore();

  // Torso
  ctx.fillStyle = player.color;
  ctx.fillRect(-9, shoulderY, 18, 22);

  // Front leg
  ctx.save();
  ctx.translate(3, hipY);
  ctx.rotate(leftLegAngle);
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(-4, 0, 8, 20);
  ctx.restore();

  // Front arm
  ctx.save();
  ctx.translate(2, shoulderY);
  ctx.rotate(leftArmAngle);
  ctx.fillStyle = "#bae6fd";
  ctx.fillRect(-3, 0, 6, 16);
  ctx.restore();

  // Head
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.arc(0, shoulderY - 9, 9, 0, Math.PI * 2);
  ctx.fill();

  // Headband
  ctx.fillStyle = "#f43f5e";
  ctx.fillRect(-9, shoulderY - 13, 18, 4);

  // Eye
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(3, shoulderY - 10, 3, 3);

  ctx.restore();
}

function drawCityBackground() {
  // Night sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  skyGrad.addColorStop(0, "#090d16");
  skyGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Moon
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.arc(680 - camera.x * 0.03, 90, 28, 0, Math.PI * 2);
  ctx.fill();

  // Parallax distant skyline
  const parallaxX = camera.x * 0.25;
  for (const b of bgBuildings) {
    const drawX = b.x - (parallaxX % 1450);
    for (const offset of [0, 1450]) {
      const bx = drawX + offset;
      if (bx + b.w < 0 || bx > canvas.width) continue;
      const by = canvas.height - b.h;
      ctx.fillStyle = b.color;
      ctx.fillRect(bx, by, b.w, b.h);

      // Subtle lit windows
      ctx.fillStyle = "rgba(250, 204, 21, 0.18)";
      for (let wy = by + 18; wy < canvas.height - 20; wy += 24) {
        for (let wx = bx + 12; wx < bx + b.w - 16; wx += 20) {
          ctx.fillRect(wx, wy, 8, 10);
        }
      }
    }
  }
}

function drawBuildingsAndPlatforms() {
  // Foreground buildings (connected rooftops)
  for (const b of buildings) {
    if (b.x + b.w < camera.x || b.x > camera.x + canvas.width) continue;

    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.w, canvas.height - b.y);

    // Rooftop ledge
    ctx.fillStyle = b.ledge;
    ctx.fillRect(b.x - 2, b.y, b.w + 4, 8);

    // Building windows
    ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
    for (let wy = b.y + 24; wy < canvas.height - 20; wy += 32) {
      for (let wx = b.x + 18; wx < b.x + b.w - 24; wx += 30) {
        ctx.fillRect(wx, wy, 14, 16);
      }
    }
  }

  // Elevated platforms & connecting walkways
  for (const p of platforms) {
    if (p.x + p.w < camera.x || p.x > camera.x + canvas.width) continue;

    ctx.fillStyle = "#475569";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(p.x, p.y, p.w, 4);
  }

  // Gated platforms (bridges/pathways activated or deactivated by switches)
  for (const gp of gatedPlatforms) {
    if (gp.x + gp.w < camera.x || gp.x > camera.x + canvas.width) continue;
    const sw = switches.find((s) => s.id === gp.switchId);
    const isSwitchedOn = sw ? sw.active : false;
    const isActive = gp.invert ? !isSwitchedOn : isSwitchedOn;
    if (isActive) {
      ctx.fillStyle = gp.invert ? "#f59e0b" : "#10b981";
      ctx.fillRect(gp.x, gp.y, gp.w, gp.h);
      ctx.fillStyle = gp.invert ? "#fde68a" : "#6ee7b7";
      ctx.fillRect(gp.x, gp.y, gp.w, 4);
    } else {
      ctx.strokeStyle = "rgba(248, 113, 113, 0.5)";
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(gp.x, gp.y, gp.w, gp.h);
      ctx.setLineDash([]);
    }
  }

  // Environmental switches
  for (const sw of switches) {
    if (sw.x + sw.w < camera.x || sw.x > camera.x + canvas.width) continue;
    ctx.fillStyle = "#334155";
    ctx.fillRect(sw.x, sw.y + sw.h - 6, sw.w, 6);
    ctx.fillStyle = sw.active ? "#22c55e" : "#ef4444";
    ctx.fillRect(sw.x + 6, sw.y, sw.w - 12, sw.h - 6);
  }

  // Rooftop obstacles
  for (const obs of obstacles) {
    if (obs.x + obs.w < camera.x || obs.x > camera.x + canvas.width) continue;

    ctx.fillStyle = obs.type === "ac" ? "#dc2626" : "#ea580c";
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    ctx.fillStyle = "#fca5a5";
    ctx.fillRect(obs.x + 4, obs.y + 5, obs.w - 8, 4);
  }

  // Ladders
  for (const l of ladders) {
    if (l.x + l.w < camera.x || l.x > camera.x + canvas.width) continue;

    // Side rails
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(l.x, l.y, 4, l.h);
    ctx.fillRect(l.x + l.w - 4, l.y, 4, l.h);

    // Rungs
    ctx.fillStyle = "#fbbf24";
    for (let ry = l.y + 8; ry < l.y + l.h; ry += 12) {
      ctx.fillRect(l.x + 4, ry, l.w - 8, 3);
    }
  }

  // Guided route signs
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  for (const g of routeGuides) {
    if (g.x + 60 < camera.x || g.x - 60 > camera.x + canvas.width) continue;
    ctx.fillStyle = "rgba(56, 189, 248, 0.2)";
    ctx.fillRect(g.x - 36, g.y - 16, 72, 22);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText(g.label, g.x, g.y);
  }

  // Finish line banner
  if (FINISH_X + 40 >= camera.x && FINISH_X - 40 <= camera.x + canvas.width) {
    ctx.fillStyle = "#facc15";
    ctx.fillRect(FINISH_X, 340, 6, 110);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(FINISH_X + 6, 340, 72, 30);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("FINISH", FINISH_X + 42, 360);
  }

  // Collectible coins
  for (const c of coins) {
    if (c.collected || c.x + 12 < camera.x || c.x - 12 > camera.x + canvas.width) continue;

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(c.x, c.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ca8a04";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawCityBackground();

  ctx.save();
  ctx.translate(-camera.x, 0);
  drawBuildingsAndPlatforms();
  for (const p of dustParticles) {
    ctx.fillStyle = `rgba(203, 213, 225, ${Math.max(0, p.life / p.maxLife)})`;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  drawPlayer();
  ctx.restore();

  if (game.state === GAME_STATES.PAUSED) {
    renderOverlay("PAUSED", "Press Space to Resume");
  } else if (game.state === GAME_STATES.GAME_OVER) {
    renderOverlay("GAME OVER", "Press Space to Restart");
  }
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - game.lastTime) / 1000, 0.1);
  game.lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

loadLevel(game.level);
updateHud();
requestAnimationFrame((timestamp) => {
  game.lastTime = timestamp;
  requestAnimationFrame(gameLoop);
});
