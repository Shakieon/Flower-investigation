const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const ui = document.getElementById('ui');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const worlds = [
  { name: 'Flower Lab Island', color: '#7dd3fc', ground: '#22c55e' },
  { name: 'Pollen Bridge Quest', color: '#fde68a', ground: '#f59e0b' },
  { name: 'Agents Forest', color: '#bbf7d0', ground: '#16a34a' },
  { name: 'Fertilization Factory', color: '#bfdbfe', ground: '#2563eb' },
  { name: 'Botanical Boss Vault', color: '#c4b5fd', ground: '#7c3aed' }
];

const questions = [
  ['Why do plants reproduce?', ['To make new plants', 'To sleep', 'To melt', 'To fly'], 'To make new plants'],
  ['Which part makes pollen?', ['Stamen', 'Petal', 'Root', 'Leaf'], 'Stamen'],
  ['Pollination means...', ['Pollen moves to stigma', 'Seed moves to soil', 'Rain falls', 'Fruit opens'], 'Pollen moves to stigma'],
  ['Which agent carries pollen?', ['Bee', 'Cat', 'Dog', 'Fish'], 'Bee'],
  ['Fertilization means...', ['Joining of gametes', 'Leaf falling', 'Wind blowing', 'Watering'], 'Joining of gametes'],
  ['Ovule becomes...', ['Seed', 'Leaf', 'Petal', 'Stem'], 'Seed']
];

let world = 0;
let mission = 0;
let score = 0;
let coins = 0;
let showingQuestion = false;
let started = false;

let player = {
  x: 45,
  y: 420,
  w: 42,
  h: 54,
  vx: 0,
  vy: 0,
  onGround: false
};

let platforms = [];
let portal = {};
let coinObjs = [];

function setupWorld() {
  const h = canvas.height;
  platforms = [
    { x: 0, y: h - 70, w: 230, h: 28 },
    { x: 280, y: h - 150, w: 180, h: 26 },
    { x: 540, y: h - 240, w: 180, h: 26 },
    { x: 800, y: h - 330, w: 190, h: 26 },
    { x: 1040, y: h - 250, w: 220, h: 28 }
  ];
  portal = { x: 1100, y: h - 370, w: 120, h: 120 };
  coinObjs = [
    { x: 340, y: h - 185, taken: false },
    { x: 600, y: h - 275, taken: false },
    { x: 860, y: h - 365, taken: false }
  ];
  player.x = 45;
  player.y = h - 130;
  player.vx = 0;
  player.vy = 0;
}

function renderHUD() {
  if (!started) return;
  ui.innerHTML = `
    <div class="hud">
      <div class="box">🌸 ${worlds[world].name}</div>
      <div class="box">Score ${score}</div>
      <div class="box">Coins ${coins}</div>
      <div class="box">Mission ${mission + 1}/6</div>
    </div>
    <div class="instructions">Move: Arrow Keys | Jump: Spacebar | Touch the portal to answer</div>
  `;
}

function showStart() {
  ui.innerHTML = `
    <div class="popup">
      <h1>🌸 Flower Investigation Obby</h1>
      <p>Help restore pollination across 5 worlds. Move, jump, collect pollen coins, and unlock checkpoint questions.</p>
      <p><strong>Controls:</strong> Arrow keys to move. Spacebar to jump.</p>
      <button class="startBtn" onclick="startGame()">START MISSION</button>
    </div>
  `;
}

window.startGame = function() {
  started = true;
  setupWorld();
  renderHUD();
};

