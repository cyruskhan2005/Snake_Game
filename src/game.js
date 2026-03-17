export const GRID_SIZE = 16;
export const INITIAL_DIRECTION = "right";
export const INITIAL_SNAKE = [
  { x: 2, y: 8 },
  { x: 1, y: 8 },
  { x: 0, y: 8 },
];
export const TICK_MS = 140;

export const OFFSETS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITES = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function samePosition(a, b) {
  return a.x === b.x && a.y === b.y;
}

export function createInitialState(random = Math.random) {
  const snake = INITIAL_SNAKE.map((segment) => ({ ...segment }));
  return {
    snake,
    direction: INITIAL_DIRECTION,
    nextDirection: INITIAL_DIRECTION,
    food: placeFood(snake, GRID_SIZE, random),
    score: 0,
    status: "idle",
  };
}

export function setDirection(currentDirection, requestedDirection) {
  if (!OFFSETS[requestedDirection]) {
    return currentDirection;
  }

  if (OPPOSITES[currentDirection] === requestedDirection) {
    return currentDirection;
  }

  return requestedDirection;
}

export function placeFood(snake, gridSize, random = Math.random) {
  const occupied = new Set(snake.map(({ x, y }) => `${x},${y}`));
  const available = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        available.push({ x, y });
      }
    }
  }

  if (available.length === 0) {
    return null;
  }

  const index = Math.floor(random() * available.length);
  return available[index];
}

export function stepGame(state, random = Math.random) {
  if (state.status === "game-over" || state.status === "paused") {
    return state;
  }

  const direction = state.nextDirection;
  const offset = OFFSETS[direction];
  const head = state.snake[0];
  const nextHead = { x: head.x + offset.x, y: head.y + offset.y };
  const ateFood = state.food && samePosition(nextHead, state.food);
  const nextSnake = [nextHead, ...state.snake];

  if (!ateFood) {
    nextSnake.pop();
  }

  const outOfBounds =
    nextHead.x < 0 ||
    nextHead.x >= GRID_SIZE ||
    nextHead.y < 0 ||
    nextHead.y >= GRID_SIZE;

  const hitSelf = nextSnake
    .slice(1)
    .some((segment) => samePosition(segment, nextHead));

  if (outOfBounds || hitSelf) {
    return {
      ...state,
      direction,
      nextDirection: direction,
      status: "game-over",
    };
  }

  const score = ateFood ? state.score + 1 : state.score;
  const food = ateFood ? placeFood(nextSnake, GRID_SIZE, random) : state.food;
  const status = food === null ? "won" : "running";

  return {
    ...state,
    snake: nextSnake,
    direction,
    nextDirection: direction,
    food,
    score,
    status,
  };
}
