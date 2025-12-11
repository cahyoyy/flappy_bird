const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const boardWidth = 360;
const boardHeight = 640;

const birdWidth = 34;
const birdHeight = 24;
const birdX = boardWidth / 8;
let birdY = boardHeight / 2;

let bird = {
  x: birdX,
  y: birdY,
  width: birdWidth,
  height: birdHeight,
};

let pipeArray = [];
const pipeWidth = 64;
const pipeHeight = 512;
const pipeX = boardWidth;

const velocityX = -2;
let velocityY = 0;
const gravity = 0.4;
const jumpStrength = -6;

let scoreCount = 0;
let isPaused = false;
let isGameOver = false;

let gameLoopId;
let pipeSpawnInterval;

const birdImg = new Image();
birdImg.src = "./assets/flappybird.png";

const topPipeImg = new Image();
topPipeImg.src = "./assets/toppipe.png";

const bottomPipeImg = new Image();
bottomPipeImg.src = "./assets/bottompipe.png";

const bgImg = new Image();
bgImg.src = "./assets/flappybirdbg.png";

const wingSound = new Audio('./assets/sfx_wing.wav');
const hitSound = new Audio('./assets/sfx_hit.wav');
const pointSound = new Audio('./assets/sfx_point.wav');
const dieSound = new Audio('./assets/sfx_die.wav')

function drawBackground() {
  if (bgImg.complete) {
    ctx.drawImage(bgImg, 0, 0, boardWidth, boardHeight);
  } else {
    ctx.fillStyle = "#70c5ce";
    ctx.fillRect(0, 0, boardWidth, boardHeight);
  }
}

function drawBird() {
  ctx.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);
}


function updateBird() {
  if (isPaused || isGameOver) return;

  velocityY += gravity;
  bird.y = Math.max(bird.y + velocityY, 0); // Limit to top

  // Check ground collision
  if (bird.y > boardHeight) {
    dieSound.play();
    gameOver();
  }
}

function flap() {
  if (isPaused || isGameOver) return;
  velocityY = jumpStrength;

  wingSound.currentTime = 0;
  wingSound.play();
}

function spawnPipes() {
  if (isPaused || isGameOver) return;

  let randomPipeY = 0 - pipeHeight / 4 - Math.random() * (pipeHeight / 2);
  let openingSpace = boardHeight / 4; // Gap size

  let topPipe = {
    img: topPipeImg,
    x: pipeX,
    y: randomPipeY,
    width: pipeWidth,
    height: pipeHeight,
    passed: false,
  };
  pipeArray.push(topPipe);

  let bottomPipe = {
    img: bottomPipeImg,
    x: pipeX,
    y: randomPipeY + pipeHeight + openingSpace,
    width: pipeWidth,
    height: pipeHeight,
    passed: false,
  };
  pipeArray.push(bottomPipe);
}

// Update pipes
function updatePipes() {
  if (isPaused || isGameOver) return;

  for (let i = 0; i < pipeArray.length; i++) {
    let pipe = pipeArray[i];
    pipe.x += velocityX;

    // Check if bird passed the pipe (score)
    if (!pipe.passed && bird.x > pipe.x + pipe.width) {
      scoreCount += 0.5; // 0.5 for each pipe (top + bottom = 1)
      pipe.passed = true;
      pointSound.currentTime = 0;
      pointSound.play();
      updateScoreDisplay();
    }

    // Check collision
    if (detectCollision(bird, pipe)) {
      hitSound.play();  
      gameOver();
    }
  }

  // Remove pipes that are off screen
  while (pipeArray.length > 0 && pipeArray[0].x < -pipeWidth) {
    pipeArray.shift();
  }
}

// Draw pipes
function drawPipes() {
  for (let i = 0; i < pipeArray.length; i++) {
    let pipe = pipeArray[i];
    ctx.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);
  }
}

// Collision detection
function detectCollision(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

// Draw score on canvas
function drawScoreOnCanvas() {
  ctx.fillStyle = "white";
  ctx.font = "45px sans-serif";
  ctx.fillText(Math.floor(scoreCount), 5, 45);
}

// Update score display (HTML)
function updateScoreDisplay() {
  document.getElementById("score").innerText = Math.floor(scoreCount);
}

// Update best score display
function updateBestScoreDisplay() {
  const bestScore = localStorage.getItem("flappyHighScore") || 0;
  document.getElementById("best-score").innerText = bestScore;
}

// Game over
function gameOver() {
  isGameOver = true;
  clearInterval(pipeSpawnInterval);
  cancelAnimationFrame(gameLoopId);

  const gameoverScreen = document.getElementById("gameover-screen");
  const finalScore = document.getElementById("final-score");
  const highScoreEl = document.getElementById("high-score");
  const newHighscoreMsg = document.getElementById("new-highscore");

  let highScore = parseInt(localStorage.getItem("flappyHighScore")) || 0;
  const finalScoreValue = Math.floor(scoreCount);

  finalScore.innerText = finalScoreValue;

  if (finalScoreValue > highScore) {
    highScore = finalScoreValue;
    localStorage.setItem("flappyHighScore", highScore);
    newHighscoreMsg.classList.remove("hidden");
  } else {
    newHighscoreMsg.classList.add("hidden");
  }

  highScoreEl.innerText = highScore;
  updateBestScoreDisplay();
  gameoverScreen.classList.remove("hidden");
}

// Pause game
function pauseGame() {
  if (isGameOver) return;
  isPaused = true;
  document.getElementById("pause-screen").classList.remove("hidden");
}

// Resume game
function resumeGame() {
  isPaused = false;
  document.getElementById("pause-screen").classList.add("hidden");
  gameLoop();
}

// Game loop
function gameLoop() {
  if (isPaused || isGameOver) return;

  ctx.clearRect(0, 0, boardWidth, boardHeight);

  drawBackground();
  updateBird();
  drawBird();
  updatePipes();
  drawPipes();
  drawScoreOnCanvas();

  gameLoopId = requestAnimationFrame(gameLoop);
}

// Start game
function startGame() {

  bird.y = boardHeight / 2;
  velocityY = 0;

  pipeArray = [];

  scoreCount = 0;
  updateScoreDisplay();
  updateBestScoreDisplay();

  isPaused = false;
  isGameOver = false;

  pipeSpawnInterval = setInterval(spawnPipes, 1500);

  gameLoop();
}

function resetGame() {
  clearInterval(pipeSpawnInterval);
  cancelAnimationFrame(gameLoopId);

  bird.y = boardHeight / 2;
  velocityY = 0;
  pipeArray = [];
  scoreCount = 0;
  isPaused = false;
  isGameOver = false;
}

document.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    if (document.getElementById("board").style.display !== "none") {
      flap();
    }
  }

  if (e.code === "KeyP") {
    if (document.getElementById("board").style.display !== "none" && !isGameOver) {
      if (isPaused) {
        resumeGame();
      } else {
        pauseGame();
      }
    }
  }
});

canvas.addEventListener("click", () => {
  if (!isPaused && !isGameOver) {
    flap();
  }
});