function askQuestion() {
  if (showingQuestion) return;
  showingQuestion = true;
  const q = questions[mission % questions.length];
  ui.innerHTML += `
    <div class="popup">
      <h2>${q[0]}</h2>
      ${q[1].map(a => `<button onclick="answerQuestion('${a.replace(/'/g, "\\'")}')">${a}</button>`).join('')}
    </div>
  `;
}

window.answerQuestion = function(answer) {
  const q = questions[mission % questions.length];
  if (answer === q[2]) {
    score += 1;
    coins += 2;
    alert('Correct! +2 pollen coins');
  } else {
    alert('Wrong. Correct answer: ' + q[2]);
  }

  mission += 1;
  showingQuestion = false;

  if (mission >= 6) {
    world += 1;
    mission = 0;
  }

  if (world >= worlds.length) {
    endGame();
    return;
  }

  setupWorld();
  renderHUD();
};

function endGame() {
  started = false;
  ui.innerHTML = `
    <div class="popup">
      <h1>🏆 MASTER BOTANIST CHAMPION</h1>
      <h2>Final Score: ${score}/30</h2>
      <h3>Total Pollen Coins: ${coins}</h3>
      <p>You completed all 5 worlds of the Flower Investigation Obby.</p>
      <button class="startBtn" onclick="location.reload()">PLAY AGAIN</button>
    </div>
  `;
}

function update() {
  if (!started || showingQuestion) return;

  player.vy += 0.6;
  player.x += player.vx;
  player.y += player.vy;
  player.onGround = false;

  platforms.forEach(p => {
    const falling = player.vy >= 0;
    const overlapsX = player.x + player.w > p.x && player.x < p.x + p.w;
    const landsOnTop = player.y + player.h > p.y && player.y + player.h < p.y + 26;
    if (falling && overlapsX && landsOnTop) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
    }
  });

  if (player.y > canvas.height + 100) {
    player.x = 45;
    player.y = canvas.height - 130;
    player.vy = 0;
  }

  if (player.x < 0) player.x = 0;
  if (player.x > canvas.width - player.w) player.x = canvas.width - player.w;

  coinObjs.forEach(c => {
    if (!c.taken && Math.abs(player.x - c.x) < 40 && Math.abs(player.y - c.y) < 55) {
      c.taken = true;
      coins += 1;
      renderHUD();
    }
  });

  const hitPortal =
    player.x + player.w > portal.x &&
    player.x < portal.x + portal.w &&
    player.y + player.h > portal.y &&
    player.y < portal.y + portal.h;

  if (hitPortal) askQuestion();
}

function drawBackground() {
  const w = worlds[world] || worlds[0];
  ctx.fillStyle = w.color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(120 + i * 210, 90 + (i % 2) * 40, 40, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.font = '38px Arial';
  ctx.fillText('🌸', 120, canvas.height - 110);
  ctx.fillText('🌼', 520, canvas.height - 310);
  ctx.fillText('🐝', 760, canvas.height - 370);
  ctx.fillText('🦋', 960, canvas.height - 390);
}

function draw() {
  drawBackground();

  if (!started) return;

  const w = worlds[world];

  platforms.forEach(p => {
    ctx.fillStyle = w.ground;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#ffffff55';
    ctx.fillRect(p.x, p.y, p.w, 6);
  });

  coinObjs.forEach(c => {
    if (!c.taken) {
      ctx.fillStyle = 'gold';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  });

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(portal.x, portal.y, portal.w, portal.h);
  ctx.strokeStyle = 'white';
  ctx.lineWidth = 5;
  ctx.strokeRect(portal.x, portal.y, portal.w, portal.h);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 14px Arial';
  ctx.fillText('CHECKPOINT', portal.x + 12, portal.y + 65);

  ctx.fillStyle = '#ec4899';
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(player.x + 14, player.y + 18, 4, 0, Math.PI * 2);
  ctx.arc(player.x + 28, player.y + 18, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'white';
  ctx.fillRect(player.x + 10, player.y + 36, 22, 4);
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') player.vx = 5;
  if (e.key === 'ArrowLeft') player.vx = -5;
  if ((e.key === ' ' || e.code === 'Space') && player.onGround) {
    player.vy = -13;
  }
});

document.addEventListener('keyup', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') player.vx = 0;
});

showStart();
loop();
