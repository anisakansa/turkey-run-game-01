// The game itself: the turkey, the farmer who chases it, the farmyard, the garden and the
// kitchen it runs through, and everything that can be jumped, dodged, hidden behind or eaten.
// The world advances in fixed steps; the renderer only paints what is here.

import {
  ESCAPE_DISTANCE,
  FARMER,
  FIELD,
  LANES,
  LANE_COUNT,
  LIVES,
  PX_PER_METRE,
  SCORE,
  SPEED,
  SPAWN,
  STAGES,
  STEP,
  TURKEY,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_CORN = 8;
export const EVENT_HIDE = 16;
export const EVENT_STAGE = 32;
export const EVENT_SPOT = 64;

export const KIND_FENCE = 'fence';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_KNIFE = 'knife';
export const KIND_OVEN = 'oven';
export const KIND_HAY = 'hay';
export const KIND_CORN = 'corn';
export const KIND_GRAVY = 'gravy';

export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';
export const FARMER_SPOT = 'spot';

/** Heights the turkey must clear by jumping (feet above the lane) to pass each hazard. */
const CLEAR_HEIGHT = { fence: 64, pumpkin: 999, knife: 58, oven: 92 };
/** How wide each hazard is, in pixels. */
const WIDTH = { fence: 46, pumpkin: 58, knife: 30, oven: 170, hay: 116, corn: 30, gravy: 40 };

function stageIndexFor(distance) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) if (distance >= STAGES[i].from) index = i;
  return index;
}

