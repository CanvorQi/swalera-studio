const STORAGE_KEY = 'swalera-studio';
const $ = (selector) => document.querySelector(selector);

// Thumbnail crops inside the 16x32 cell: [top row, height].
const HEAD = [1, 20];
const TORSO = [13, 17];
const FEET = [18, 14];

const tiles = (key, label, crop, show) => ({ type: 'tiles', key, label, crop, show });
const color = (key, label, swatches, show) => ({ type: 'color', key, label, swatches, show });
const SECTIONS = [
  { label: 'Yüz', controls: [
    tiles('body', 'Cinsiyet', TORSO),
    { type: 'skin', key: 'skin', label: 'Ten rengi' },
    tiles('eyes', 'Gözler', HEAD),
    color('eyeColor', 'Göz rengi', 'eyes', (c) => !['dots', 'happy'].includes(c.eyes)),
    { type: 'toggle', key: 'blush', label: 'Pembe yanaklar' },
    { type: 'toggle', key: 'beautyMark', label: 'Ben' },
    { type: 'toggle', key: 'eyeshadow', label: 'Göz farı' },
    { type: 'toggle', key: 'lipstick', label: 'Ruj' },
    color('eyeshadowColor', 'Far rengi', 'makeup', (c) => c.eyeshadow),
    color('lipColor', 'Ruj rengi', 'lips', (c) => c.lipstick),
  ] },
  { label: 'Saç', controls: [
    tiles('hair', 'Saç modeli', HEAD),
    color('hairColor', 'Saç rengi', 'hair', (c) => c.hair !== 'none'),
    tiles('hairEffect', 'Saç boyası', HEAD, (c) => c.hair !== 'none'),
    color('hairColor2', 'İkinci saç rengi', 'bold', (c) => c.hair !== 'none' && c.hairEffect !== 'none'),
    tiles('beard', 'Sakal', HEAD),
    color('beardColor', 'Sakal rengi', 'hair', (c) => c.beard !== 'none'),
  ] },
  { label: 'Şapka', controls: [
    tiles('hat', 'Şapka', HEAD),
    color('hatColor', 'Şapka rengi', 'cloth', (c) => c.hat !== 'none'),
    color('bandColor', 'İkinci renk', 'cloth', (c) => HATS[c.hat].band),
  ] },
  { label: 'Aksesuar', controls: [
    tiles('face', 'Yüz', HEAD),
    tiles('neck', 'Boyun', [9, 20]),
    color('neckColor', 'Boyun aksesuarı rengi', 'cloth', (c) => c.neck !== 'none'),
    tiles('earrings', 'Küpe', HEAD, (c) => !HATS[c.hat].coversHair),
    color('earringColor', 'Küpe rengi', 'jewel', (c) => c.earrings !== 'none' && !HATS[c.hat].coversHair),
  ] },
  { label: 'Üst', controls: [
    tiles('top', 'Kıyafet', TORSO),
    color('topColor', 'Kıyafet rengi', 'cloth'),
    color('topColor2', (c) => TOPS[c.top].second, 'cloth', (c) => TOPS[c.top].second),
    tiles('sleeves', 'Kollar', TORSO),
    { type: 'toggle', key: 'gloves', label: 'Uzun eldiven' },
    color('gloveColor', 'Eldiven rengi', 'cloth', (c) => c.gloves),
  ] },
  { label: 'Alt', controls: [
    tiles('legs', 'Alt giyim', FEET),
    color('legsColor', 'Alt giyim rengi', 'cloth'),
    tiles('stockings', 'Çorap', FEET),
    color('stockingColor', 'Çorap rengi', 'cloth', (c) => c.stockings !== 'none'),
    tiles('shoes', 'Ayakkabı', FEET),
    color('shoesColor', 'Ayakkabı rengi', 'leather', (c) => c.shoes !== 'bare'),
  ] },
];

