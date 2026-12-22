const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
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

const GAME_STATES = {
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  GAME_OVER: "GAME_OVER",
};

const game = {
  state: GAME_STATES.MENU,
  score: 0,
  level: 1,
  soundEnabled: true,
  lastTime: 0,
};

const GRAVITY = 1500;
const GROUND_Y = 500;

const player = {
  x: 120,
  y: GROUND_Y - 56,
  width: 36,
  height: 56,
  vx: 0,
  vy: 0,
  speed: 300,
  jumpForce: -580,
  onGround: true,
  facing: 1,
  state: "idle", // "idle" | "running" | "jumping" | "landing"
  animTimer: 0,
  landingTimer: 0,
  color: "#38bdf8",
};

const keys = new Set();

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
  if (game.state === GAME_STATES.MENU || game.state === GAME_STATES.GAME_OVER) {
    resetGame();
    game.state = GAME_STATES.PLAYING;
  } else if (game.state === GAME_STATES.PLAYING) {
    game.state = GAME_STATES.PAUSED;
  } else if (game.state === GAME_STATES.PAUSED) {
    game.state = GAME_STATES.PLAYING;
  }
  updateHud();
}

function resetGame() {
  game.score = 0;
  player.x = 120;
  player.y = GROUND_Y - player.height;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.facing = 1;
  player.state = "idle";
  player.animTimer = 0;
  player.landingTimer = 0;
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

function updateHud() {
  scoreEl.textContent = game.score;
  levelEl.textContent = game.level;
  stateEl.textContent = game.state;
  titleScreen.classList.toggle("hidden", game.state !== GAME_STATES.MENU);
}

function update(dt) {
  if (game.state !== GAME_STATES.PLAYING) return;

  let moveDir = 0;
  if (keys.has("ArrowLeft") || keys.has("KeyA")) moveDir -= 1;
  if (keys.has("ArrowRight") || keys.has("KeyD")) moveDir += 1;

  player.vx = moveDir * player.speed;
  if (moveDir !== 0) {
    player.facing = moveDir;
  }

  // Jump
  if ((keys.has("ArrowUp") || keys.has("KeyW")) && player.onGround) {
    player.vy = player.jumpForce;
    player.onGround = false;
    player.landingTimer = 0;
  }

  // Apply gravity
  player.vy += GRAVITY * dt;

  // Move horizontally and vertically
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Clamp player inside canvas bounds horizontally
  player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));

  // Ground collision & landing detection
  const wasOnGround = player.onGround;
  if (player.y + player.height >= GROUND_Y) {
    player.y = GROUND_Y - player.height;
    player.vy = 0;
    player.onGround = true;
    if (!wasOnGround) {
      player.landingTimer = 0.14;
    }
  } else {
    player.onGround = false;
  }

  // Update animation state
  if (player.landingTimer > 0) {
    player.landingTimer = Math.max(0, player.landingTimer - dt);
    player.state = "landing";
  } else if (!player.onGround) {
    player.state = "jumping";
  } else if (Math.abs(player.vx) > 0) {
    player.state = "running";
  } else {
    player.state = "idle";
  }

  player.animTimer += dt * (player.state === "running" ? 14 : 4);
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

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw rooftop ground
  ctx.fillStyle = "#334155";
  ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);
  ctx.fillStyle = "#475569";
  ctx.fillRect(0, GROUND_Y, canvas.width, 6);

  drawPlayer();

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

updateHud();
requestAnimationFrame((timestamp) => {
  game.lastTime = timestamp;
  requestAnimationFrame(gameLoop);
});
