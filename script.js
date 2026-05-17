const boardCanvas = document.querySelector("#board");
const boardContext = boardCanvas.getContext("2d");
const nextCanvas = document.querySelector("#next");
const nextContext = nextCanvas.getContext("2d");
const scoreElement = document.querySelector("#score");
const linesElement = document.querySelector("#lines");
const levelElement = document.querySelector("#level");
const overlay = document.querySelector("#overlay");
const startButton = document.querySelector("#startButton");
const restartButton = document.querySelector("#restartButton");
const pauseButton = document.querySelector("#pauseButton");

const COLS = 10;
const ROWS = 20;
const BLOCK = 30;
const NEXT_BLOCK = 24;

const COLORS = {
  I: "#4dd8ff",
  J: "#6788ff",
  L: "#ffac4d",
  O: "#ffd84d",
  S: "#48dd8a",
  T: "#c678ff",
  Z: "#ff6f87",
};

const SHAPES = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
};

let grid;
let piece;
let nextPiece;
let score;
let lines;
let level;
let dropCounter;
let dropInterval;
let lastTime;
let isRunning = false;
let isPaused = false;
let isGameOver = false;

function createGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

function randomPiece() {
  const keys = Object.keys(SHAPES);
  const type = keys[Math.floor(Math.random() * keys.length)];
  const shape = SHAPES[type].map((row) => [...row]);
  return {
    type,
    shape,
    x: Math.floor((COLS - shape[0].length) / 2),
    y: -1,
  };
}

function resetGame() {
  grid = createGrid();
  piece = randomPiece();
  nextPiece = randomPiece();
  score = 0;
  lines = 0;
  level = 1;
  dropCounter = 0;
  dropInterval = 900;
  lastTime = 0;
  isRunning = false;
  isPaused = false;
  isGameOver = false;
  updateStats();
  draw();
  setOverlay("Tetris", "Enter 또는 Start로 시작", true);
  pauseButton.textContent = "Pause";
}

function startGame() {
  if (isGameOver) {
    resetGame();
  }

  if (!isRunning) {
    isRunning = true;
    isPaused = false;
    lastTime = 0;
    setOverlay("", "", false);
    requestAnimationFrame(update);
  }
}

function togglePause() {
  if (!isRunning || isGameOver) return;

  isPaused = !isPaused;
  pauseButton.textContent = isPaused ? "Resume" : "Pause";
  setOverlay("Paused", "P 또는 Pause로 계속", isPaused);

  if (!isPaused) {
    lastTime = 0;
    requestAnimationFrame(update);
  }
}

function update(time = 0) {
  if (!isRunning || isPaused || isGameOver) return;

  const delta = time - lastTime;
  lastTime = time;
  dropCounter += delta;

  if (dropCounter > dropInterval) {
    dropPiece();
  }

  draw();
  requestAnimationFrame(update);
}

function draw() {
  boardContext.clearRect(0, 0, boardCanvas.width, boardCanvas.height);
  drawBoardBackground();
  drawGrid();
  drawPiece(piece, boardContext, BLOCK);
  drawNext();
}

function drawBoardBackground() {
  boardContext.fillStyle = "#0b1017";
  boardContext.fillRect(0, 0, boardCanvas.width, boardCanvas.height);
  boardContext.strokeStyle = "#202a38";
  boardContext.lineWidth = 1;

  for (let x = 0; x <= COLS; x++) {
    boardContext.beginPath();
    boardContext.moveTo(x * BLOCK, 0);
    boardContext.lineTo(x * BLOCK, boardCanvas.height);
    boardContext.stroke();
  }

  for (let y = 0; y <= ROWS; y++) {
    boardContext.beginPath();
    boardContext.moveTo(0, y * BLOCK);
    boardContext.lineTo(boardCanvas.width, y * BLOCK);
    boardContext.stroke();
  }
}

function drawGrid() {
  grid.forEach((row, y) => {
    row.forEach((type, x) => {
      if (type) {
        drawBlock(boardContext, x * BLOCK, y * BLOCK, BLOCK, COLORS[type]);
      }
    });
  });
}

function drawPiece(currentPiece, context, size, offsetX = 0, offsetY = 0) {
  if (!currentPiece) return;

  currentPiece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value && currentPiece.y + y >= 0) {
        drawBlock(
          context,
          offsetX + (currentPiece.x + x) * size,
          offsetY + (currentPiece.y + y) * size,
          size,
          COLORS[currentPiece.type]
        );
      }
    });
  });
}