const state = { character: { ...DEFAULT_CHARACTER }, savedId: null, library: [], direction: 'down', walking: true, pose: 'walk' };
const undoStack = [];
let committed = '';
let refreshers = [];

// ---------- storage ----------
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!data) return;
    state.character = cleanCharacter(data.character);
    state.library = (data.library ?? []).map((entry) => ({ id: String(entry.id), character: cleanCharacter(entry.character) }));
    state.savedId = state.library.some((entry) => entry.id === data.savedId) ? data.savedId : null;
  } catch (error) {
    console.error('Saved data could not be read', error);
  }
}

function store() {
  try {
    const { character, savedId, library } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ character, savedId, library }));
    return true;
  } catch {
    toast('Tarayıcı kaydetmeye izin vermedi. Yedek almak için "Yedeği indir" düğmesini kullan.');
    return false;
  }
}

// ---------- editing ----------
const snapshot = () => JSON.stringify({ character: state.character, savedId: state.savedId });

function commit() {
  const now = snapshot();
  if (now === committed) return;
  undoStack.push(committed);
  if (undoStack.length > 100) undoStack.shift();
  committed = now;
  store();
  $('#undo').disabled = false;
}

function change(patch, done = true) {
  Object.assign(state.character, patch);
  refresh();
  if (done) commit();
}

function open(character, savedId = null) {
  state.character = { ...character };
  state.savedId = savedId;
  refresh();
  commit();
}

function undo() {
  if (!undoStack.length) return;
  committed = undoStack.pop();
  const { character, savedId } = JSON.parse(committed);
  state.character = character;
  state.savedId = state.library.some((entry) => entry.id === savedId) ? savedId : null;
  $('#undo').disabled = !undoStack.length;
  store();
  refresh();
}

function refresh() {
  if (document.activeElement !== $('#name')) $('#name').value = state.character.name;
  refreshers.forEach((update) => update());
  const sheet = $('#sheet').getContext('2d');
  sheet.clearRect(0, 0, 80, 128);
  drawSheet(sheet, state.character);
  renderLibrary();
}

// ---------- editor panel ----------
function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function group(control, body) {
  const label = element('h3', { textContent: typeof control.label === 'string' ? control.label : '' });
  const node = element('section', { className: 'group' }, label, body);
  node.setAttribute('role', 'group');
  refreshers.push(() => {
    node.hidden = Boolean(control.show && !control.show(state.character));
    if (typeof control.label === 'function') label.textContent = control.label(state.character) ?? '';
    node.setAttribute('aria-label', label.textContent);
  });
  return node;
}

function tilesControl(control) {
  const body = element('div', { className: 'tiles' });
  const [top, height] = control.crop;
  for (const [id, option] of Object.entries(CHOICES[control.key])) {
    const canvas = newCanvas(CELL_W, height);
    const button = element('button', { type: 'button', className: 'tile' }, canvas, element('span', { textContent: option.name }));
    button.dataset.option = `${control.key}:${id}`;
    button.addEventListener('click', () => change({ [control.key]: id }));
    refreshers.push(() => {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawCharacter(ctx, { ...state.character, [control.key]: id }, 'down', 0, 0, -top);
      button.setAttribute('aria-pressed', state.character[control.key] === id);
    });
    body.append(button);
  }
  return group(control, body);
}

function swatch(hex, label, isSelected, onClick) {
  const button = element('button', { type: 'button', className: 'swatch', title: label });
  button.style.setProperty('--color', hex);
  button.setAttribute('aria-label', label);
  button.addEventListener('click', onClick);
  refreshers.push(() => button.setAttribute('aria-pressed', isSelected()));
  return button;
}

