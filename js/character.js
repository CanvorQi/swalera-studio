const DEFAULT_CHARACTER = {
  name: 'Yeni karakter',
  skin: 'light', eyes: 'normal', eyeColor: '#3f7a4a', blush: true,
  lipstick: false, lipColor: '#c2383f', earrings: 'none', earringColor: '#f2c84b',
  eyeshadow: false, eyeshadowColor: '#9a3f9c', beautyMark: false, hairEffect: 'none', hairColor2: '#ff5fa2', gloves: false, gloveColor: '#3b2d3a',
  hair: 'short', hairColor: '#77402c',
  beard: 'none', beardColor: '#77402c',
  hat: 'none', hatColor: '#dcae4e', bandColor: '#c2383f',
  face: 'none', neck: 'none', neckColor: '#c2383f',
  top: 'tshirt', topColor: '#3c7ab0', topColor2: '#f2ead8', sleeves: 'short',
  legs: 'pants', legsColor: '#463c50', shoes: 'shoes', shoesColor: '#8f5630',
};

const PRESETS = [
  { name: 'Çiftçi', hair: 'braids', hairColor: '#bf5524', hat: 'straw', top: 'overalls', topColor: '#f2ead8', sleeves: 'long', legsColor: '#3c7ab0' },
  { name: 'Balıkçı', skin: 'tan', eyeColor: '#3f6f9c', blush: false, hairColor: '#bcc3d0', beard: 'long', beardColor: '#bcc3d0', hat: 'beanie', hatColor: '#31508c', top: 'raincoat', topColor: '#f0b62e', sleeves: 'long', legsColor: '#565d82', shoes: 'boots', shoesColor: '#34806a' },
  { name: 'Demirci', skin: 'dark', eyeColor: '#6e4526', blush: false, hair: 'none', beard: 'full', beardColor: '#3b2d3a', hat: 'headband', hatColor: '#cc3f32', top: 'smith', topColor: '#5c6e85', topColor2: '#a5652f', legsColor: '#584c63', shoesColor: '#544a5c' },
  { name: 'Cadı', eyeColor: '#9a3f9c', hair: 'long', hairColor: '#1f8a8a', hat: 'witch', hatColor: '#52318a', bandColor: '#2f7d55', top: 'robe', topColor: '#61399a', topColor2: '#2f7d55', sleeves: 'long', legs: 'skirt', legsColor: '#61399a', shoesColor: '#58407a' },
  { name: 'Fırıncı', skin: 'tan', eyeColor: '#8a5228', hair: 'bob', hat: 'chef', hatColor: '#e6e4f0', top: 'apron', topColor: '#dd5a70', legs: 'skirt', legsColor: '#dd5a70' },
  { name: 'Gezgin', eyeColor: '#c0442e', blush: false, hair: 'spiky', hairColor: '#bcc3d0', neck: 'scarf', top: 'coat', topColor: '#277a80', sleeves: 'long', legsColor: '#575074' },
  { name: 'Şövalye', skin: 'brown', eyeColor: '#c99a2e', blush: false, hair: 'ponytail', hairColor: '#3b2d3a', neck: 'cape', neckColor: '#c2383f', top: 'armor', topColor: '#8d9bb0', topColor2: '#a5652f', sleeves: 'long', shoes: 'boots', shoesColor: '#6f7d93' },
  { name: 'Korsan', skin: 'tan', eyeColor: '#654956', blush: false, hair: 'curly', hairColor: '#3b2d3a', beard: 'mustache', beardColor: '#3b2d3a', hat: 'headband', hatColor: '#c2383f', face: 'eyepatch', top: 'striped', topColor: '#f2ead8', topColor2: '#c2383f', legs: 'shorts', legsColor: '#4d65b4', shoes: 'bare' },
  { name: 'Prenses', skin: 'fair', eyes: 'lashes', eyeColor: '#3f6f9c', lipstick: true, lipColor: '#e0526e', hair: 'fringe', hairColor: '#e0a53a', earrings: 'stud', earringColor: '#f4f2ff', hat: 'tiara', hatColor: '#f2c84b', bandColor: '#3c7ab0', top: 'gown', topColor: '#dd5a70', topColor2: '#f2ead8', legs: 'longSkirt', legsColor: '#dd5a70', shoesColor: '#c2383f' },
  { name: 'Çiçekçi', eyes: 'lashes', hair: 'wavy', hairColor: '#a86a3a', lipstick: true, lipColor: '#e8837a', hat: 'wreath', hatColor: '#f58f94', bandColor: '#4f9a4a', top: 'bodice', topColor: '#f2ead8', topColor2: '#4f9a4a', legs: 'tieredSkirt', legsColor: '#f0b62e' },
  { name: 'Köylü teyze', skin: 'tan', eyes: 'sleepy', eyeColor: '#8a5228', hat: 'headscarf', hatColor: '#c2383f', bandColor: '#f2ead8', top: 'blouse', topColor: '#61399a', topColor2: '#f2ead8', sleeves: 'long', legs: 'longSkirt', legsColor: '#277a80' },
  { name: 'Okçu', skin: 'brown', eyes: 'lashes', eyeColor: '#c99a2e', blush: false, hair: 'sidebraid', hairColor: '#3b2d3a', earrings: 'hoop', neck: 'cape', neckColor: '#4c8f45', top: 'bodice', topColor: '#f2ead8', topColor2: '#8f5630', sleeves: 'long', legsColor: '#5a3a30', shoes: 'boots', shoesColor: '#8f5630' },
  { name: 'Öğretmen', skin: 'fair', eyes: 'dots', hair: 'bun', hairColor: '#77402c', lipstick: true, face: 'glasses', neck: 'ribbon', top: 'blouse', topColor: '#f2ead8', topColor2: '#f2ead8', sleeves: 'long', legs: 'skirt', legsColor: '#4d65b4' },
  { name: 'Dansçı', skin: 'dark', eyes: 'lashes', eyeColor: '#8a5228', hair: 'twintails', hairColor: '#d76a9a', lipstick: true, lipColor: '#a8235f', earrings: 'hoop', hat: 'bow', hatColor: '#f0b62e', top: 'gown', topColor: '#61399a', topColor2: '#f0b62e', sleeves: 'none', legs: 'tieredSkirt', legsColor: '#61399a', shoesColor: '#c2383f' },
  { name: 'Savaşçı', eyes: 'lashes', eyeColor: '#2f9aa8', blush: false, hair: 'ponytail', hairColor: '#bf5524', top: 'armor', topColor: '#c99a2e', topColor2: '#c2383f', legs: 'skirt', legsColor: '#c2383f', shoes: 'shoes', shoesColor: '#8f5630' },
  { name: 'Gelin', skin: 'tan', eyes: 'lashes', eyeColor: '#3f7a4a', hair: 'wavy', hairColor: '#3b2d3a', lipstick: true, earrings: 'stud', earringColor: '#f4f2ff', hat: 'wreath', hatColor: '#f4f2ff', bandColor: '#4f9a4a', neck: 'necklace', neckColor: '#f2c84b', top: 'gown', topColor: '#f4f2ff', topColor2: '#f4f2ff', legs: 'longSkirt', legsColor: '#f4f2ff', shoesColor: '#bcc3d0' },
  { name: 'Diva', eyes: 'cateye', eyeColor: '#3f7a4a', eyeshadow: true, eyeshadowColor: '#c99a2e', lipstick: true, beautyMark: true, hair: 'glam', hairColor: '#b8322e', earrings: 'hoop', neck: 'fur', neckColor: '#f2ead8', gloves: true, gloveColor: '#3b2d3a', top: 'sequin', topColor: '#a8235f', topColor2: '#ffb0d0', sleeves: 'none', legs: 'mermaid', legsColor: '#a8235f', shoes: 'heels', shoesColor: '#f2c84b' },
  { name: 'Rock yıldızı', skin: 'fair', eyes: 'cateye', eyeColor: '#2f9aa8', eyeshadow: true, eyeshadowColor: '#9a3f9c', blush: false, lipstick: true, lipColor: '#6d3a7a', hair: 'undercut', hairColor: '#3b2d3a', hairEffect: 'streak', hairColor2: '#ff5fa2', earrings: 'hoop', earringColor: '#bcc3d0', neck: 'choker', neckColor: '#c2383f', top: 'biker', topColor: '#463c50', topColor2: '#e83f5b', sleeves: 'long', legsColor: '#3c4468', shoes: 'boots', shoesColor: '#544a5c' },
  { name: 'Gizemli leydi', skin: 'tan', eyes: 'cateye', lipstick: true, beautyMark: true, hair: 'bob', hairColor: '#3b2d3a', hat: 'glam', hatColor: '#463c50', bandColor: '#c2383f', face: 'sunglasses', neck: 'necklace', neckColor: '#f4f2ff', gloves: true, gloveColor: '#c2383f', top: 'gown', topColor: '#463c50', topColor2: '#c2383f', sleeves: 'none', legs: 'mermaid', legsColor: '#463c50', shoes: 'heels', shoesColor: '#c2383f' },
  { name: 'Kabare yıldızı', skin: 'brown', eyes: 'lashes', eyeColor: '#8a5228', eyeshadow: true, eyeshadowColor: '#1f8a8a', lipstick: true, hair: 'bob', hairColor: '#3b2d3a', earrings: 'stud', earringColor: '#f4f2ff', hat: 'feather', hatColor: '#2fb5a8', bandColor: '#c99a2e', neck: 'necklace', neckColor: '#f4f2ff', gloves: true, gloveColor: '#f2ead8', top: 'sequin', topColor: '#277a80', topColor2: '#f2c84b', sleeves: 'none', legs: 'tieredSkirt', legsColor: '#277a80', shoes: 'heels', shoesColor: '#c99a2e' },
  { name: 'Kraliçe', skin: 'deep', eyes: 'cateye', eyeColor: '#c99a2e', eyeshadow: true, eyeshadowColor: '#c99a2e', lipstick: true, lipColor: '#a8235f', hair: 'glam', hairColor: '#3b2d3a', earrings: 'hoop', hat: 'crown', hatColor: '#f0b62e', bandColor: '#c2383f', neck: 'fur', neckColor: '#f4f2ff', top: 'gown', topColor: '#61399a', topColor2: '#f0b62e', sleeves: 'long', legs: 'longSkirt', legsColor: '#61399a' },
  { name: 'Pop yıldızı', eyes: 'cateye', eyeColor: '#3f6f9c', eyeshadow: true, eyeshadowColor: '#d76a9a', lipstick: true, lipColor: '#e0526e', hair: 'highpony', hairColor: '#e0a53a', hairEffect: 'ombre', hairColor2: '#ff5fa2', earrings: 'hoop', neck: 'choker', neckColor: '#3b2d3a', top: 'biker', topColor: '#dd5a70', topColor2: '#f4f2ff', sleeves: 'long', legs: 'tieredSkirt', legsColor: '#4d65b4', shoes: 'heels', shoesColor: '#f4f2ff' },
  { name: 'Femme fatale', skin: 'fair', eyes: 'cateye', eyeColor: '#3f7a4a', eyeshadow: true, eyeshadowColor: '#3b2d3a', lipstick: true, lipColor: '#c2383f', beautyMark: true, hair: 'wavy', hairColor: '#3b2d3a', earrings: 'stud', earringColor: '#f4f2ff', neck: 'choker', neckColor: '#3b2d3a', gloves: true, gloveColor: '#3b2d3a', top: 'corset', topColor: '#3b2d3a', topColor2: '#c2383f', sleeves: 'none', legs: 'slitSkirt', legsColor: '#3b2d3a', shoes: 'heels', shoesColor: '#c2383f' },
  { name: 'Parti kızı', eyes: 'lashes', eyeColor: '#3f6f9c', eyeshadow: true, eyeshadowColor: '#d76a9a', lipstick: true, lipColor: '#e0526e', hair: 'long', hairColor: '#e0a53a', earrings: 'hoop', top: 'bustier', topColor: '#dd5a70', sleeves: 'none', legs: 'miniSkirt', legsColor: '#dd5a70', shoes: 'heels', shoesColor: '#f2c84b' },
  { name: 'Tango dansçısı', skin: 'tan', eyes: 'cateye', eyeColor: '#8a5228', lipstick: true, lipColor: '#a8235f', hair: 'bun', hairColor: '#3b2d3a', hat: 'flower', hatColor: '#c2383f', earrings: 'hoop', top: 'halter', topColor: '#c2383f', sleeves: 'none', legs: 'slitSkirt', legsColor: '#c2383f', shoes: 'heels', shoesColor: '#3b2d3a' },
  { name: 'Gece kuşu', eyes: 'cateye', eyeColor: '#9a3f9c', eyeshadow: true, eyeshadowColor: '#9a3f9c', lipstick: true, lipColor: '#6d3a7a', hair: 'highpony', hairColor: '#3b2d3a', earrings: 'hoop', earringColor: '#bcc3d0', neck: 'necklace', neckColor: '#bcc3d0', top: 'plunge', topColor: '#463c50', sleeves: 'long', legs: 'miniSkirt', legsColor: '#463c50', shoes: 'boots', shoesColor: '#3b2d3a' },
  { name: 'Kovboy kızı', skin: 'light', eyes: 'lashes', eyeColor: '#3f7a4a', lipstick: true, hair: 'braids', hairColor: '#bf5524', hat: 'straw', hatColor: '#b5783f', bandColor: '#5a3a30', top: 'knotted', topColor: '#c2383f', sleeves: 'short', legs: 'hotpants', legsColor: '#3c7ab0', shoes: 'boots', shoesColor: '#8f5630' },
  { name: 'Plaj kızı', skin: 'tan', eyes: 'happy', lipstick: true, lipColor: '#e8837a', hair: 'wavy', hairColor: '#e0a53a', hat: 'straw', hatColor: '#f0b62e', bandColor: '#dd5a70', face: 'sunglasses', top: 'bikini', topColor: '#dd5a70', sleeves: 'none', legs: 'hotpants', legsColor: '#3c7ab0', shoes: 'bare' },
  { name: 'Rock kızı', skin: 'fair', eyes: 'cateye', eyeColor: '#2f9aa8', eyeshadow: true, eyeshadowColor: '#3b2d3a', blush: false, lipstick: true, lipColor: '#3b2d3a', hair: 'undercut', hairColor: '#3b2d3a', hairEffect: 'streak', hairColor2: '#e83f5b', earrings: 'hoop', earringColor: '#bcc3d0', neck: 'choker', neckColor: '#3b2d3a', top: 'crop', topColor: '#3b2d3a', sleeves: 'none', legs: 'pants', legsColor: '#2b2233', shoes: 'boots', shoesColor: '#3b2d3a' },
].map((preset) => ({ ...DEFAULT_CHARACTER, ...preset }));