function drawNext() {
  nextContext.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
  nextContext.fillStyle = "#0b1017";
  nextContext.fillRect(0, 0, nextCanvas.width, nextCanvas.height);

  const shape = nextPiece.shape;
  const width = shape[0].length * NEXT_BLOCK;
  const height = shape.length * NEXT_BLOCK;
  const offsetX = (nextCanvas.width - width) / 2;
  const offsetY = (nextCanvas.height - height) / 2;

  shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        drawBlock(nextContext, offsetX + x * NEXT_BLOCK, offsetY + y * NEXT_BLOCK, NEXT_BLOCK, COLORS[nextPiece.type]);
      }
    });
  });
}

function drawBlock(context, x, y, size, color) {
  context.fillStyle = color;
  context.fillRect(x + 1, y + 1, size - 2, size - 2);
  context.fillStyle = "rgba(255,255,255,0.28)";
  context.fillRect(x + 3, y + 3, size - 6, 4);
  context.fillStyle = "rgba(0,0,0,0.2)";
  context.fillRect(x + 3, y + size - 7, size - 6, 4);
}

function dropPiece() {
  if (!isRunning || isPaused || isGameOver) return;

  piece.y += 1;

  if (collides(piece)) {
    piece.y -= 1;
    mergePiece();
    clearLines();
    spawnPiece();
  }

  dropCounter = 0;
}

function hardDrop() {
  if (!isRunning || isPaused) return;

  let distance = 0;
  while (!collides(piece)) {
    piece.y += 1;
    distance += 1;
  }
  piece.y -= 1;
  score += Math.max(0, distance - 1) * 2;
  mergePiece();
  clearLines();
  spawnPiece();
  updateStats();
  draw();
}

function movePiece(direction) {
  if (!isRunning || isPaused) return;

  piece.x += direction;
  if (collides(piece)) {
    piece.x -= direction;
  }
  draw();
}

function rotatePiece() {
  if (!isRunning || isPaused) return;

  const originalShape = piece.shape;
  const originalX = piece.x;
  piece.shape = rotateMatrix(piece.shape);

  const kicks = [0, -1, 1, -2, 2];
  for (const kick of kicks) {
    piece.x = originalX + kick;
    if (!collides(piece)) {
      draw();
      return;
    }
  }

  piece.shape = originalShape;
  piece.x = originalX;
}

function rotateMatrix(matrix) {
  return matrix[0].map((_, index) => matrix.map((row) => row[index]).reverse());
}

function collides(testPiece) {
  return testPiece.shape.some((row, y) =>
    row.some((value, x) => {
      if (!value) return false;

      const boardX = testPiece.x + x;
      const boardY = testPiece.y + y;
      return boardX < 0 || boardX >= COLS || boardY >= ROWS || (boardY >= 0 && grid[boardY][boardX]);
    })
  );
}

function mergePiece() {
  piece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        const boardY = piece.y + y;
        const boardX = piece.x + x;
        if (boardY >= 0) {
          grid[boardY][boardX] = piece.type;
        }
      }
    });
  });
}

function clearLines() {
  let cleared = 0;

  for (let y = ROWS - 1; y >= 0; y--) {
    if (grid[y].every(Boolean)) {
      grid.splice(y, 1);
      grid.unshift(Array(COLS).fill(null));
      cleared += 1;
      y += 1;
    }
  }

  if (cleared > 0) {
    const points = [0, 100, 300, 500, 800][cleared] * level;
    score += points;
    lines += cleared;
    level = Math.floor(lines / 10) + 1;
    dropInterval = Math.max(120, 900 - (level - 1) * 75);
    updateStats();
  }
}

function spawnPiece() {
  piece = nextPiece;
  piece.x = Math.floor((COLS - piece.shape[0].length) / 2);
  piece.y = -1;
  nextPiece = randomPiece();

  if (collides(piece)) {
    isGameOver = true;
    isRunning = false;
    setOverlay("Game Over", "Restart로 다시 시작", true);
  }
}

function updateStats() {
  scoreElement.textContent = score.toLocaleString("ko-KR");
  linesElement.textContent = lines.toString();
  levelElement.textContent = level.toString();
}

function setOverlay(title, subtitle, visible) {
  overlay.classList.toggle("is-visible", visible);
  overlay.innerHTML = visible ? `<strong>${title}</strong><span>${subtitle}</span>` : "";
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "x", "p", "enter"].includes(key)) {
    event.preventDefault();
  }

  if (key === "enter") startGame();
  if (key === "p") togglePause();
  if (key === "arrowleft") movePiece(-1);
  if (key === "arrowright") movePiece(1);
  if (key === "arrowdown") {
    dropPiece();
    if (isRunning && !isPaused && !isGameOver) {
      score += 1;
      updateStats();
      draw();
    }
  }
  if (key === "arrowup" || key === "x") rotatePiece();
  if (key === " ") hardDrop();
});

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", () => {
  resetGame();
  startGame();
});
pauseButton.addEventListener("click", togglePause);

resetGame();
