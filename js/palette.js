const SKINS = {
  fair: { name: 'Açık', s: '#ffd3b5', d: '#e59a78', o: '#8f4335', a: '#eb9c80', c: '#ff9d96' },
  light: { name: 'Buğday', s: '#ffbb96', d: '#d97945', o: '#82362b', a: '#e2825a', c: '#f58f7c' },
  tan: { name: 'Esmer', s: '#e9a06c', d: '#bd6b3c', o: '#6e2f26', a: '#c56a45', c: '#d97a5a' },
  brown: { name: 'Kumral', s: '#c98252', d: '#995731', o: '#582a22', a: '#9c5238', c: '#c96a4c' },
  dark: { name: 'Koyu', s: '#a8683f', d: '#7d4529', o: '#45201d', a: '#7a3a2c', c: '#a8553f' },
  deep: { name: 'Çok koyu', s: '#7c4a33', d: '#5a3126', o: '#31161a', a: '#57292a', c: '#8a4438' },
  orc: { name: 'Ork yeşili', s: '#8fbf6a', d: '#5c9150', o: '#28503f', a: '#4f7d4a', c: '#a8b85a' },
  frost: { name: 'Buz mavisi', s: '#a9d3ea', d: '#719fcb', o: '#34507f', a: '#6488bd', c: '#b6a9e0' },
};

const SWATCHES = {
  hair: ['#3b2d3a', '#77402c', '#a86a3a', '#bf5524', '#e0a53a', '#a8235f', '#d76a9a', '#5b3a8c', '#2f6fb5', '#1f8a8a', '#4c8f45', '#bcc3d0'],
  eyes: ['#654956', '#8a5228', '#3f7a4a', '#3f6f9c', '#2f9aa8', '#9a3f9c', '#c0442e', '#c99a2e'],
  cloth: ['#f2ead8', '#c2383f', '#dd7a35', '#f0b62e', '#4f9a4a', '#277a80', '#3c7ab0', '#4d65b4', '#61399a', '#dd5a70', '#5c6e85', '#463c50'],
  lips: ['#c2383f', '#e0526e', '#e8837a', '#a8235f', '#8c3a4a', '#6d3a7a'],
  jewel: ['#f2c84b', '#f4f2ff', '#bcc3d0', '#c2383f', '#3c7ab0', '#4f9a4a'],
  makeup: ['#9a3f9c', '#3c7ab0', '#1f8a8a', '#c99a2e', '#d76a9a', '#3b2d3a'],
  bold: ['#ff5fa2', '#e83f5b', '#ffb52e', '#8fe04a', '#2fd6c8', '#4a8cff', '#a45cff', '#f4f2ff'],
  leather: ['#8f5630', '#b5783f', '#5a3a30', '#544a5c', '#34806a', '#c2383f', '#3c7ab0', '#e8e2ee'],
};

function hexToHsl(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [240, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function hslToHex(h, s, l) {
  const channel = (n) => {
    const k = (n + h / 30) % 12;
    const v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(v * 255).toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

function turnHue(h, target, amount) {
  const diff = ((target - h + 540) % 360) - 180;
  return (h + Math.sign(diff) * Math.min(Math.abs(diff), amount) + 360) % 360;
}

// amount < 0 darkens towards violet, amount > 0 lightens towards yellow, as the game's own sprites do.
function shade(hex, amount) {
  const [h, s, l] = hexToHsl(hex);
  if (!amount) return hex;
  if (amount > 0) return hslToHex(turnHue(h, 55, amount * 30), s, l + (1 - l) * amount);
  // HSL overstates the saturation of near-white colours, which would give them vivid shadows.
  const saturation = l > 0.85 ? Math.min(s, 0.26) : s;
  return hslToHex(turnHue(h, 270, -amount * 28), Math.max(saturation, 0.14), l * (1 + amount));
}

function ramp(keys, hex, amounts) {
  return Object.fromEntries([...keys].map((key, i) => [key, shade(hex, amounts[i])]));
}

const hairRamp = (hex) => ramp('H1234', hex, [-0.5, -0.25, 0, 0.15, 0.34]);

function buildPalette(c) {
  const skin = SKINS[c.skin];
  const second = TOPS[c.top].matchLegs ? c.legsColor : c.topColor2;
  return {
    ...skin, k: '#222034', w: '#ffffff', g: '#f2c84b', x: '#6b3a24', G: '#2b2233', e: '#c2383f',
    y: c.lipColor, J: c.earringColor, f: c.eyeshadowColor,
    ...ramp('APQ', c.gloveColor, [-0.5, -0.22, 0]),
    ...ramp('ij', c.eyeColor, [-0.5, 0]),
    ...hairRamp(c.hairColor),
    ...ramp('Ttuv', c.hatColor, [-0.55, -0.22, 0, 0.3]),
    ...ramp('Rrz', c.bandColor, [-0.45, 0, 0.25]),
    ...ramp('C567', c.topColor, [-0.52, -0.2, 0, 0.22]),
    ...ramp('D890', second, [-0.48, -0.2, 0, 0.25]),
    ...ramp('Llmn', c.legsColor, [-0.5, -0.28, -0.12, 0]),
    ...ramp('Bpq', c.shoesColor, [-0.58, -0.26, 0]),
    ...ramp('KMN', c.stockingColor, [-0.5, -0.2, 0]),
  };
}
