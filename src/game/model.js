export const WIDTH = 960;
export const HEIGHT = 540;
export const WORLD = 3060;
export const ROTONDE_X = 115;
export const ROI_RENE_X = 2445;
export const FINISH_X = 2820;

export const waves = [
  { x: 530, foes: [['grunt', 610, 376], ['grunt', 760, 422], ['fast', 880, 345]] },
  { x: 1240, foes: [['grunt', 1330, 365], ['fast', 1430, 427], ['fast', 1550, 360], ['lady', 1660, 415]] },
  { x: 1910, foes: [['grunt', 1990, 367], ['fast', 2110, 425], ['lady', 2240, 348], ['boss', 2360, 405]] },
];

export const enemyTypes = {
  grunt: { hp: 4, speed: 1.55, damage: 12, cooldown: 75 },
  fast: { hp: 3, speed: 2.15, damage: 9, cooldown: 65 },
  lady: { hp: 3, speed: 1.3, damage: 11, cooldown: 85 },
  boss: { hp: 12, speed: 1.1, damage: 19, cooldown: 95 },
};

export const shops = [
  { facade: 3, name: 'MONOPRIX', kind: 'grocery' },
  { facade: 6, name: 'SULLY', kind: 'pub' },
  { facade: 9, name: 'ARMURERIE', kind: 'armory' },
  { facade: 12, name: 'LES DEUX GARÇONS', kind: 'burnt' },
  { facade: 16, name: 'YELLOWORKING', kind: 'coworking' },
];

export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export const rand = (low, high) => low + Math.random() * (high - low);

export function createPlayer() {
  return { x: 170, y: 403, z: 0, vz: 0, hp: 100, max: 100, face: 1, attack: 0, cool: 0, combo: 0, comboTime: 0, powerTime: 0, inv: 0, step: 0 };
}

export function createCalissons() {
  return [{ x: 2530, y: 403, active: true }];
}

export function createWaveEnemies(waveIndex) {
  return waves[waveIndex].foes.map(([type, x, y], i) => {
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

export function punchDamage(combo, powered) {
  return (combo === 3 ? 2 : 1) + Number(powered);
}

export function reachedFinish(waveIndex, x) {
  return waveIndex === waves.length && x >= FINISH_X;
}
