const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayMsg = document.getElementById('overlay-msg');
const btn = document.getElementById('btn');

const COLS = 20;
const ROWS = 20;
const CELL = canvas.width / COLS;

const COLOR_BG = '#0f1319';
const COLOR_GRID = '#12171f';
const COLOR_HEAD = '#39ff6a';
const COLOR_BODY = '#1db84a';
const COLOR_TAIL = '#0f7a2e';
const COLOR_FOOD = '#ff3f5e';
const COLOR_FOOD_GLOW = 'rgba(255,63,94,0.35)';

let snake, dir, nextDir, food, score, best, loop, running;

function init() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  score = 0;
  scoreEl.textContent = 0;
  placeFood();
}

function placeFood() {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS)
    };
  } while (snake.some(s => s.x === pos.x && s.y === pos.y));
  food = pos;
}

function step() {
  dir = { ...nextDir };
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
    return endGame();
  }
  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    return endGame();
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      bestEl.textContent = best;
    }
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.fillStyle = COLOR_BG;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = COLOR_GRID;
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= COLS; i++) {
    ctx.beginPath();
    ctx.moveTo(i * CELL, 0);
    ctx.lineTo(i * CELL, canvas.height);
    ctx.stroke();
  }
  for (let j = 0; j <= ROWS; j++) {
    ctx.beginPath();
    ctx.moveTo(0, j * CELL);
    ctx.lineTo(canvas.width, j * CELL);
    ctx.stroke();
  }

  ctx.shadowBlur = 18;
  ctx.shadowColor = COLOR_FOOD_GLOW;
  ctx.fillStyle = COLOR_FOOD;
  const fr = CELL * 0.38;
  ctx.beginPath();
  ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, fr, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  snake.forEach((seg, i) => {
    const t = i / snake.length;
    if (i === 0) {
      ctx.shadowBlur = 16;
      ctx.shadowColor = COLOR_HEAD;
      ctx.fillStyle = COLOR_HEAD;
    } else {
      ctx.shadowBlur = 0;
      const r = Math.round(lerp(0x1d, 0x0f, t));
      const g = Math.round(lerp(0xb8, 0x7a, t));
      const a = Math.round(lerp(0x4a, 0x2e, t));
      ctx.fillStyle = `rgb(${r},${g},${a})`;
    }
    const pad = i === 0 ? 1 : 2;
    ctx.beginPath();
    ctx.roundRect(
      seg.x * CELL + pad,
      seg.y * CELL + pad,
      CELL - pad * 2,
      CELL - pad * 2,
      i === 0 ? 4 : 3
    );
    ctx.fill();
  });
  ctx.shadowBlur = 0;
}

function lerp(a, b, t) { return a + (b - a) * t; }

function endGame() {
  running = false;
  clearInterval(loop);
  overlayTitle.textContent = 'GAME OVER';
  overlayMsg.textContent = `Score: ${score}`;
  btn.textContent = 'RESTART';
  overlay.classList.remove('hidden');
}

function startGame() {
  overlay.classList.add('hidden');
  init();
  running = true;
  clearInterval(loop);
  loop = setInterval(step, 120);
  draw();
}

document.addEventListener('keydown', e => {
  const map = {
    ArrowUp:    { x: 0, y: -1 },
    ArrowDown:  { x: 0, y: 1 },
    ArrowLeft:  { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 }
  };
  const d = map[e.key];
  if (!d) return;
  e.preventDefault();
  if (d.x === -dir.x && d.y === -dir.y) return;
  nextDir = d;
});

btn.addEventListener('click', startGame);
best = 0;
draw();