const CHOICES = { skin: SKINS, eyes: EYES, hair: HAIR, beard: BEARD, earrings: EARRINGS, hairEffect: HAIR_EFFECTS, hat: HATS, face: FACE_ITEMS, neck: NECK_ITEMS, top: TOPS, sleeves: SLEEVES, legs: LEGS, shoes: SHOES };

// Rebuilds a character from untrusted data (storage, imported files), keeping only valid values.
function cleanCharacter(data) {
  const c = { ...DEFAULT_CHARACTER };
  if (!data || typeof data !== 'object') return c;
  for (const key of Object.keys(c)) {
    const value = data[key];
    if (key === 'name') c.name = typeof value === 'string' ? value.slice(0, 24) : c.name;
    else if (typeof c[key] === 'boolean') c[key] = typeof value === 'boolean' ? value : c[key];
    else if (CHOICES[key]) c[key] = Object.hasOwn(CHOICES[key], value) ? value : c[key];
    else if (/^#[0-9a-f]{6}$/i.test(value)) c[key] = value;
  }
  return c;
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const maybe = (chance, choices) => (Math.random() < chance ? pick(Object.keys(choices).filter((key) => key !== 'none')) : 'none');

function randomCharacter(name) {
  const hairColor = pick(SWATCHES.hair);
  const top = pick(Object.keys(TOPS).filter((key) => key !== 'nude'));
  const legs = pick(Object.keys(LEGS).filter((key) => key !== 'nude'));
  const topColor = pick(SWATCHES.cloth);
  const others = SWATCHES.cloth.filter((color) => color !== topColor);
  const hat = maybe(0.5, HATS);
  const feminineHair = ['long', 'braids', 'bun', 'bob', 'wavy', 'twintails', 'sidebraid', 'fringe', 'glam', 'highpony', 'undercut'];
  const hair = pick(Object.keys(HAIR));
  const feminine = feminineHair.includes(hair);
  return {
    ...DEFAULT_CHARACTER, name,
    skin: pick(Object.keys(SKINS)), eyes: pick(Object.keys(EYES)), eyeColor: pick(SWATCHES.eyes), blush: Math.random() < 0.5,
    hair, hairColor, beard: feminine || hat === 'headscarf' ? 'none' : maybe(0.35, BEARD), beardColor: hairColor,
    hat, hatColor: hat === 'crown' ? '#f0b62e' : pick(SWATCHES.cloth), bandColor: pick(SWATCHES.cloth),
    eyeshadow: feminine && Math.random() < 0.35, eyeshadowColor: pick(SWATCHES.makeup), beautyMark: feminine && Math.random() < 0.2,
    hairEffect: Math.random() < 0.2 ? pick(['ombre', 'streak']) : 'none', hairColor2: pick(SWATCHES.bold),
    gloves: feminine && Math.random() < 0.2, gloveColor: pick(SWATCHES.cloth),
    lipstick: feminine && Math.random() < 0.5, lipColor: pick(SWATCHES.lips),
    earrings: feminine ? maybe(0.4, EARRINGS) : 'none', earringColor: pick(SWATCHES.jewel),
    face: maybe(0.2, FACE_ITEMS), neck: maybe(0.3, NECK_ITEMS), neckColor: pick(others),
    top, topColor, topColor2: pick(others), sleeves: pick(['long', 'long', 'short', 'none']),
    legs, legsColor: ['robe', 'gown', 'sequin'].includes(top) && LEGS[legs].skirt ? topColor : pick(others),
    shoes: pick(feminine ? ['shoes', 'boots', 'heels', 'heels'] : ['shoes', 'shoes', 'boots', 'bare']), shoesColor: pick(SWATCHES.leather),
  };
}
