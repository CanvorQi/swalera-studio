const CELL_W = 16;
const CELL_H = 32;
const DIRECTIONS = ['down', 'up', 'left', 'right'];
const FRAMES = 5;
// Columns of the sheet in walking order, same cycle the game uses for the player.
const WALK_ORDER = [0, 1, 2, 1, 0, 3, 4, 3];
const WALK_CYCLE = 0.6;

const artCache = new Map();

function parseArt(art) {
  let pixels = artCache.get(art);
  if (pixels) return pixels;
  pixels = [];
  const rows = art.split('\n').filter(Boolean);
  rows.forEach((line, index) => {
    const match = /^(\d\d) (\S{16})$/.exec(line);
    if (!match) throw new Error(`Bad art row: "${line}"`);
    [...match[2]].forEach((key, x) => {
      if (key !== '.') pixels.push({ x, y: Number(match[1]), key, index });
    });
  });
  artCache.set(art, pixels);
  return pixels;
}

const TO_SKIN = { C: 'o', 5: 'd', 6: 's', 7: 's', L: 'o', l: 'd', m: 'd', n: 's', B: 'o', p: 'd', q: 's' };
const TO_GLOVE = { o: 'A', d: 'P', s: 'Q' };
const TO_BOOT = { L: 'B', l: 'p', m: 'p', n: 'q' };

// Works on whatever the clothes drew, so every top and bottom gets the same curves.
function shapeBody(cell, body, view, stage) {
  const at = (x, y) => y * CELL_W + x;
  // Pushes the edge pixel at x one step outwards (dir -1 left, +1 right), the inner colour filling in behind it.
  const bulge = (x, y, dir, needsRoom) => {
    if (!cell[at(x, y)] || !cell[at(x - dir, y)] || (needsRoom && cell[at(x + dir, y)])) return;
    cell[at(x + dir, y)] = cell[at(x, y)];
    cell[at(x, y)] = cell[at(x - dir, y)];
  };
  const tint = (x, y, amount) => {
    if (cell[at(x, y)]) cell[at(x, y)] = shade(cell[at(x, y)], amount);
  };
  const chest = 18 - stage;
  const hips = 24 - stage;
  if (body === 'male') {
    if (view !== 'S') for (const y of [chest - 2, chest - 1]) {
      bulge(3, y, -1, true);
      bulge(12, y, 1, true);
    }
    return;
  }
  const edge = (y, dir) => {
    for (let x = dir < 0 ? 0 : CELL_W - 1; x >= 0 && x < CELL_W; x -= dir) if (cell[at(x, y)]) return x;
    return -1;
  };
  const widen = (y, dir) => {
    const x = edge(y, dir);
    if (x > 0 && x < CELL_W - 1) bulge(x, y, dir, true);
  };
  if (view === 'S') {
    bulge(4, chest, -1, false);
    bulge(4, chest + 1, -1, false);
    bulge(3, chest + 1, -1, true);
    bulge(4, chest + 2, -1, false);
    for (const y of [hips, hips + 1]) widen(y, 1);
    return;
  }
  if (view === 'F') {
    for (const x of [6, 9]) tint(x, chest, 0.25);
    for (const x of [5, 6, 9, 10]) tint(x, chest + 1, -0.35);
  }
  for (const y of [hips, hips + 1]) {
    widen(y, -1);
    widen(y, 1);
  }
}