export function createWorld(random) {
  let state = null;

  function freshState() {
    return {
      time: 0,
      distance: 0,
      scrolled: 0,
      score: 0,
      lives: LIVES,
      stage: 0,
      speed: SPEED.base,
      gravyTimer: 0,
      farmerGap: FARMER.startGap,
      farmerState: FARMER_CHASE,
      farmerTimer: 0,
      farmerX: TURKEY.x - FARMER.startGap,
      turkey: {
        lane: 1,
        y: LANES[1],
        targetY: LANES[1],
        jumpY: 0,
        velocityY: 0,
        onGround: true,
        hidden: false,
        hideTimer: 0,
        invulnerable: 0,
        runPhase: 0,
      },
      obstacles: [],
      pickups: [],
      leaves: [],
      obstacleTimer: 1.2,
      pickupTimer: 0.8,
      hayTimer: 6,
      leafTimer: 0.2,
      banner: { text: STAGES[0].banner, timer: 2.5 },
      over: false,
      escaped: false,
      caught: false,
      hitFlash: 0,
    };
  }

  function spawnWave() {
    const stage = state.stage;
    const kinds = stage === 0 ? [KIND_FENCE, KIND_PUMPKIN] : stage === 1 ? [KIND_FENCE, KIND_PUMPKIN, KIND_KNIFE] : [KIND_FENCE, KIND_KNIFE, KIND_OVEN, KIND_PUMPKIN];
    // Never block all three lanes at once: pick one or two lanes, and leave a way through.
    const laneCount = random.next() < 0.55 ? 1 : 2;
    const lanes = [0, 1, 2].sort(() => random.next() - 0.5).slice(0, laneCount);
    for (const lane of lanes) {
      const kind = random.pick(kinds);
      const obstacle = {
        kind,
        lane,
        x: FIELD.width + 40 + random.int(0, 90),
        width: WIDTH[kind],
        height: CLEAR_HEIGHT[kind] === 999 ? 56 : CLEAR_HEIGHT[kind],
        passed: false,
        // Knives fall from the sky and stick in the ground before they can hurt anyone.
        falling: kind === KIND_KNIFE,
        fallY: kind === KIND_KNIFE ? -120 : 0,
      };
      state.obstacles.push(obstacle);
    }
  }

  function spawnPickup() {
    const kind = random.next() < 0.12 ? KIND_GRAVY : KIND_CORN;
    state.pickups.push({ kind, lane: random.int(0, 2), x: FIELD.width + 40, width: WIDTH[kind], taken: false });
  }

  function spawnHay() {
    state.obstacles.push({
      kind: KIND_HAY,
      lane: random.int(0, 2),
      x: FIELD.width + 60,
      width: WIDTH.hay,
      height: 80,
      passed: false,
      falling: false,
      fallY: 0,
    });
  }

  function spawnLeaf() {
    state.leaves.push({
      x: random.int(0, FIELD.width),
      y: -12,
      speed: random.int(30, 80),
      drift: random.int(-24, 24),
      size: random.int(6, 12),
      rotation: random.next() * Math.PI * 2,
      colour: random.int(0, 3),
    });
  }

  function hitTurkey() {
    if (state.turkey.invulnerable > 0 || state.turkey.hidden) return 0;
    state.lives -= 1;
    state.turkey.invulnerable = TURKEY.invulnerable;
    state.farmerGap = Math.max(30, state.farmerGap - FARMER.hitClosesGap);
    state.hitFlash = 0.35;
    if (state.lives <= 0) {
      state.over = true;
      state.caught = true;
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  function checkCollisions() {
    const turkey = state.turkey;
    const turkeyLeft = TURKEY.x - TURKEY.width / 2;
    const turkeyRight = TURKEY.x + TURKEY.width / 2;
    for (const obstacle of state.obstacles) {
      if (obstacle.kind === KIND_HAY || obstacle.passed) continue;
      if (obstacle.falling) continue;
      if (obstacle.lane !== turkey.lane) continue;
      if (obstacle.x + obstacle.width < turkeyLeft || obstacle.x > turkeyRight) continue;
      // A jump clears a fence, a knife and an oven; nothing clears a rolling pumpkin.
      if (turkey.jumpY > CLEAR_HEIGHT[obstacle.kind] - 12) continue;
      obstacle.passed = true;
      return hitTurkey();
    }
    return 0;
  }

  function checkPickups() {
    const turkey = state.turkey;
    let events = 0;
    for (const pickup of state.pickups) {
      if (pickup.taken) continue;
      if (pickup.lane !== turkey.lane) continue;
      if (Math.abs(pickup.x - TURKEY.x) > 44) continue;
      if (turkey.jumpY > 70) continue;
      pickup.taken = true;
      if (pickup.kind === KIND_CORN) {
        state.score += SCORE.corn;
        events |= EVENT_CORN;
      } else {
        state.gravyTimer = SPEED.gravySeconds;
        state.farmerGap = Math.min(420, state.farmerGap + FARMER.gravySlipsGap);
        state.score += SCORE.corn;
        events |= EVENT_CORN;
      }
    }
    return events;
  }

  function hayUnderTurkey() {
    const turkey = state.turkey;
    for (const obstacle of state.obstacles) {
      if (obstacle.kind !== KIND_HAY) continue;
      if (obstacle.lane !== turkey.lane) continue;
      if (Math.abs(obstacle.x + obstacle.width / 2 - TURKEY.x) < 70) return obstacle;
    }
    return null;
  }

  function updateFarmer(dt) {
    const turkey = state.turkey;
    if (state.farmerState === FARMER_SEARCH) {
      state.farmerTimer -= dt;
      if (state.farmerTimer <= 0) {
        // He gives up looking, walks on past the hay — and the turkey slips away.
        state.farmerState = FARMER_CHASE;
        state.farmerGap = FARMER.hideResetsGap;
        state.farmerX = TURKEY.x - state.farmerGap;
        if (turkey.hidden) {
          turkey.hidden = false;
          turkey.hideTimer = 0;
          state.score += SCORE.hide;
          return EVENT_HIDE;
        }
      }
      return 0;
    }
    if (state.farmerState === FARMER_SPOT) {
      state.farmerTimer -= dt;
      if (state.farmerTimer <= 0) state.farmerState = FARMER_CHASE;
    }
    let chase = FARMER.chasePerSecond + FARMER.chasePerStage * state.stage;
    if (state.farmerState === FARMER_SPOT) chase *= FARMER.spotMultiplier;
    if (state.gravyTimer > 0) chase = Math.max(0, chase - 6);
    state.farmerGap = Math.max(0, state.farmerGap - chase * dt);
    state.farmerX = TURKEY.x - state.farmerGap;
    if (!turkey.hidden && state.farmerState !== FARMER_SPOT && state.farmerGap < 200) {
      state.farmerState = FARMER_SPOT;
      state.farmerTimer = FARMER.spotSeconds;
      return EVENT_SPOT;
    }
    if (state.farmerGap <= FARMER.catchGap) {
      state.over = true;
      state.caught = true;
      return EVENT_OVER;
    }
    return 0;
  }

  function stepWorld(dt, attract) {
    const turkey = state.turkey;
    state.time += dt;
    if (state.banner.timer > 0) state.banner.timer -= dt;
    if (state.hitFlash > 0) state.hitFlash -= dt;
    if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
    if (state.gravyTimer > 0) state.gravyTimer -= dt;

    // The turkey's feet glide toward its lane; jumping is simple gravity.
    const laneY = LANES[turkey.lane];
    turkey.targetY = laneY;
    const dy = turkey.targetY - turkey.y;
    turkey.y += dy * Math.min(1, dt / TURKEY.laneSwitchSeconds);
    if (!turkey.onGround) {
      turkey.velocityY += TURKEY.gravity * dt;
      turkey.jumpY -= turkey.velocityY * dt;
      if (turkey.jumpY <= 0) {
        turkey.jumpY = 0;
        turkey.velocityY = 0;
        turkey.onGround = true;
      }
    }
    turkey.runPhase += dt * (state.speed / 28);

    // The world scrolls; distance and score grow with it.
    const speed = state.speed + (state.gravyTimer > 0 ? SPEED.gravyBoost : 0);
    const moved = speed * dt;
    state.scrolled += moved;
    state.distance = state.scrolled / PX_PER_METRE;
    state.score += moved / PX_PER_METRE;

    // Hiding only lasts while the farmer is still searching the hay.
    if (turkey.hidden) {
      turkey.hideTimer -= dt;
      if (turkey.hideTimer <= 0) {
        turkey.hidden = false;
        state.farmerState = FARMER_SPOT;
        state.farmerTimer = FARMER.spotSeconds;
      }
    }

    let events = 0;
    if (!attract) {
      events |= updateFarmer(dt);
      if (state.over) return events;
    }

    // Spawning, paced by stage: later stages throw hazards faster.
    const interval = Math.max(SPAWN.minObstacleInterval, SPAWN.obstacleInterval * Math.pow(SPAWN.obstacleIntervalScale, state.stage));
    state.obstacleTimer -= dt;
    if (!attract && state.obstacleTimer <= 0) {
      spawnWave();
      state.obstacleTimer = interval * (0.85 + random.next() * 0.3);
    }
    state.pickupTimer -= dt;
    if (!attract && state.pickupTimer <= 0) {
      spawnPickup();
      state.pickupTimer = SPAWN.pickupInterval * (0.8 + random.next() * 0.4);
    }
    state.hayTimer -= dt;
    if (!attract && state.hayTimer <= 0) {
      spawnHay();
      state.hayTimer = SPAWN.hayInterval * (0.85 + random.next() * 0.3);
    }
    state.leafTimer -= dt;
    if (state.leafTimer <= 0) {
      spawnLeaf();
      state.leafTimer = 0.25;
    }

    // Everything on the ground scrolls left; knives fall first, then stick.
    for (const obstacle of state.obstacles) {
      obstacle.x -= moved;
      if (obstacle.kind === KIND_PUMPKIN) obstacle.x -= 120 * dt;
      if (obstacle.falling) {
        obstacle.fallY += 900 * dt;
        if (obstacle.fallY >= 0) {
          obstacle.fallY = 0;
          obstacle.falling = false;
        }
      }
    }
    for (const pickup of state.pickups) pickup.x -= moved;
    for (const leaf of state.leaves) {
      leaf.y += leaf.speed * dt;
      leaf.x += leaf.drift * dt + Math.sin(state.time * 2 + leaf.rotation) * 12 * dt;
      leaf.rotation += dt;
    }
    state.obstacles = state.obstacles.filter((o) => o.x + o.width > -80);
    state.pickups = state.pickups.filter((p) => !p.taken && p.x > -60);
    state.leaves = state.leaves.filter((l) => l.y < FIELD.height + 20);

    if (!attract) {
      events |= checkCollisions();
      if (state.over) return events;
      events |= checkPickups();
    }

    // A new stage, with a banner and a bonus.
    const nextStage = stageIndexFor(state.distance);
    if (nextStage !== state.stage) {
      state.stage = nextStage;
      state.speed = SPEED.base + SPEED.perStage * state.stage;
      state.banner = { text: STAGES[state.stage].banner, timer: 2.5 };
      if (!attract) {
        state.score += SCORE.stage;
        events |= EVENT_STAGE;
      }
    }

    // The open back door: the turkey is free.
    if (!attract && state.distance >= ESCAPE_DISTANCE) {
      state.over = true;
      state.escaped = true;
      state.score += SCORE.escape;
      return events | EVENT_ESCAPED;
    }
    return events;
  }

  return {
    get state() {
      return state;
    },
    reset() {
      state = freshState();
    },
    /** One fixed step. `move` is -1, 0 or 1 (change lane); `attract` runs the title scene. */
    step(dt, move, attract = false) {
      if (state === null) state = freshState();
      if (state.over) return 0;
      if (move !== 0) this.changeLane(move);
      return stepWorld(dt, attract);
    },
    /** Move the turkey one lane up (-1) or down (1); a press moves one lane, never more. */
    changeLane(direction) {
      if (state === null) return false;
      const turkey = state.turkey;
      if (turkey.hidden || state.over) return false;
      const next = Math.min(LANE_COUNT - 1, Math.max(0, turkey.lane + direction));
      if (next === turkey.lane) return false;
      turkey.lane = next;
      return true;
    },
    jump() {
      if (state === null) return false;
      const turkey = state.turkey;
      if (!turkey.onGround || turkey.hidden || state.over) return false;
      turkey.onGround = false;
      turkey.velocityY = TURKEY.jumpVelocity;
      return true;
    },
    /** Duck behind the hay bale under the turkey, if there is one. */
    hide() {
      if (state === null) return false;
      const turkey = state.turkey;
      if (turkey.hidden || !turkey.onGround || state.over) return false;
      if (hayUnderTurkey() === null) return false;
      turkey.hidden = true;
      turkey.hideTimer = 3;
      state.farmerState = FARMER_SEARCH;
      state.farmerTimer = 1.2;
      return true;
    },
  };
}
