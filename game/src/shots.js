// The screenshot scenes behind ?shot=title|play|kitchen|end. Each one plays the real rules
// forward from a fresh world for a fixed time or distance, steered by a simple autopilot
// (keep to the safest lane, jump the jumpable hazards, hide in the hay when the farmer
// closes in), so the frame is what a real game looks like and the same seed always gives
// the same frame. The end scene's pilot is short-sighted on purpose, so it gets caught the
// way a hurried player is.

import { LANES, STEP, TURKEY } from './config.js';
import { EVENT_OVER, KIND_HAY, KIND_PUMPKIN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 4;
const PLAY_SECONDS = 14;
const KITCHEN_METRES = 700;
const END_LIMIT_SECONDS = 600;
const SAMPLE_HORIZON = 700;

/** The autopilot's decision for one step: which lane to head for, whether to jump or hide. */
function autopilot(state, shortsighted) {
  const turkey = state.turkey;
  let bestLane = turkey.lane;
  let bestScore = -Infinity;
  for (let lane = 0; lane < LANES.length; lane += 1) {
    let score = 0;
    for (const pickup of state.pickups) {
      if (pickup.lane === lane && pickup.x > TURKEY.x && pickup.x < TURKEY.x + 500) score += 20;
    }
    for (const obstacle of state.obstacles) {
      // An obstacle counts until its trailing edge has passed the turkey's front: its left
      // edge alone would let a half-passed pumpkin look harmless.
      if (obstacle.lane !== lane || obstacle.x + obstacle.width <= TURKEY.x - TURKEY.width / 2) continue;
      const ahead = obstacle.x - TURKEY.x;
      if (ahead > SAMPLE_HORIZON) continue;
      if (obstacle.kind === KIND_HAY) {
        if (state.farmerGap < 180) score += 60;
        continue;
      }
      if (obstacle.kind === KIND_PUMPKIN) score -= ahead < 300 ? 100 : 30;
      // A jumpable hazard is only a small problem on the ground; in the air it is deadly.
      else score -= ahead < 260 ? (turkey.onGround ? 40 : 100) : 10;
    }
    if (lane === turkey.lane) score += 5;
    if (score > bestScore) {
      bestScore = score;
      bestLane = lane;
    }
  }
  const move = shortsighted ? 0 : bestLane > turkey.lane ? 1 : bestLane < turkey.lane ? -1 : 0;
  let jump = false;
  let hide = false;
  if (!shortsighted) {
    for (const obstacle of state.obstacles) {
      if (obstacle.lane !== turkey.lane || obstacle.kind === KIND_PUMPKIN || obstacle.kind === KIND_HAY || obstacle.falling) continue;
      // Jump when the hazard's left edge is just ahead of the turkey's front: any earlier
      // and the turkey lands on it; any later and there is no time to leave the ground.
      const front = obstacle.x - (TURKEY.x + TURKEY.width / 2);
      if (front > 0 && front < 130 && turkey.onGround) jump = true;
    }
    if (state.farmerGap < 180) {
      for (const obstacle of state.obstacles) {
        if (obstacle.kind === KIND_HAY && obstacle.lane === turkey.lane && Math.abs(obstacle.x + obstacle.width / 2 - TURKEY.x) < 70) hide = true;
      }
    }
  }
  return { move, jump, hide };
}

function drive(world, seconds, shortsighted) {
  const steps = Math.floor(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    const decision = autopilot(world.state, shortsighted);
    if (decision.hide) world.hide();
    if (decision.jump) world.jump();
    if (world.step(STEP, decision.move, false) & EVENT_OVER) return true;
  }
  return world.state.over;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the best score
 * to show. Unknown names stage the title.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'kitchen') {
    let reached = false;
    for (let seconds = 0; seconds < 240 && !reached; seconds += 1 / 60) {
      const decision = autopilot(world.state, false);
      if (decision.hide) world.hide();
      if (decision.jump) world.jump();
      if (world.step(STEP, decision.move, false) & EVENT_OVER) break;
      reached = world.state.distance >= KITCHEN_METRES;
    }
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
  }
  if (name === 'play') {
    drive(world, PLAY_SECONDS, false);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
  }
  if (name === 'end') {
    drive(world, END_LIMIT_SECONDS, true);
    return { screen: SCREEN_OVER, best: Math.floor(world.state.score) };
  }
  for (let index = 0; index < TITLE_SECONDS / STEP; index += 1) world.step(STEP, 0, true);
  return { screen: SCREEN_TITLE, best: 0 };
}
