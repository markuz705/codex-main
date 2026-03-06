const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreLabel = document.getElementById("score");
const livesLabel = document.getElementById("lives");

const gravity = 0.65;
const keys = { left: false, right: false };

const world = {
  width: 3600,
  height: canvas.height,
  groundY: 490,
};

const player = {
  x: 120,
  y: 100,
  w: 40,
  h: 48,
  vx: 0,
  vy: 0,
  speed: 5,
  jumpForce: 14,
  onGround: false,
  score: 0,
  lives: 3,
  invulnTimer: 0,
};

const platforms = [
  { x: 260, y: 430, w: 180, h: 20 },
  { x: 560, y: 370, w: 180, h: 20 },
  { x: 860, y: 320, w: 180, h: 20 },
  { x: 1230, y: 390, w: 220, h: 20 },
  { x: 1630, y: 340, w: 240, h: 20 },
  { x: 2040, y: 300, w: 210, h: 20 },
  { x: 2460, y: 380, w: 220, h: 20 },
  { x: 2860, y: 330, w: 260, h: 20 },
];

const coins = Array.from({ length: 30 }, (_, i) => ({
  x: 200 + i * 110,
  y: 250 + (i % 4) * 35,
  r: 12,
  collected: false,
}));

const enemies = [
  { x: 680, y: 458, w: 36, h: 32, dir: 1, speed: 1.7, minX: 620, maxX: 820 },
  { x: 1480, y: 458, w: 36, h: 32, dir: -1, speed: 1.9, minX: 1360, maxX: 1600 },
  { x: 2210, y: 458, w: 36, h: 32, dir: 1, speed: 2.1, minX: 2140, maxX: 2340 },
  { x: 3020, y: 458, w: 36, h: 32, dir: -1, speed: 2.4, minX: 2940, maxX: 3200 },
];

function resetPlayer() {
  player.x = 120;
  player.y = 100;
  player.vx = 0;
  player.vy = 0;
}

function update() {
  const accel = 0.7;
  if (keys.left) player.vx -= accel;
  if (keys.right) player.vx += accel;
  player.vx *= 0.87;
  player.vx = Math.max(-player.speed, Math.min(player.speed, player.vx));

  player.vy += gravity;
  player.x += player.vx;
  player.y += player.vy;
  player.onGround = false;

  if (player.y + player.h >= world.groundY) {
    player.y = world.groundY - player.h;
    player.vy = 0;
    player.onGround = true;
  }

  for (const p of platforms) {
    const wasAbove = player.y + player.h - player.vy <= p.y;
    const intersects =
      player.x < p.x + p.w &&
      player.x + player.w > p.x &&
      player.y + player.h >= p.y &&
      player.y + player.h <= p.y + p.h + 16;

    if (wasAbove && intersects && player.vy >= 0) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
    }
  }

  player.x = Math.max(0, Math.min(world.width - player.w, player.x));

  for (const coin of coins) {
    if (coin.collected) continue;
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;
    const dist = Math.hypot(cx - coin.x, cy - coin.y);
    if (dist < player.w / 2 + coin.r) {
      coin.collected = true;
      player.score += 10;
    }
  }

  for (const e of enemies) {
    e.x += e.speed * e.dir;
    if (e.x < e.minX || e.x > e.maxX) e.dir *= -1;

    const hit =
      player.x < e.x + e.w &&
      player.x + player.w > e.x &&
      player.y < e.y + e.h &&
      player.y + player.h > e.y;

    if (hit && player.invulnTimer <= 0) {
      player.lives -= 1;
      player.invulnTimer = 90;
      if (player.lives <= 0) {
        player.lives = 3;
        player.score = 0;
        for (const coin of coins) coin.collected = false;
      }
      resetPlayer();
      break;
    }
  }

  if (player.invulnTimer > 0) player.invulnTimer -= 1;

  scoreLabel.textContent = `Score: ${player.score}`;
  livesLabel.textContent = `Lives: ${player.lives}`;
}

function drawBackground(cameraX) {
  const hills = [
    { x: 180, y: 390, w: 320, h: 120 },
    { x: 680, y: 380, w: 360, h: 130 },
    { x: 1320, y: 390, w: 340, h: 120 },
    { x: 1980, y: 385, w: 350, h: 125 },
    { x: 2620, y: 390, w: 340, h: 120 },
  ];

  ctx.fillStyle = "#8fd14f";
  for (const h of hills) {
    ctx.beginPath();
    ctx.ellipse(h.x - cameraX, h.y, h.w / 2, h.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#4b8f29";
  for (const h of hills) {
    ctx.beginPath();
    ctx.ellipse(h.x + 130 - cameraX, h.y + 20, h.w / 3, h.h / 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function draw(cameraX) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground(cameraX);

  ctx.fillStyle = "#5a3c1d";
  ctx.fillRect(-cameraX, world.groundY, world.width, canvas.height - world.groundY);

  ctx.fillStyle = "#8b5e34";
  for (const p of platforms) {
    ctx.fillRect(p.x - cameraX, p.y, p.w, p.h);
  }

  for (const coin of coins) {
    if (coin.collected) continue;
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(coin.x - cameraX, coin.y, coin.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(coin.x - cameraX - 2, coin.y - 8, 4, 16);
  }

  for (const e of enemies) {
    ctx.fillStyle = "#7f1d1d";
    ctx.fillRect(e.x - cameraX, e.y, e.w, e.h);
    ctx.fillStyle = "#fff";
    ctx.fillRect(e.x + 6 - cameraX, e.y + 8, 6, 6);
    ctx.fillRect(e.x + 24 - cameraX, e.y + 8, 6, 6);
  }

  const blink = player.invulnTimer > 0 && Math.floor(player.invulnTimer / 6) % 2 === 0;
  if (!blink) {
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(player.x - cameraX, player.y, player.w, player.h - 16);
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(player.x - cameraX, player.y + player.h - 16, player.w, 16);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(player.x + 8 - cameraX, player.y + 12, 8, 8);
    ctx.fillRect(player.x + 24 - cameraX, player.y + 12, 8, 8);
  }

  const goalX = world.width - 170;
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(goalX - cameraX, 260, 12, 230);
  ctx.fillStyle = "#22c55e";
  ctx.fillRect(goalX + 12 - cameraX, 270, 90, 50);

  if (player.x + player.w > goalX + 30) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#facc15";
    ctx.font = "bold 54px Segoe UI";
    ctx.fillText("You Win!", canvas.width / 2 - 125, canvas.height / 2 - 20);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "28px Segoe UI";
    ctx.fillText(`Final Score: ${player.score}`, canvas.width / 2 - 115, canvas.height / 2 + 35);
  }
}

function loop() {
  update();
  const cameraX = Math.max(0, Math.min(world.width - canvas.width, player.x - canvas.width * 0.35));
  draw(cameraX);
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") keys.left = true;
  if (e.key === "ArrowRight") keys.right = true;
  if ((e.key === " " || e.key === "ArrowUp") && player.onGround) {
    player.vy = -player.jumpForce;
    player.onGround = false;
  }
});

window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft") keys.left = false;
  if (e.key === "ArrowRight") keys.right = false;
});

loop();
