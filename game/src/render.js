// Everything the player sees, painted on one canvas: the farm, the garden and the kitchen,
// the turkey and the farmer, the obstacles and the pickups, the HUD and the screens. All art
// is drawn with canvas paths — no image files are shipped, so nothing can fail to load.

import { FIELD, FONT, FONT_DISPLAY, LANES, PALETTE, STAGES, TURKEY } from './config.js';
import { FARMER_CHASE, FARMER_SEARCH, FARMER_SPOT, KIND_CORN, KIND_FENCE, KIND_GRAVY, KIND_HAY, KIND_KNIFE, KIND_OVEN, KIND_PUMPKIN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function rr(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function ellipse(context, x, y, rx, ry, rotation = 0) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  context.fill();
}

function panel(context, x, y, width, height) {
  context.fillStyle = PALETTE.panel;
  rr(context, x, y, width, height, 16);
  context.fill();
  context.strokeStyle = PALETTE.panelEdge;
  context.lineWidth = 3;
  context.stroke();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.floor(FIELD.width * scale * ratio);
    canvas.height = Math.floor(FIELD.height * scale * ratio);
    canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
    context.setTransform((canvas.width / FIELD.width) * 1, 0, 0, (canvas.height / FIELD.height) * 1, 0, 0);
  }

  window.addEventListener('resize', fit);
  fit();

  // -- scenery ---------------------------------------------------------------------------

  function drawSky(state) {
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    if (state.stage === 2) {
      gradient.addColorStop(0, '#7a5a3a');
      gradient.addColorStop(0.55, '#a8794e');
      gradient.addColorStop(1, '#c99b6b');
    } else {
      gradient.addColorStop(0, PALETTE.skyTop);
      gradient.addColorStop(0.5, PALETTE.skyMid);
      gradient.addColorStop(1, PALETTE.skyBottom);
    }
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    if (state.stage === 2) return;
    context.fillStyle = PALETTE.sun;
    ellipse(context, 1120, 96, 44, 44);
    context.fillStyle = PALETTE.cloud;
    const offset = (state.scrolled * 0.08) % 1400;
    for (const baseX of [180, 640, 1080]) {
      const x = ((baseX - offset) % 1400 + 1400) % 1400 - 60;
      ellipse(context, x, 84, 62, 20);
      ellipse(context, x + 40, 76, 46, 18);
      ellipse(context, x - 44, 78, 40, 15);
    }
  }

  function drawHills(state) {
    if (state.stage === 2) {
      // The kitchen: a warm wall, a window onto the farm, hanging pots.
      context.fillStyle = '#8a6a48';
      context.fillRect(0, 0, FIELD.width, 470);
      context.fillStyle = '#6e4f33';
      for (let x = 0; x < FIELD.width; x += 160) context.fillRect(x, 0, 6, 470);
      // Window with the farm outside.
      context.fillStyle = '#3a2a1a';
      rr(context, 880, 60, 300, 220, 10);
      context.fill();
      const sky = context.createLinearGradient(0, 70, 0, 270);
      sky.addColorStop(0, PALETTE.skyTop);
      sky.addColorStop(1, PALETTE.skyBottom);
      context.fillStyle = sky;
      context.fillRect(892, 72, 276, 196);
      context.fillStyle = PALETTE.hillFar;
      ellipse(context, 1030, 290, 170, 60);
      context.fillStyle = PALETTE.groundTop;
      context.fillRect(892, 250, 276, 18);
      context.strokeStyle = '#3a2a1a';
      context.lineWidth = 8;
      context.beginPath();
      context.moveTo(1030, 72);
      context.lineTo(1030, 268);
      context.moveTo(892, 170);
      context.lineTo(1168, 170);
      context.stroke();
      // Hanging pots.
      for (const x of [120, 260, 400]) {
        context.strokeStyle = '#3a2a1a';
        context.lineWidth = 4;
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, 60);
        context.stroke();
        context.fillStyle = '#2b2b30';
        ellipse(context, x, 92, 42, 30);
        context.fillStyle = '#4a4a52';
        ellipse(context, x, 82, 34, 12);
      }
      return;
    }
    context.fillStyle = PALETTE.hillFar;
    const offset = (state.scrolled * 0.25) % 1280;
    for (let i = -1; i < 2; i += 1) {
      ellipse(context, i * 1280 + 320 - offset, 560, 420, 130);
      ellipse(context, i * 1280 + 900 - offset, 580, 380, 110);
    }
    context.fillStyle = PALETTE.hillNear;
    const offset2 = (state.scrolled * 0.45) % 1280;
    for (let i = -1; i < 2; i += 1) {
      ellipse(context, i * 1280 + 140 - offset2, 620, 360, 90);
      ellipse(context, i * 1280 + 760 - offset2, 630, 400, 100);
    }
    if (state.stage === 0) {
      // The barn, far off in the farmyard.
      const barnX = 980 - ((state.scrolled * 0.45) % 2560);
      const bx = barnX < -200 ? barnX + 2560 : barnX;
      context.fillStyle = '#a83c28';
      context.fillRect(bx, 420, 190, 130);
      context.fillStyle = '#7e2a1c';
      context.beginPath();
      context.moveTo(bx - 12, 424);
      context.lineTo(bx + 95, 350);
      context.lineTo(bx + 202, 424);
      context.closePath();
      context.fill();
      context.fillStyle = '#f2e6c8';
      context.fillRect(bx + 78, 480, 34, 70);
      context.strokeStyle = '#7e2a1c';
      context.lineWidth = 4;
      context.beginPath();
      context.moveTo(bx + 78, 480);
      context.lineTo(bx + 112, 550);
      context.moveTo(bx + 112, 480);
      context.lineTo(bx + 78, 550);
      context.stroke();
    }
  }

  function drawGround(state) {
    if (state.stage === 2) {
      // Kitchen floor: warm tiles from below the wall to the bottom of the screen.
      context.fillStyle = '#b98a5e';
      context.fillRect(0, 470, FIELD.width, 250);
      context.fillStyle = '#a8794e';
      for (let x = 0; x < FIELD.width; x += 80) context.fillRect(x, 470, 4, 250);
      for (let y = 470; y < FIELD.height; y += 56) context.fillRect(0, y, FIELD.width, 4);
      return;
    }
    // The dirt the turkey runs on, from just above the top lane to the bottom.
    context.fillStyle = PALETTE.ground;
    context.fillRect(0, 500, FIELD.width, 220);
    context.fillStyle = PALETTE.groundTop;
    context.fillRect(0, 500, FIELD.width, 14);
    context.fillStyle = PALETTE.grass;
    const offset = state.scrolled % 90;
    for (let x = -offset; x < FIELD.width; x += 90) {
      context.beginPath();
      context.moveTo(x, 500);
      context.lineTo(x + 8, 484);
      context.lineTo(x + 16, 500);
      context.closePath();
      context.fill();
    }
    if (state.stage === 1) {
      // The garden: round hedges instead of fence posts.
      context.fillStyle = '#4a7a35';
      const bushOffset = state.scrolled % 260;
      for (let x = -bushOffset; x < FIELD.width; x += 260) {
        ellipse(context, x + 60, 512, 70, 34);
        ellipse(context, x + 110, 520, 54, 26);
      }
      context.fillStyle = '#5d9242';
      for (let x = -bushOffset; x < FIELD.width; x += 260) {
        ellipse(context, x + 48, 500, 44, 22);
      }
      return;
    }
    // Fence posts scrolling past in the farmyard.
    context.fillStyle = PALETTE.fence;
    const postOffset = state.scrolled % 220;
    for (let x = -postOffset; x < FIELD.width; x += 220) {
      context.fillRect(x, 540, 12, 84);
      context.fillRect(x - 4, 534, 20, 10);
    }
    context.fillStyle = PALETTE.fenceLight;
    context.fillRect(0, 556, FIELD.width, 8);
    context.fillRect(0, 592, FIELD.width, 8);
  }

  function drawLeaves(state) {
    for (const leaf of state.leaves) {
      context.save();
      context.translate(leaf.x, leaf.y);
      context.rotate(leaf.rotation);
      context.fillStyle = PALETTE.leaf[leaf.colour % PALETTE.leaf.length];
      ellipse(context, 0, 0, leaf.size, leaf.size * 0.55);
      context.restore();
    }
  }

  // -- actors ----------------------------------------------------------------------------

  function drawTurkey(state) {
    const turkey = state.turkey;
    const x = TURKEY.x;
    const feetY = turkey.y - turkey.jumpY;
    const run = turkey.runPhase;
    const legSwing = turkey.onGround ? Math.sin(run * 6) * 10 : 0;
    context.save();
    context.translate(x, feetY);
    if (turkey.hidden) {
      // Only the tail feathers poke out of the hay.
      context.fillStyle = PALETTE.turkeyTail[2];
      for (let i = -1; i <= 1; i += 1) {
        context.save();
        context.rotate(i * 0.35 - 0.5);
        ellipse(context, -8 + i * 10, -46, 7, 18);
        context.restore();
      }
      context.restore();
      return;
    }
    // Tail fan.
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.9 + i * 0.45 + Math.sin(run * 6) * 0.03;
      context.save();
      context.translate(-26, -34);
      context.rotate(angle);
      context.fillStyle = PALETTE.turkeyTail[i];
      ellipse(context, -14, 0, 10, 26);
      context.restore();
    }
    // Legs.
    context.strokeStyle = PALETTE.turkeyBeak;
    context.lineWidth = 5;
    context.lineCap = 'round';
    const legLift = turkey.onGround ? 0 : 14;
    context.beginPath();
    context.moveTo(-6, -16);
    context.lineTo(-6 + legSwing, -legLift);
    context.moveTo(8, -16);
    context.lineTo(8 - legSwing, -legLift);
    context.stroke();
    // Body.
    context.fillStyle = PALETTE.turkeyBody;
    ellipse(context, 0, -34, 34, 26);
    context.fillStyle = PALETTE.turkeyDark;
    ellipse(context, -6, -28, 22, 16);
    // Wing.
    context.fillStyle = PALETTE.turkeyDark;
    context.save();
    context.translate(-4, -36);
    context.rotate(turkey.onGround ? Math.sin(run * 6) * 0.25 : -0.9);
    ellipse(context, 0, 0, 20, 11);
    context.restore();
    // Head.
    context.fillStyle = PALETTE.turkeyHead;
    ellipse(context, 28, -62, 15, 14);
    context.fillStyle = PALETTE.turkeyBeak;
    context.beginPath();
    context.moveTo(40, -64);
    context.lineTo(56, -59);
    context.lineTo(40, -56);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.turkeyWattle;
    ellipse(context, 36, -50, 5, 9);
    context.fillStyle = '#1c1c1c';
    ellipse(context, 32, -66, 2.6, 2.6);
    if (turkey.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0) {
      context.globalAlpha = 0.35;
      context.fillStyle = '#ffffff';
      ellipse(context, 0, -34, 38, 40);
      context.globalAlpha = 1;
    }
    context.restore();
  }

  function drawFarmer(state) {
    const farmer = state;
    const x = farmer.farmerX;
    if (x < -120) return;
    const feetY = 664;
    const run = state.time * 9;
    const searching = farmer.farmerState === FARMER_SEARCH;
    const legSwing = searching ? 0 : Math.sin(run) * 12;
    context.save();
    context.translate(x, feetY);
    // Legs (overalls).
    context.strokeStyle = PALETTE.farmerOveralls;
    context.lineWidth = 9;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(-8, -52);
    context.lineTo(-8 + legSwing, 0);
    context.moveTo(8, -52);
    context.lineTo(8 - legSwing, 0);
    context.stroke();
    // Body (shirt + overalls).
    context.fillStyle = PALETTE.farmerShirt;
    rr(context, -20, -104, 40, 56, 10);
    context.fill();
    context.fillStyle = PALETTE.farmerOveralls;
    context.fillRect(-20, -66, 40, 18);
    // Arm with pitchfork.
    context.strokeStyle = PALETTE.farmerSkin;
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(12, -92);
    context.lineTo(34, -58);
    context.stroke();
    context.strokeStyle = '#8a6a3a';
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(30, -130);
    context.lineTo(44, -34);
    context.stroke();
    context.strokeStyle = '#d7dde6';
    context.lineWidth = 3;
    for (const prong of [-4, 0, 4]) {
      context.beginPath();
      context.moveTo(30 + prong, -130);
      context.lineTo(30 + prong, -146);
      context.stroke();
    }
    // Head and straw hat.
    context.fillStyle = PALETTE.farmerSkin;
    ellipse(context, 4, -118, 15, 16);
    context.fillStyle = PALETTE.farmerHat;
    ellipse(context, 4, -130, 30, 7);
    ellipse(context, 4, -138, 17, 12);
    context.fillStyle = '#6e4520';
    context.fillRect(-12, -138, 32, 5);
    // Moustache and eye.
    context.fillStyle = '#5a3a1a';
    context.fillRect(-2, -110, 14, 4);
    context.fillStyle = '#1c1c1c';
    ellipse(context, 12, -120, 2.4, 2.4);
    // His mood, in a bubble.
    if (farmer.farmerState === FARMER_SPOT) {
      context.fillStyle = '#ffffff';
      ellipse(context, 34, -168, 20, 18);
      context.fillStyle = PALETTE.danger;
      context.font = 'bold 26px ' + FONT;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText('!', 34, -168);
    } else if (farmer.farmerState === FARMER_SEARCH) {
      context.fillStyle = '#ffffff';
      ellipse(context, 34, -168, 20, 18);
      context.fillStyle = '#3a2410';
      context.font = 'bold 26px ' + FONT;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText('?', 34, -168);
    }
    context.restore();
  }

  // -- hazards and pickups -----------------------------------------------------------------

  function drawObstacle(obstacle, time) {
    const laneY = LANES[obstacle.lane];
    const x = obstacle.x;
    if (obstacle.kind === KIND_FENCE) {
      context.fillStyle = PALETTE.fence;
      context.fillRect(x, laneY - 64, 8, 64);
      context.fillRect(x + obstacle.width - 8, laneY - 64, 8, 64);
      context.fillStyle = PALETTE.fenceLight;
      context.fillRect(x - 4, laneY - 60, obstacle.width + 8, 10);
      context.fillRect(x - 4, laneY - 34, obstacle.width + 8, 10);
    } else if (obstacle.kind === KIND_PUMPKIN) {
      context.fillStyle = PALETTE.pumpkin;
      ellipse(context, x + 29, laneY - 26, 30, 26);
      context.fillStyle = PALETTE.pumpkinDark;
      ellipse(context, x + 29, laneY - 26, 22, 18);
      context.strokeStyle = PALETTE.pumpkinDark;
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(x + 29, laneY - 50);
      context.quadraticCurveTo(x + 34, laneY - 60, x + 42, laneY - 58);
      context.stroke();
      context.fillStyle = '#1c1c1c';
      ellipse(context, x + 40, laneY - 30, 3, 4);
      ellipse(context, x + 18, laneY - 30, 3, 4);
    } else if (obstacle.kind === KIND_KNIFE) {
      const y = laneY + (obstacle.falling ? obstacle.fallY : 0);
      if (obstacle.falling) {
        context.fillStyle = 'rgba(0,0,0,0.25)';
        ellipse(context, x + 15, laneY + 2, 22, 5);
      }
      context.save();
      context.translate(x + 15, y - 30);
      context.rotate(0.5);
      context.fillStyle = PALETTE.knifeBlade;
      context.beginPath();
      context.moveTo(-6, -34);
      context.lineTo(6, -34);
      context.lineTo(2, 26);
      context.lineTo(-2, 34);
      context.lineTo(-6, 26);
      context.closePath();
      context.fill();
      context.fillStyle = PALETTE.knifeHandle;
      context.fillRect(-7, -46, 14, 14);
      context.restore();
    } else if (obstacle.kind === KIND_OVEN) {
      const ovenY = laneY - 96;
      context.fillStyle = PALETTE.oven;
      rr(context, x, ovenY, obstacle.width, 96, 8);
      context.fill();
      context.fillStyle = PALETTE.ovenDoor;
      rr(context, x + 18, ovenY + 16, obstacle.width - 36, 60, 6);
      context.fill();
      context.fillStyle = '#ff9933';
      context.fillRect(x + 30, ovenY + 28, obstacle.width - 60, 8);
      // Flame jets on top.
      for (let i = 0; i < 4; i += 1) {
        const flameX = x + 26 + i * 42;
        const flicker = 14 + Math.sin(time * 10 + i * 2) * 6;
        context.fillStyle = PALETTE.flame[i % 3];
        context.beginPath();
        context.moveTo(flameX - 10, ovenY);
        context.quadraticCurveTo(flameX, ovenY - flicker - 12, flameX + 10, ovenY);
        context.closePath();
        context.fill();
      }
      context.fillStyle = '#d7dde6';
      for (let i = 0; i < 3; i += 1) ellipse(context, x + 40 + i * 45, ovenY + 8, 5, 5);
    } else if (obstacle.kind === KIND_HAY) {
      context.fillStyle = PALETTE.hay;
      ellipse(context, x + 58, laneY - 40, 58, 40);
      context.fillStyle = PALETTE.hayDark;
      for (let i = 0; i < 5; i += 1) {
        context.beginPath();
        context.moveTo(x + 12 + i * 22, laneY - 72);
        context.quadraticCurveTo(x + 22 + i * 22, laneY - 40, x + 12 + i * 22, laneY - 10);
        context.stroke();
      }
      context.strokeStyle = PALETTE.hayDark;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x + 10, laneY - 40);
      context.lineTo(x + 106, laneY - 40);
      context.stroke();
    }
  }

  function drawPickup(pickup, time) {
    const laneY = LANES[pickup.lane];
    const bob = Math.sin(time * 3 + pickup.x / 40) * 4;
    if (pickup.kind === KIND_CORN) {
      context.fillStyle = PALETTE.corn;
      ellipse(context, pickup.x, laneY - 34 + bob, 12, 18);
      context.fillStyle = PALETTE.cornHusk;
      context.beginPath();
      context.moveTo(pickup.x - 10, laneY - 22 + bob);
      context.lineTo(pickup.x - 16, laneY - 6 + bob);
      context.lineTo(pickup.x - 4, laneY - 16 + bob);
      context.closePath();
      context.fill();
      context.beginPath();
      context.moveTo(pickup.x + 10, laneY - 22 + bob);
      context.lineTo(pickup.x + 16, laneY - 6 + bob);
      context.lineTo(pickup.x + 4, laneY - 16 + bob);
      context.closePath();
      context.fill();
    } else if (pickup.kind === KIND_GRAVY) {
      context.fillStyle = '#4a7fb5';
      context.beginPath();
      context.moveTo(pickup.x - 18, laneY - 30 + bob);
      context.quadraticCurveTo(pickup.x, laneY - 44 + bob, pickup.x + 18, laneY - 30 + bob);
      context.quadraticCurveTo(pickup.x + 14, laneY - 12 + bob, pickup.x, laneY - 12 + bob);
      context.quadraticCurveTo(pickup.x - 14, laneY - 12 + bob, pickup.x - 18, laneY - 30 + bob);
      context.closePath();
      context.fill();
      context.fillStyle = '#e8e0d0';
      ellipse(context, pickup.x, laneY - 32 + bob, 12, 4);
    }
  }

  // -- HUD and screens ---------------------------------------------------------------------

  function drawFeather(x, y, scale, filled) {
    context.save();
    context.translate(x, y);
    context.rotate(-0.4);
    context.fillStyle = filled ? PALETTE.turkeyTail[2] : 'rgba(255,255,255,0.25)';
    ellipse(context, 0, 0, 6 * scale, 12 * scale);
    context.restore();
  }

  function drawHud(state, best) {
    panel(context, 16, 14, 560, 64);
    context.fillStyle = PALETTE.text;
    context.textAlign = 'left';
    context.textBaseline = 'middle';
    context.font = 'bold 22px ' + FONT;
    context.fillText(`SCORE ${Math.floor(state.score)}`, 34, 34);
    context.font = 'bold 22px ' + FONT;
    context.fillText(`${Math.floor(state.distance)} m`, 34, 60);
    context.font = 'bold 15px ' + FONT;
    context.fillStyle = PALETTE.muted;
    context.fillText(`BEST ${best}`, 230, 34);
    context.fillStyle = PALETTE.text;
    context.fillText(STAGES[state.stage].name, 230, 60);
    for (let i = 0; i < 3; i += 1) drawFeather(430 + i * 30, 46, 1.1, i < state.lives);

    // The farmer-gap meter: how close he is behind the turkey.
    panel(context, 1000, 14, 264, 64);
    context.fillStyle = PALETTE.muted;
    context.font = 'bold 14px ' + FONT;
    context.fillText('FARMER', 1016, 30);
    const ratio = Math.max(0, Math.min(1, state.farmerGap / 420));
    context.fillStyle = 'rgba(0,0,0,0.4)';
    rr(context, 1016, 44, 232, 16, 8);
    context.fill();
    context.fillStyle = ratio > 0.5 ? PALETTE.good : ratio > 0.25 ? PALETTE.turkeyTail[2] : PALETTE.danger;
    if (ratio > 0) {
      rr(context, 1016, 44, 232 * ratio, 16, 8);
      context.fill();
    }
    context.fillStyle = PALETTE.text;
    context.font = 'bold 13px ' + FONT;
    context.textAlign = 'right';
    context.fillText(ratio > 0.5 ? 'far behind' : ratio > 0.25 ? 'closing in!' : 'RIGHT BEHIND YOU', 1248, 30);
    context.textAlign = 'left';

    if (state.banner.timer > 0) {
      context.globalAlpha = Math.min(1, state.banner.timer);
      context.font = 'bold 30px ' + FONT_DISPLAY;
      const textWidth = context.measureText(state.banner.text).width;
      context.fillStyle = 'rgba(30, 16, 4, 0.72)';
      rr(context, FIELD.width / 2 - textWidth / 2 - 24, 102, textWidth + 48, 52, 26);
      context.fill();
      context.fillStyle = PALETTE.text;
      context.textAlign = 'center';
      context.fillText(state.banner.text, FIELD.width / 2, 130);
      context.textAlign = 'left';
      context.globalAlpha = 1;
    }
    if (state.hitFlash > 0) {
      context.fillStyle = `rgba(255, 40, 20, ${Math.min(0.35, state.hitFlash)})`;
      context.fillRect(0, 0, FIELD.width, FIELD.height);
    }
  }

  function drawTitle(state, best) {
    context.fillStyle = 'rgba(30, 16, 4, 0.45)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(context, 240, 90, 800, 540);
    context.textAlign = 'center';
    context.fillStyle = PALETTE.panelEdge;
    context.font = 'bold 84px ' + FONT_DISPLAY;
    context.fillText('TURKEY RUN', 640, 190);
    context.fillStyle = PALETTE.text;
    context.font = 'bold 30px ' + FONT_DISPLAY;
    context.fillText('The Great Thanksgiving Escape', 640, 240);
    context.font = '20px ' + FONT;
    context.fillStyle = PALETTE.text;
    context.fillText('The farmer wants you for dinner. Run 1,000 m to the open back door.', 640, 300);
    context.fillText('Dodge fences, pumpkins and carving knives. Hide in the hay when he closes in.', 640, 330);
    context.fillText('Grab corn for points — gravy makes the farmer slip.', 640, 360);
    context.fillStyle = PALETTE.muted;
    context.font = 'bold 19px ' + FONT;
    context.fillText('↑ ↓ / W S — change lane      SPACE / click — jump      H — hide in hay', 640, 420);
    context.fillText('P — pause      M — mute', 640, 448);
    context.fillStyle = PALETTE.panelEdge;
    context.font = 'bold 26px ' + FONT_DISPLAY;
    context.fillText('Press SPACE or click to start', 640, 510);
    if (best > 0) {
      context.fillStyle = PALETTE.text;
      context.font = 'bold 20px ' + FONT;
      context.fillText(`Best score: ${best}`, 640, 550);
    }
    context.textAlign = 'left';
  }

  function drawPaused() {
    context.fillStyle = 'rgba(30, 16, 4, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(context, 440, 280, 400, 160);
    context.textAlign = 'center';
    context.fillStyle = PALETTE.text;
    context.font = 'bold 44px ' + FONT_DISPLAY;
    context.fillText('PAUSED', 640, 340);
    context.font = '20px ' + FONT;
    context.fillText('Press P to keep running', 640, 392);
    context.textAlign = 'left';
  }

  function drawOver(state, best) {
    context.fillStyle = 'rgba(30, 16, 4, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(context, 290, 130, 700, 460);
    context.textAlign = 'center';
    if (state.escaped) {
      context.fillStyle = PALETTE.good;
      context.font = 'bold 76px ' + FONT_DISPLAY;
      context.fillText('ESCAPED!', 640, 230);
      context.fillStyle = PALETTE.text;
      context.font = '22px ' + FONT;
      context.fillText('You slipped out the back door —', 640, 290);
      context.fillText('Thanksgiving dinner will have to wait.', 640, 322);
    } else {
      context.fillStyle = PALETTE.danger;
      context.font = 'bold 76px ' + FONT_DISPLAY;
      context.fillText('CAUGHT!', 640, 230);
      context.fillStyle = PALETTE.text;
      context.font = '22px ' + FONT;
      context.fillText('The farmer got you —', 640, 290);
      context.fillText('but a turkey never stops running. Try again!', 640, 322);
    }
    context.fillStyle = PALETTE.text;
    context.font = 'bold 26px ' + FONT;
    context.fillText(`Score ${Math.floor(state.score)}    Distance ${Math.floor(state.distance)} m`, 640, 392);
    context.fillText(`Best ${Math.max(best, Math.floor(state.score))}`, 640, 430);
    context.fillStyle = PALETTE.panelEdge;
    context.font = 'bold 24px ' + FONT_DISPLAY;
    context.fillText('Press SPACE to run again', 640, 500);
    context.textAlign = 'left';
  }

  return {
    draw(state, screen, best) {
      context.clearRect(0, 0, FIELD.width, FIELD.height);
      drawSky(state);
      drawHills(state);
      drawGround(state);
      drawLeaves(state);
      // Back-to-front: pickups, hay and hazards, then the farmer, then the turkey.
      for (const pickup of state.pickups) drawPickup(pickup, state.time);
      for (const obstacle of state.obstacles) drawObstacle(obstacle, state.time);
      drawFarmer(state);
      drawTurkey(state);
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, best);
      if (screen === SCREEN_TITLE) drawTitle(state, best);
      if (screen === SCREEN_PAUSED) drawPaused();
      if (screen === SCREEN_OVER) drawOver(state, best);
    },
  };
}