// Returns 512 colours (or null) for one cell. wave: frame of the raised arm, or -1 for arms at rest.
function composeCell(c, dir, frame, wave = -1) {
  const cell = new Array(CELL_W * CELL_H).fill(null);
  const palette = buildPalette(c);
  const stage = [0, 1, 2, 1, 2][frame];
  const otherFoot = frame >= 3;
  const side = dir === 'left' || dir === 'right';
  const view = side ? 'S' : dir === 'up' ? 'B' : 'F';

  const put = (art, { colors = palette, dy = -stage, flip = false, cut = 0, remap, only } = {}) => {
    if (!art) return;
    for (const { x, y, key, index } of parseArt(art)) {
      if (y < cut || y + dy < 0 || y + dy >= CELL_H || (only && !only(x, y, key))) continue;
      const at = (y + dy) * CELL_W + (flip ? CELL_W - 1 - x : x);
      if (key === '_') {
        cell[at] = null;
        continue;
      }
      const color = colors[remap ? remap(key, index, x, y) : key];
      if (!color) throw new Error(`No colour for "${key}"`);
      cell[at] = color;
    }
  };

  const { skinFrom: sleeveEnd } = TOPS[c.top].bare ? SLEEVES.none : SLEEVES[c.sleeves];
  const gloveFrom = sleeveEnd > 3 ? 3 : 2;
  const sleeve = (key, index) => {
    const part = (index >= sleeveEnd && TO_SKIN[key]) || key;
    return (c.gloves && index >= gloveFrom && TO_GLOVE[part]) || part;
  };
  const legs = LEGS[c.legs];
  const { bootFrom = 99 } = SHOES[c.shoes];
  const legPart = (key, index) => {
    if ('Bpq'.includes(key)) return c.shoes === 'bare' ? TO_SKIN[key] : key;
    if (!legs.skirt && index >= bootFrom) return TO_BOOT[key];
    return index >= (legs.skinFrom ?? 99) ? TO_SKIN[key] : key;
  };
  const { remap: stocking } = STOCKINGS[c.stockings];
  const leg = (key, index, x, y) => (stocking ? stocking(legPart(key, index), x, y) : legPart(key, index));

  const heels = c.shoes === 'heels' && !stage && !legs.hidesShoes ? SHOES.heels : null;

  const top = TOPS[c.top];
  const neck = NECK_ITEMS[c.neck];
  const neckColors = { ...palette, ...ramp('Rrz', c.neckColor, [-0.45, 0, 0.25]) };

  if (side) {
    const half = stage === 1;
    const nearPose = !stage || (half && !otherFoot) ? 'idle' : otherFoot ? 'fwd' : 'back';
    const farPose = !stage || (half && otherFoot) ? 'idle' : otherFoot ? 'back' : 'fwd';
    put(ARMS.far[farPose], { remap: sleeve });
    put(legs.art.side[stage], { dy: 0, remap: leg });
    if (heels) put(heels.side);
    put(top.S);
    if (c.neck === 'cape') put(neck.S, { colors: neckColors });
    if (wave >= 0) put(WAVE_ARMS.side[wave], { remap: (key, index, x) => sleeve(key, Math.max(0, 8 - x)) });
    else put(ARMS.near[nearPose], { remap: sleeve });
  } else {
    if (view === 'F') put(neck.back, { colors: neckColors });
    put(legs.art.front[stage], { dy: 0, flip: otherFoot, remap: leg });
    if (heels) put(heels.front);
    put(top[view]);
    put(ARMS.front, { dy: -stage - (frame === 2 ? 1 : 0), remap: sleeve });
    if (wave >= 0) put(WAVE_ARMS.front[wave], { flip: true, remap: (key, index, x, y) => sleeve(key, Math.max(0, 17 - y)) });
    else put(ARMS.front, { dy: -stage - (frame === 4 ? 1 : 0), flip: true, remap: sleeve });
    if (c.neck === 'cape') put(neck[view], { colors: neckColors });
  }

  shapeBody(cell, c.body, view, stage);

  const hair = HAIR[c.hair];
  const hat = HATS[c.hat];
  const cut = hat.cut ?? 0;
  put(BODY[`face${view}`], { cut });
  if (view !== 'B') {
    if (c.blush) put(BODY[`blush${view}`]);
    if (c.lipstick) put(BODY[`lips${view}`]);
    put(EYES[c.eyes][view]);
    if (c.eyeshadow) put(BODY[`shadow${view}`]);
    if (c.beautyMark && dir !== 'right') put(BODY[`mark${view}`]);
  }
  if (c.neck !== 'cape') put(neck[view], { colors: neckColors });
  put(BEARD[c.beard][view], { colors: { ...palette, ...hairRamp(c.beardColor) } });
  if (!hat.coversHair) {
    const hairArt = dir === 'right' ? hair.SR ?? hair.S : hair[view];
    const { covers } = HAIR_EFFECTS[c.hairEffect];
    put(hairArt, { cut });
    if (covers) put(hairArt, { cut, colors: hairRamp(c.hairColor2), only: (x, y, key) => '1234'.includes(key) && covers(view, x, y) });
    if (hair.ears) put(BODY[`ears${view}`]);
    put(EARRINGS[c.earrings][view]);
  }
  const item = FACE_ITEMS[c.face];
  put(dir === 'right' ? item.SR ?? item.S : item[view], { cut });
  put(hat[view]);

  if (dir !== 'right') return cell;
  return cell.map((_, i) => cell[i - (i % CELL_W) + CELL_W - 1 - (i % CELL_W)]);
}

function drawCharacter(ctx, c, dir, frame, left = 0, top = 0) {
  composeCell(c, dir, frame).forEach((color, i) => {
    if (!color) return;
    ctx.fillStyle = color;
    ctx.fillRect(left + (i % CELL_W), top + Math.floor(i / CELL_W), 1, 1);
  });
}

function newCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function drawSheet(ctx, c, left = 0, top = 0) {
  DIRECTIONS.forEach((dir, row) => {
    for (let frame = 0; frame < FRAMES; frame++) drawCharacter(ctx, c, dir, frame, left + frame * CELL_W, top + row * CELL_H);
  });
}

function scaled(source, scale) {
  if (scale === 1) return source;
  const canvas = newCanvas(source.width * scale, source.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function sheetCanvas(c) {
  const canvas = newCanvas(CELL_W * FRAMES, CELL_H * DIRECTIONS.length);
  drawSheet(canvas.getContext('2d'), c);
  return canvas;
}

function poseCanvas(c, dir) {
  const canvas = newCanvas(CELL_W, CELL_H);
  drawCharacter(canvas.getContext('2d'), c, dir, 0);
  return canvas;
}