function colorControl(control) {
  const body = element('div', { className: 'swatches' });
  for (const hex of SWATCHES[control.swatches]) {
    body.append(swatch(hex, hex, () => state.character[control.key].toLowerCase() === hex, () => change({ [control.key]: hex })));
  }
  const input = element('input', { type: 'color' });
  input.addEventListener('input', () => change({ [control.key]: input.value }, false));
  input.addEventListener('change', commit);
  refreshers.push(() => { input.value = state.character[control.key]; });
  body.append(element('label', { className: 'custom' }, input, 'Özel renk'));
  return group(control, body);
}

function skinControl(control) {
  const body = element('div', { className: 'swatches' });
  for (const [id, skin] of Object.entries(SKINS)) {
    body.append(swatch(skin.s, skin.name, () => state.character.skin === id, () => change({ skin: id })));
  }
  return group(control, body);
}

function toggleControl(control) {
  const input = element('input', { type: 'checkbox' });
  input.addEventListener('change', () => change({ [control.key]: input.checked }));
  refreshers.push(() => { input.checked = state.character[control.key]; });
  return element('label', { className: 'toggle' }, input, control.label);
}

const CONTROLS = { tiles: tilesControl, color: colorControl, skin: skinControl, toggle: toggleControl };

function showSection(index) {
  refreshers = [];
  $('#controls').replaceChildren(...SECTIONS[index].controls.map((control) => CONTROLS[control.type](control)));
  $('#controls').setAttribute('aria-labelledby', `tab-${index}`);
  [...$('#tabs').children].forEach((tab, i) => {
    tab.setAttribute('aria-selected', i === index);
    tab.tabIndex = i === index ? 0 : -1;
  });
  refresh();
}

function buildTabs() {
  SECTIONS.forEach((section, index) => {
    const tab = element('button', { type: 'button', id: `tab-${index}`, textContent: section.label });
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'controls');
    tab.addEventListener('click', () => showSection(index));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      event.stopPropagation();
      const next = (index + step + SECTIONS.length) % SECTIONS.length;
      showSection(next);
      $(`#tab-${next}`).focus();
    });
    $('#tabs').append(tab);
  });
}

// ---------- library ----------
function card(character, onOpen) {
  const canvas = poseCanvas(character, 'down');
  const button = element('button', { type: 'button', className: 'card' }, canvas, element('span', { textContent: character.name }));
  button.addEventListener('click', onOpen);
  return button;
}

function renderLibrary() {
  $('#library-empty').hidden = state.library.length > 0;
  $('#library').replaceChildren(...state.library.map((entry) => {
    const button = card(entry.character, () => open(entry.character, entry.id));
    button.setAttribute('aria-pressed', entry.id === state.savedId);
    const remove = element('button', { type: 'button', className: 'remove', textContent: '×' });
    remove.setAttribute('aria-label', `${entry.character.name} karakterini sil`);
    remove.addEventListener('click', () => {
      if (!confirm(`"${entry.character.name}" kayıtlardan silinsin mi?`)) return;
      state.library = state.library.filter((other) => other !== entry);
      if (state.savedId === entry.id) state.savedId = null;
      committed = snapshot();
      store();
      refresh();
    });
    return element('div', { className: 'card-wrap' }, button, remove);
  }));
  $('#save').textContent = state.savedId ? 'Değişiklikleri kaydet' : 'Kaydet';
  $('#save-copy').hidden = !state.savedId;
}

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function save(asCopy) {
  const existing = !asCopy && state.library.find((entry) => entry.id === state.savedId);
  if (existing) {
    existing.character = { ...state.character };
  } else {
    if (asCopy) state.character.name = `${state.character.name} 2`.slice(0, 24);
    state.savedId = newId();
    state.library.push({ id: state.savedId, character: { ...state.character } });
  }
  committed = snapshot();
  const stored = store();
  refresh();
  if (stored) toast(`${state.character.name} kaydedildi`);
}

// ---------- files ----------
const TURKISH = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
function fileName(suffix) {
  const name = state.character.name.toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (ch) => TURKISH[ch]);
  return `${name.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'karakter'}${suffix}`;
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  element('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  toast(`${name} indirildi`);
}

