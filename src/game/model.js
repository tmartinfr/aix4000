export const WIDTH = 960;
export const HEIGHT = 540;
export const WORLD = 3060;
export const ROTONDE_X = 115;
export const ROI_RENE_X = 2445;
export const FINISH_X = 2820;
export const BEER_SLOW_FRAMES = 480;

export const waves = [
  { x: 530, foes: [['grunt', 376], ['grunt', 422], ['fast', 345]] },
  { x: 1240, foes: [['grunt', 365], ['fast', 427], ['fast', 360], ['lady', 415]] },
  { x: 1910, foes: [['grunt', 367], ['fast', 425], ['lady', 348], ['boss', 405]] },
];

export const enemyTypes = {
  grunt: { hp: 4, speed: 1.55, damage: 12, cooldown: 75 },
  fast: { hp: 3, speed: 2.15, damage: 9, cooldown: 65 },
  lady: { hp: 3, speed: 1.3, damage: 11, cooldown: 85 },
  boss: { hp: 12, speed: 1.1, damage: 19, cooldown: 95 },
};

export const shops = [
  { facade: 2, name: 'APPLE STORE', kind: 'apple' },
  { facade: 3, name: 'MONOPRIX', kind: 'grocery' },
  { facade: 5, name: 'PIADINA', kind: 'piadina' },
  { facade: 6, name: 'SULLY', kind: 'pub' },
  { facade: 8, name: 'BRULERIE', kind: 'coffee' },
  { facade: 9, name: 'ARMURERIE', kind: 'armory' },
  { facade: 12, name: 'LES DEUX GARÇONS', kind: 'burnt' },
  { facade: 14, name: 'BLOC SESSION', kind: 'climbing' },
  { facade: 16, name: 'YELLOWORKING', kind: 'coworking' },
  { facade: 19, name: 'CINTRA', kind: 'restaurant', span: 2 },
];

export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export const rand = (low, high) => low + Math.random() * (high - low);

export function createPlayer() {
  return { x: 170, y: 403, z: 0, vz: 0, hp: 100, max: 100, face: 1, attack: 0, cool: 0, combo: 0, comboTime: 0, powerTime: 0, slowTime: 0, inv: 0, step: 0 };
}

export function createCalissons() {
  return [{ x: 2740, y: 403, active: true }];
}

export function createBeers() {
  return [{ x: 900, y: 448, active: true }, { x: 2160, y: 350, active: true }];
}

export function createWaveEnemies(waveIndex, cameraX) {
  return waves[waveIndex].foes.map(([type, y], i) => {
    const x = cameraX + WIDTH + 55 + i * 30;
    const hp = enemyTypes[type].hp;
    return { type, x, y, z: 0, hp, max: hp, face: -1, hit: 0, stun: 0, strike: 0, cool: 35 + i * 15, step: rand(0, 6), dead: false };
  });
}

export function collectCalisson(player, item) {
  if (!item.active) return false;
  item.active = false;
  player.hp = Math.min(player.max, player.hp + 25);
  player.powerTime = 600;
  return true;
}

export function collectBeer(player, item) {
  if (!item.active) return false;
  item.active = false;
  player.slowTime = BEER_SLOW_FRAMES;
  return true;
}

export function playerMoveSpeed(player) {
  return (player.attack > 0 ? 2.1 : 3.3) * (player.slowTime > 0 ? .55 : 1);
}

export function punchDamage(combo, powered) {
  return (combo === 3 ? 2 : 1) + Number(powered);
}

export function reachedFinish(waveIndex, x) {
  return waveIndex === waves.length && x >= FINISH_X;
}
