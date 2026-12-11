const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayDesc = document.getElementById('overlayDesc');
const startBtn = document.getElementById('startBtn');

let score = 0;
let lives = 3;
let isGameRunning = false;
let animationId;
let enemySpawnTimer = 0;

// Objek Pemain
const player = {
  x: canvas.width / 2 - 20,
  y: canvas.height - 60,
  width: 40,
  height: 40,
  speed: 6,
  color: '#00f0ff'
};

let bullets = [];
let enemies = [];
let particles = [];

// Kontrol Keyboard
const keys = {
  ArrowLeft: false,
  ArrowRight: false,
  a: false,
  d: false,
  Space: false
};

let canShoot = true;

document.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.ArrowLeft = true;
  if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.ArrowRight = true;
  if (e.code === 'Space') {
    keys.Space = true;
    if (isGameRunning && canShoot) {
      shootBullet();
      canShoot = false;
    }
  }
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.ArrowLeft = false;
  if (e.code === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.ArrowRight = false;
  if (e.code === 'Space') {
    keys.Space = false;
    canShoot = true;
  }
});

function shootBullet() {
  bullets.push({
    x: player.x + player.width / 2 - 3,
    y: player.y,
    width: 6,
    height: 15,
    speed: 9,
    color: '#ffeb3b'
  });
}

function spawnEnemy() {
  const size = Math.random() * 20 + 25; // Ukuran 25 - 45
  enemies.push({
    x: Math.random() * (canvas.width - size),
    y: -size,
    width: size,
    height: size,
    speed: Math.random() * 2 + 2 + score * 0.01, // Makin tinggi skor, makin cepat
    color: '#ff2a6d'
  });
}

function createExplosion(x, y, color) {
  for (let i = 0; i < 12; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      radius: Math.random() * 3 + 1,
      alpha: 1,
      color
    });
  }
}

function isColliding(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}

function update() {
  // Gerak Pemain
  if ((keys.ArrowLeft || keys.a) && player.x > 0) {
    player.x -= player.speed;
  }
  if ((keys.ArrowRight || keys.d) && player.x + player.width < canvas.width) {
    player.x += player.speed;
  }

  // Update Peluru
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].y -= bullets[i].speed;
    if (bullets[i].y + bullets[i].height < 0) {
      bullets.splice(i, 1);
    }
  }

  // Munculkan Musuh
  enemySpawnTimer++;
  if (enemySpawnTimer > Math.max(25, 60 - Math.floor(score / 10))) {
    spawnEnemy();
    enemySpawnTimer = 0;
  }

  // Update Musuh & Cek Tabrakan
  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];
    enemy.y += enemy.speed;

    // Tabrakan Musuh dengan Pemain
    if (isColliding(player, enemy)) {
      createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#ff2a6d');
      enemies.splice(i, 1);
      loseLife();
      continue;
    }

    // Musuh lolos ke bawah
    if (enemy.y > canvas.height) {
      enemies.splice(i, 1);
      loseLife();
      continue;
    }

    // Tabrakan Peluru dengan Musuh
    for (let j = bullets.length - 1; j >= 0; j--) {
      if (isColliding(bullets[j], enemy)) {
        createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#00f0ff');
        bullets.splice(j, 1);
        enemies.splice(i, 1);
        score += 10;
        scoreEl.textContent = score;
        break;
      }
    }
  }

  // Update Partikel Ledakan
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.alpha -= 0.03;
    if (p.alpha <= 0) {
      particles.splice(i, 1);
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Gambar Pesawat Pemain (Segitiga Neon)
  ctx.fillStyle = player.color;
  ctx.shadowBlur = 15;
  ctx.shadowColor = player.color;
  ctx.beginPath();
  ctx.moveTo(player.x + player.width / 2, player.y);
  ctx.lineTo(player.x + player.width, player.y + player.height);
  ctx.lineTo(player.x, player.y + player.height);
  ctx.closePath();
  ctx.fill();

  // Gambar Peluru
  bullets.forEach((b) => {
    ctx.fillStyle = b.color;
    ctx.shadowColor = b.color;
    ctx.fillRect(b.x, b.y, b.width, b.height);
  });

  // Gambar Musuh
  enemies.forEach((e) => {
    ctx.fillStyle = e.color;
    ctx.shadowColor = e.color;
    ctx.fillRect(e.x, e.y, e.width, e.height);
  });

  // Gambar Partikel
  particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.shadowBlur = 0;
}

function loseLife() {
  lives--;
  livesEl.textContent = lives;
  if (lives <= 0) {
    endGame();
  }
}

function gameLoop() {
  if (!isGameRunning) return;
  update();
  draw();
  animationId = requestAnimationFrame(gameLoop);
}

function startGame() {
  score = 0;
  lives = 3;
  bullets = [];
  enemies = [];
  particles = [];
  player.x = canvas.width / 2 - player.width / 2;

  scoreEl.textContent = score;
  livesEl.textContent = lives;
  overlay.classList.add('hidden');

  isGameRunning = true;
  gameLoop();
}

function endGame() {
  isGameRunning = false;
  cancelAnimationFrame(animationId);
  overlayTitle.textContent = 'GAME OVER';
  overlayDesc.textContent = `Skor akhir kamu: ${score}`;
  startBtn.textContent = 'Main Lagi';
  overlay.classList.remove('hidden');
}

startBtn.addEventListener('click', startGame);