function downloadPng(canvas, suffix) {
  const scale = Number($('#scale').value);
  scaled(canvas, scale).toBlob((blob) => download(blob, fileName(`${suffix}${scale > 1 ? `_${scale}x` : ''}.png`)));
}

function exportBackup() {
  const data = { app: STORAGE_KEY, characters: state.library.map((entry) => entry.character) };
  download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), 'swalera_karakterler.json');
}

async function importBackup(file) {
  try {
    const { characters } = JSON.parse(await file.text());
    if (!Array.isArray(characters)) throw new Error('No characters');
    state.library.push(...characters.map((character) => ({ id: newId(), character: cleanCharacter(character) })));
    const stored = store();
    refresh();
    if (stored) toast(`${characters.length} karakter eklendi`);
  } catch {
    toast('Bu dosya okunamadı. Buradan indirdiğin .json yedeğini seç.');
  }
}

let toastTimer;
function toast(text) {
  $('#toast').textContent = text;
  $('#toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3500);
}

// ---------- stage ----------
const STAGE_W = 64;
const STAGE_H = 52;
const WALK_PIXELS = 48;
const STEP = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
const held = new Set();
const position = { x: 0, y: 0 };
let walkTime = 0;
let poseTime = 0;
let lastTime = 0;
let grass;

function buildGrass() {
  grass = newCanvas(STAGE_W, STAGE_W);
  const ctx = grass.getContext('2d');
  ctx.fillStyle = '#5fa24a';
  ctx.fillRect(0, 0, STAGE_W, STAGE_W);
  let seed = 11;
  const random = (max) => { seed = (seed * 16807) % 2147483647; return seed % max; };
  for (let i = 0; i < 34; i++) {
    const x = random(STAGE_W - 3);
    const y = random(STAGE_W - 2);
    ctx.fillStyle = i % 3 ? '#4f8f43' : '#7ab957';
    ctx.fillRect(x, y, 1, 2);
    ctx.fillRect(x + 2, y, 1, 2);
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  for (const [x, y, petal] of [[9, 12, '#fff4d6'], [48, 30, '#f58f94'], [26, 55, '#fff4d6']]) {
    ctx.fillStyle = petal;
    ctx.fillRect(x, y + 1, 3, 1);
    ctx.fillRect(x + 1, y, 1, 3);
    ctx.fillStyle = '#f2c84b';
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
}

function drawStage(time) {
  const dt = Math.min(0.1, (time - lastTime) / 1000);
  lastTime = time;
  const walking = state.pose === 'walk' && (state.walking || held.size > 0);
  walkTime = walking ? walkTime + dt : 0;
  if (walking) {
    const [dx, dy] = STEP[state.direction];
    position.x = (position.x + dx * WALK_PIXELS * dt + STAGE_W) % STAGE_W;
    position.y = (position.y + dy * WALK_PIXELS * dt + STAGE_W) % STAGE_W;
  }
  const ctx = $('#stage').getContext('2d');
  const ox = -Math.floor(position.x);
  const oy = -Math.floor(position.y);
  for (const x of [ox, ox + STAGE_W]) for (const y of [oy, oy + STAGE_W]) ctx.drawImage(grass, x, y);
  ctx.fillStyle = 'rgba(20, 40, 40, 0.35)';
  if (state.pose === 'lie') {
    ctx.fillRect(18, 41, 28, 3);
    ctx.fillRect(17, 42, 30, 1);
  } else {
    ctx.fillRect(26, 41, 12, 3);
    ctx.fillRect(25, 42, 14, 1);
  }
  if (state.pose === 'walk') {
    const step = Math.floor((walkTime / WALK_CYCLE) * WALK_ORDER.length) % WALK_ORDER.length;
    drawCharacter(ctx, state.character, state.direction, WALK_ORDER[step], 24, 11);
  } else {
    const { order, speed } = POSES[state.pose];
    poseTime += dt;
    drawPose(ctx, state.character, state.direction, state.pose, order[Math.floor(poseTime / speed) % order.length], 24 - SLOT_X, 11);
  }
  requestAnimationFrame(drawStage);
}

function face(direction) {
  state.direction = direction;
  document.querySelectorAll('[data-direction]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.direction === direction));
}

function setWalking(walking) {
  state.walking = walking;
  $('#walk').setAttribute('aria-pressed', walking);
  if (walking) setPose('walk');
}

function setPose(pose) {
  state.pose = pose;
  poseTime = 0;
  $('#motion').value = pose;
}

const KEYS = { ArrowDown: 'down', ArrowUp: 'up', ArrowLeft: 'left', ArrowRight: 'right', KeyS: 'down', KeyW: 'up', KeyA: 'left', KeyD: 'right' };

function bindEvents() {
  document.querySelectorAll('[data-direction]').forEach((button) => button.addEventListener('click', () => face(button.dataset.direction)));
  $('#walk').addEventListener('click', () => setWalking(!state.walking));
  $('#name').addEventListener('input', (event) => { state.character.name = event.target.value; });
  $('#name').addEventListener('change', () => {
    state.character.name = state.character.name.trim() || DEFAULT_CHARACTER.name;
    $('#name').value = state.character.name;
    commit();
  });
  $('#random').addEventListener('click', () => open(randomCharacter(state.savedId ? DEFAULT_CHARACTER.name : state.character.name)));
  $('#new').addEventListener('click', () => open(DEFAULT_CHARACTER));
  $('#undo').addEventListener('click', undo);
  $('#save').addEventListener('click', () => save(false));
  $('#save-copy').addEventListener('click', () => save(true));
  $('#download-sheet').addEventListener('click', () => downloadPng(sheetCanvas(state.character), ''));
  $('#download-pose').addEventListener('click', () => downloadPng(state.pose === 'walk'
    ? poseCanvas(state.character, state.direction)
    : poseSlotCanvas(state.character, state.direction, state.pose), '_poz'));
  $('#download-poses').addEventListener('click', () => downloadPng(posesSheetCanvas(state.character), '_hareketler'));
  $('#motion').append(...Object.entries(POSES).map(([id, pose]) => element('option', { value: id, textContent: pose.name })));
  $('#motion').addEventListener('change', (event) => {
    setPose(event.target.value);
    setWalking(state.pose === 'walk');
  });
  $('#export').addEventListener('click', exportBackup);
  $('#import').addEventListener('click', () => $('#import-file').click());
  $('#import-file').addEventListener('change', (event) => {
    const [file] = event.target.files;
    if (file) importBackup(file);
    event.target.value = '';
  });

  addEventListener('keydown', (event) => {
    if (event.target.matches('input:not([type=checkbox]), select')) return;
    if ((event.ctrlKey || event.metaKey) && event.code === 'KeyZ') {
      event.preventDefault();
      undo();
      return;
    }
    const direction = KEYS[event.code];
    if (!direction || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    held.add(event.code);
    face(direction);
    if (state.pose !== 'walk') setPose('walk');
  });
  addEventListener('keyup', (event) => held.delete(event.code));
  addEventListener('blur', () => held.clear());
}

load();
committed = snapshot();
buildGrass();
buildTabs();
bindEvents();
for (const [id, body] of [['#presets-female', 'female'], ['#presets-male', 'male']]) {
  $(id).append(...PRESETS.filter((preset) => preset.body === body).map((preset) => card(preset, () => open(preset))));
}
$('#outfits').append(...PRESETS.map((preset) => card(preset, () => change(Object.fromEntries(OUTFIT_KEYS.map((key) => [key, preset[key]]))))));
face('down');
setWalking(!matchMedia('(prefers-reduced-motion: reduce)').matches);
showSection(0);
requestAnimationFrame(drawStage);

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch((error) => console.error('Service worker failed', error));
}
