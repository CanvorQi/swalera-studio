// Poses are built by moving the pixels of the standing sprite, so every outfit, hair style and body works in all of them.
// A pose frame fills a 32x32 slot; a standing sprite sits in its middle columns (8-23).
const SLOT = 32;
const SLOT_X = 8;
const HIP = 24; // first row of a standing sprite that belongs to the legs

// order: frames in playing order. speed: seconds per step.
const POSES = {
  walk: { name: 'Yürüme', order: WALK_ORDER, speed: WALK_CYCLE / WALK_ORDER.length },
  idle: { name: 'Bekleme', order: [0, 0, 1, 1], speed: 0.35 },
  bend: { name: 'Eğilme', order: [0, 1, 2, 2, 2, 1], speed: 0.22 },
  sit: { name: 'Oturma', order: [0, 0, 1, 1], speed: 0.45 },
  lie: { name: 'Uzanma', order: [0, 0, 1, 1], speed: 0.5 },
  jump: { name: 'Zıplama', order: [0, 1, 2, 3, 3, 2, 1, 0], speed: 0.08 },
  wave: { name: 'El sallama', order: [0, 1], speed: 0.25 },
};
const poseFrames = (pose) => Math.max(...POSES[pose].order) + 1;

const BEND_ANGLES = [0, 0.45, 0.8];
const BEND_SQUASH = [1, 0.78, 0.6];
const JUMP_LIFT = [0, 2, 4, 5];

const mirror = (cells, w) => cells.map((_, i) => cells[i - (i % w) + w - 1 - (i % w)]);

// Side poses are worked out facing left; facing right uses the right-facing art, mirrored back and forth.
function standing(c, dir, frame = 0, wave = -1) {
  return dir === 'right' ? mirror(composeCell(c, 'right', frame, wave), CELL_W) : composeCell(c, dir, frame, wave);
}

function poseCell(c, dir, pose, frame) {
  const slot = new Array(SLOT * SLOT).fill(null);
  const side = dir === 'left' || dir === 'right';
  const set = (x, y, color) => {
    if (color && x >= 0 && x < SLOT && y >= 0 && y < SLOT) slot[y * SLOT + x] = color;
  };
  const get = (cell, x, y) => (x >= 0 && x < CELL_W && y >= 0 && y < CELL_H ? cell[y * CELL_W + x] : null);
  const paste = (cell, keep, dx = 0, dy = 0) => {
    for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) if (keep(x, y)) set(SLOT_X + x + dx, y + dy, get(cell, x, y));
  };
  const all = () => true;
  const upper = (x, y) => y < HIP;
  const lower = (x, y) => y >= HIP;

  if (pose === 'walk' || pose === 'wave') {
    paste(pose === 'walk' ? standing(c, dir, frame) : standing(c, dir, 0, frame), all);
  } else if (pose === 'idle') {
    const cell = standing(c, dir);
    paste(cell, lower);
    paste(cell, upper, 0, frame);
  } else if (pose === 'jump') {
    const cell = standing(c, dir);
    if (frame === 0) {
      paste(cell, lower);
      paste(cell, upper, 0, 1);
    } else paste(cell, all, 0, -JUMP_LIFT[frame]);
  } else if (pose === 'bend') {
    const cell = standing(c, dir);
    paste(cell, lower);
    if (side) {
      // The upper body turns forward around the hip.
      const [cos, sin] = [Math.cos(BEND_ANGLES[frame]), Math.sin(BEND_ANGLES[frame])];
      const [px, py] = [7.5, HIP - 0.5];
      for (let y = 0; y < HIP + 4; y++) for (let x = -SLOT_X; x < SLOT - SLOT_X; x++) {
        const [dx, dy] = [x - px, y - py];
        const sx = Math.round(px + dx * cos - dy * sin);
        const sy = Math.round(py + dx * sin + dy * cos);
        if (sy < HIP) set(SLOT_X + x, y, get(cell, sx, sy));
      }
    } else {
      // Seen from the front or back, leaning forward makes the upper body shorter.
      for (let y = 0; y < HIP; y++) {
        const sy = Math.round(HIP - (HIP - y) / BEND_SQUASH[frame]);
        if (sy >= 0) for (let x = 0; x < CELL_W; x++) set(SLOT_X + x, y, get(cell, x, sy));
      }
    }
  } else if (pose === 'sit') {
    const cell = standing(c, dir);
    if (side) {
      // Legs stretch forward along the ground, the leg's width becoming its height.
      let back = 0;
      for (let y = HIP; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) if (get(cell, x, y)) back = Math.max(back, x);
      for (let y = HIP; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) set(SLOT_X + 6 - (y - HIP), CELL_H - 1 - (back - x), get(cell, x, y));
      paste(cell, upper, 0, 4 + frame);
    } else if (dir === 'down') {
      paste(cell, (x, y) => y >= CELL_H - 3);
      paste(cell, upper, 0, 5 + frame);
    } else {
      paste(cell, (x, y) => y >= HIP && y < HIP + 3, 0, 5);
      paste(cell, upper, 0, 5 + frame);
    }
  } else if (pose === 'lie') {
    // The standing sprite turned on its side: head to the left, lying in the bottom half of the slot.
    const cell = standing(c, dir);
    for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) {
      const breath = frame && y >= 16 && y < HIP - 1 ? 1 : 0;
      set(y, SLOT / 2 + x - breath, get(cell, x, y));
    }
  }
  return dir === 'right' ? mirror(slot, SLOT) : slot;
}

function drawPose(ctx, c, dir, pose, frame, left = 0, top = 0) {
  poseCell(c, dir, pose, frame).forEach((color, i) => {
    if (!color) return;
    ctx.fillStyle = color;
    ctx.fillRect(left + (i % SLOT), top + Math.floor(i / SLOT), 1, 1);
  });
}

// Every pose, four rows each (down, up, left, right), frames left to right.
function posesSheetCanvas(c) {
  const ids = Object.keys(POSES);
  const canvas = newCanvas(SLOT * Math.max(...ids.map(poseFrames)), SLOT * DIRECTIONS.length * ids.length);
  const ctx = canvas.getContext('2d');
  ids.forEach((pose, p) => DIRECTIONS.forEach((dir, d) => {
    for (let frame = 0; frame < poseFrames(pose); frame++) drawPose(ctx, c, dir, pose, frame, frame * SLOT, (p * DIRECTIONS.length + d) * SLOT);
  }));
  return canvas;
}

function poseSlotCanvas(c, dir, pose) {
  const canvas = newCanvas(SLOT, SLOT);
  drawPose(canvas.getContext('2d'), c, dir, pose, 0);
  return canvas;
}
