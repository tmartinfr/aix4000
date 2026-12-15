export const WIDTH = 960;
export const HEIGHT = 540;
export const WORLD = 3060;
export const ROTONDE_X = 115;
export const ROI_RENE_X = 2445;
export const FINISH_X = 2820;
export const BEER_SLOW_FRAMES = 480;
export const PLAYER_HIT_INVULNERABILITY = 50;
export const ENEMY_HIT_STUN = 12;
export const ENEMY_FINISHER_STUN = 20;
export const REVOLVER_ROUNDS = 5;
export const REVOLVER_DAMAGE = 5;

export const waves = [
  { x: 530, foes: [['grunt', 376], ['grunt', 422], ['fast', 345]] },
  { x: 1240, foes: [['grunt', 365], ['fast', 427], ['fast', 360], ['lady', 415], ['grunt', 345]] },
  { x: 1910, foes: [['grunt', 367], ['fast', 425], ['lady', 348], ['boss', 405], ['fast', 375]] },
];

export const enemyTypes = {
  grunt: { hp: 5, speed: 1.9, damage: 12, cooldown: 75 },
  fast: { hp: 4, speed: 2.7, damage: 9, cooldown: 65 },
  lady: { hp: 4, speed: 1.7, damage: 11, cooldown: 85 },
  boss: { hp: 15, speed: 1.5, damage: 19, cooldown: 95 },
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

export const facadeX = index => index * 139 - 50;
export const facadeWidth = (index, span = 1) => span > 1 ? span * 139 - 2 : 137 + (index % 3) * 13;

export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export const rand = (low, high) => low + Math.random() * (high - low);

export function createPlayer() {
  return { x: 170, y: 403, z: 0, vz: 0, hp: 100, max: 100, face: 1, attack: 0, cool: 0, combo: 0, comboTime: 0, powerTime: 0, slowTime: 0, revolverFound: false, revolverAmmo: 0, gunFlash: 0, inv: 0, step: 0 };
}

export function discoverRevolver(player) {
  const shop = shops.find(item => item.kind === 'armory');
  const centerX = facadeX(shop.facade) + facadeWidth(shop.facade) / 2;
  if (player.revolverFound || Math.abs(player.x - centerX) > 60 || player.y > 355) return false;
  player.revolverFound = true;
  player.revolverAmmo = REVOLVER_ROUNDS;
  return true;
}

export function spendRevolverRound(player) {
  if (player.revolverAmmo <= 0) return false;
  player.revolverAmmo--;
  return true;
}

export function createCalissons() {
  return [{ x: 2740, y: 403, active: true }];
}

export function createBeers() {
  return [{ x: 900, y: 448, active: true }, { x: 2160, y: 350, active: true }];
}

export function createWaveEnemies(waveIndex, cameraX) {
  return waves[waveIndex].foes.map(([type, y], i) => {
    const x = cameraX + WIDTH + 55 + i * 25;
    const hp = enemyTypes[type].hp;
    return { type, x, y, z: 0, hp, max: hp, face: -1, flank: i === 1 || i === 4, hit: 0, stun: 0, strike: 0, cool: 35 + i * 15, step: rand(0, 6), dead: false };
  });
}

export function enemyTargetX(enemy, playerX) {
  return playerX - (enemy.flank ? 35 : 0);
}

export function isEnraged(enemy) {
  return enemy.hp > 0 && enemy.hp <= enemy.max / 2;
}

export function enemyPace(enemy) {
  const stats = enemyTypes[enemy.type];
  return isEnraged(enemy)
    ? { speed: stats.speed * 1.3, cooldown: stats.cooldown * .65 }
    : { speed: stats.speed, cooldown: stats.cooldown };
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
