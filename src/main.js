import {
  GRID_SIZE,
  TICK_MS,
  createInitialState,
  setDirection,
  stepGame,
} from "./game.js";

const board = document.querySelector("#board");
const score = document.querySelector("#score");
const status = document.querySelector("#status");
const restartButton = document.querySelector("#restart-button");
const pauseButton = document.querySelector("#pause-button");
const controlButtons = document.querySelectorAll("[data-direction]");

let game = createInitialState();
let timerId = null;

for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) {
  const cell = document.createElement("div");
  cell.className = "cell";
  cell.setAttribute("role", "gridcell");
  board.append(cell);
}

const cells = Array.from(board.children);

function getIndex(position) {
  return position.y * GRID_SIZE + position.x;
}

function ensureRunning() {
  if (game.status === "idle") {
    game = { ...game, status: "running" };
  }

  if (!timerId && game.status === "running") {
    timerId = window.setInterval(() => {
      game = stepGame(game);
      render();
      if (game.status !== "running") {
        stopTimer();
      }
    }, TICK_MS);
  }
}

function stopTimer() {
  if (timerId) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function resetClasses() {
  for (const cell of cells) {
    cell.className = "cell";
  }
}

function render() {
  resetClasses();
  score.textContent = String(game.score);

  if (game.food) {
    cells[getIndex(game.food)].classList.add("food");
  }

  game.snake.forEach((segment, index) => {
    const cell = cells[getIndex(segment)];
    cell.classList.add("snake");
    if (index === 0) {
      cell.classList.add("head");
    }
  });

  if (game.status === "idle") {
    status.textContent = "Press any arrow key or WASD to begin.";
    pauseButton.textContent = "Pause";
  } else if (game.status === "paused") {
    status.textContent = "Paused. Press Space or Pause to continue.";
    pauseButton.textContent = "Resume";
  } else if (game.status === "game-over") {
    status.textContent = "Game over. Press Restart to try again.";
    pauseButton.textContent = "Pause";
  } else if (game.status === "won") {
    status.textContent = "You filled the board. Press Restart to play again.";
    pauseButton.textContent = "Pause";
  } else {
    status.textContent = "Use arrows or WASD to keep moving.";
    pauseButton.textContent = "Pause";
  }
}

function handleDirectionInput(nextDirection) {
  if (game.status === "game-over" || game.status === "won") {
    return;
  }

  game = {
    ...game,
    nextDirection: setDirection(game.direction, nextDirection),
  };
  ensureRunning();
  render();
}

function restartGame() {
  stopTimer();
  game = createInitialState();
  render();
}

function togglePause() {
  if (game.status === "idle" || game.status === "game-over" || game.status === "won") {
    return;
  }

  if (game.status === "paused") {
    game = { ...game, status: "running" };
    ensureRunning();
  } else {
    game = { ...game, status: "paused" };
    stopTimer();
  }

  render();
}

const keyToDirection = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  a: "left",
  s: "down",
  d: "right",
};

window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

  if (key === " " || key === "Spacebar") {
    event.preventDefault();
    togglePause();
    return;
  }

  const direction = keyToDirection[key];
  if (!direction) {
    return;
  }

  event.preventDefault();
  handleDirectionInput(direction);
});

restartButton.addEventListener("click", restartGame);
pauseButton.addEventListener("click", togglePause);

for (const button of controlButtons) {
  button.addEventListener("click", () => {
    handleDirectionInput(button.dataset.direction);
  });
}

render();
