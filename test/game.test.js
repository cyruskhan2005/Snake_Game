import test from "node:test";
import assert from "node:assert/strict";

import {
  GRID_SIZE,
  createInitialState,
  placeFood,
  setDirection,
  stepGame,
} from "../src/game.js";

test("setDirection blocks immediate reversal", () => {
  assert.equal(setDirection("right", "left"), "right");
  assert.equal(setDirection("up", "left"), "left");
});

test("stepGame moves the snake forward", () => {
  const initial = createInitialState(() => 0);
  const next = stepGame({ ...initial, status: "running" }, () => 0);

  assert.deepEqual(next.snake[0], { x: 3, y: 8 });
  assert.equal(next.snake.length, initial.snake.length);
  assert.equal(next.score, 0);
});

test("stepGame grows the snake and increments score after food", () => {
  const state = {
    snake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
    ],
    direction: "right",
    nextDirection: "right",
    food: { x: 3, y: 2 },
    score: 0,
    status: "running",
  };

  const next = stepGame(state, () => 0);

  assert.equal(next.score, 1);
  assert.equal(next.snake.length, 4);
  assert.deepEqual(next.snake[0], { x: 3, y: 2 });
  assert.notDeepEqual(next.food, { x: 3, y: 2 });
});

test("stepGame ends the game on wall collision", () => {
  const state = {
    snake: [{ x: GRID_SIZE - 1, y: 0 }],
    direction: "right",
    nextDirection: "right",
    food: { x: 0, y: 0 },
    score: 0,
    status: "running",
  };

  const next = stepGame(state, () => 0);
  assert.equal(next.status, "game-over");
});

test("stepGame ends the game on self collision", () => {
  const state = {
    snake: [
      { x: 2, y: 1 },
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 1, y: 1 },
    ],
    direction: "left",
    nextDirection: "down",
    food: { x: 5, y: 5 },
    score: 0,
    status: "running",
  };

  const next = stepGame(state, () => 0);
  assert.equal(next.status, "game-over");
});

test("placeFood selects an open cell only", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
  ];

  const food = placeFood(snake, 2, () => 0);
  assert.deepEqual(food, { x: 1, y: 1 });
});
