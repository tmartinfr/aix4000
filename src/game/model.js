export const WIDTH = 960;
export const HEIGHT = 540;
export const WORLD = 4800;
export const ROTONDE_X = 250;
export const ROI_RENE_X = 4350;
export const FINISH_X = 4570;
export const streetFountains = [
  { x: 880, y: 390, kind: 'moss' },
  { x: 1720, y: 390, kind: 'stone' },
];
export const walkableFountains = [
  { x: ROTONDE_X, y: 390, rx: 115, ry: 38, kind: 'rotonde' },
  ...streetFountains,
  { x: ROI_RENE_X, y: 390, rx: 86, ry: 38, kind: 'roiRene' },
];
export const BEER_SLOW_FRAMES = 480;
export const PLAYER_HIT_INVULNERABILITY = 50;
export const ENEMY_HIT_STUN = 12;
export const ENEMY_FINISHER_STUN = 20;
export const REVOLVER_ROUNDS = 5;
export const REVOLVER_DAMAGE = 5;
export const BIRD_DROP_DAMAGE = 8;
export const DIABLINE_DAMAGE = 13;

export const waves = [
  { x: 530, foes: [['grunt', 376], ['drunk', 422], ['fast', 345]] },
  { x: 1080, foes: [['grunt', 365], ['fast', 427], ['student', 360], ['lady', 415], ['grunt', 345]] },
  { x: 1610, foes: [['drunk', 367], ['fast', 425], ['lady', 348], ['boss', 405], ['student', 375]] },
  { x: 2550, foes: [['fast', 350], ['grunt', 420], ['student', 375], ['tycoon', 405], ['lady', 345]] },
  { x: 3350, foes: [['tycoon', 390], ['fast', 440], ['boss', 365], ['student', 415], ['lady', 350], ['drunk', 390]] },
];

export const enemyTypes = {
  grunt: { hp: 5, speed: 1.9, damage: 12, cooldown: 75 },
  drunk: { hp: 5, speed: 1.65, damage: 10, cooldown: 85 },
  fast: { hp: 4, speed: 2.7, damage: 9, cooldown: 65 },
  lady: { hp: 4, speed: 1.7, damage: 11, cooldown: 85 },
  student: { hp: 4, speed: 2.2, damage: 10, cooldown: 70 },
  boss: { hp: 15, speed: 1.5, damage: 19, cooldown: 95 },
  tycoon: { hp: 18, speed: 1.35, damage: 18, cooldown: 100 },
};

export const difficulties = [
  { id: 'easy', label: 'FACILE', playerHp: 120, enemyHp: .8, enemySpeed: .85, enemyDamage: .7, enemyCooldown: 1.25, playerInvulnerability: 60, extraFoes: [[], [], [], [], []] },
  { id: 'normal', label: 'NORMAL', playerHp: 100, enemyHp: 1, enemySpeed: 1, enemyDamage: 1, enemyCooldown: 1, playerInvulnerability: PLAYER_HIT_INVULNERABILITY, extraFoes: [[], [], [], [], []] },
  { id: 'hard', label: 'DIFFICILE', playerHp: 90, enemyHp: 1.25, enemySpeed: 1.12, enemyDamage: 1.3, enemyCooldown: .8, playerInvulnerability: 44, extraFoes: [[['fast', 390]], [['lady', 390]], [['fast', 440]], [['grunt', 355]], [['fast', 430]]] },
  { id: 'extreme', label: 'EXTRÊME', playerHp: 70, enemyHp: 1.6, enemySpeed: 1.3, enemyDamage: 1.8, enemyCooldown: .6, playerInvulnerability: 34, extraFoes: [[['fast', 390], ['grunt', 440], ['lady', 350]], [['lady', 390], ['fast', 445], ['grunt', 335]], [['fast', 440], ['lady', 385], ['boss', 350]], [['fast', 430], ['grunt', 350], ['student', 390]], [['fast', 435], ['lady', 385], ['tycoon', 350]]] },
];

export const characters = [
  { id: 'jo', label: 'JO' },
  { id: 'cedric', label: 'CÉDRIC' },
  { id: 'thomas', label: 'THOMAS' },
  { id: 'john', label: 'JOHN' },
  { id: 'tom', label: 'TOM' },
];

export const difficultyById = id => difficulties.find(difficulty => difficulty.id === id) ?? difficulties[1];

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
  { facade: 22, name: 'Le Pacha', kind: 'kebab' },
  { facade: 25, name: 'Bar des PTT', kind: 'bar' },
  { facade: 28, name: 'Chez Gilles', kind: 'barber' },
];

export const facadeX = index => index * 139 - 50;
export const facadeWidth = (index, span = 1) => span > 1 ? span * 139 - 2 : 137 + (index % 3) * 13;

export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export const rand = (low, high) => low + Math.random() * (high - low);

export function canStandAt(x, y) {
  return walkableFountains.every(fountain => {
    const dx = (x - fountain.x) / (fountain.rx ?? 70);
    const dy = (y - fountain.y) / (fountain.ry ?? 38);
    return dx * dx + dy * dy >= 1;
  });
}

export function moveAroundFountains(actor, dx, dy) {
  const nextX = clamp(actor.x + dx, 42, WORLD - 42);
  const nextY = clamp(actor.y + dy, 325, 455);
  if (canStandAt(nextX, actor.y)) actor.x = nextX;
  if (canStandAt(actor.x, nextY)) actor.y = nextY;
}

export function createPlayer(difficultyId = 'normal', characterId = characters[0].id) {
  const hp = difficultyById(difficultyId).playerHp;
  return { x: 90, y: 403, z: 0, vz: 0, hp, max: hp, characterId: characters.some(character => character.id === characterId) ? characterId : characters[0].id, face: 1, attack: 0, cool: 0, combo: 0, comboTime: 0, powerTime: 0, slowTime: 0, revolverFound: false, revolverAmmo: 0, gunFlash: 0, inv: 0, step: 0 };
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
  return [
    { x: 1330, y: 403, active: true },
    { x: 2930, y: 403, active: true },
    { x: 4190, y: 403, active: true },
  ];
}

export function createBeers() {
  return [{ x: 900, y: 448, active: true }, { x: 2160, y: 350, active: true }];
}

export function createWaveEnemies(waveIndex, cameraX, difficultyId = 'normal') {
  const difficulty = difficultyById(difficultyId);
  return [...waves[waveIndex].foes, ...difficulty.extraFoes[waveIndex]].map(([type, y], i) => {
    let x = cameraX + WIDTH + 55 + Math.min(i, 4) * 25 - Math.max(0, i - 4) * 10;
    while (!canStandAt(x, y)) x += 8;
    const stats = enemyTypes[type];
    const hp = Math.ceil(stats.hp * difficulty.enemyHp);
    return { type, x, y, z: 0, hp, max: hp, damage: Math.ceil(stats.damage * difficulty.enemyDamage), speedMultiplier: difficulty.enemySpeed, cooldownMultiplier: difficulty.enemyCooldown, face: -1, flank: i === 1 || i === 4 || (i >= waves[waveIndex].foes.length && i % 2 === 0), hit: 0, stun: 0, strike: 0, cool: 35 + i * 15, step: rand(0, 6), dead: false };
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
  const speed = stats.speed * (enemy.speedMultiplier ?? 1);
  const cooldown = stats.cooldown * (enemy.cooldownMultiplier ?? 1);
  return isEnraged(enemy)
    ? { speed: speed * 1.3, cooldown: cooldown * .65 }
    : { speed, cooldown };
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

export function birdDropHitsPlayer(drop, player) {
  return player.inv <= 0 && player.z < 25 &&
    Math.abs(drop.x - player.x) < 21 && Math.abs(drop.targetY - player.y) < 20;
}

export function diablineHitsPlayer(bus, player) {
  return player.inv <= 0 && player.z < 25 &&
    Math.abs(bus.x - player.x) < 76 && Math.abs(bus.y - player.y) < 27;
}

export function shotHitsDiabline(shot, bus, left, right) {
  return bus.x + 72 >= left && bus.x - 72 <= right &&
    Math.abs(shot.laneY - bus.y) < 32;
}

export function punchHitsDiabline(player, bus, reach) {
  const forward = (bus.x - player.x) * player.face;
  return player.z < 34 && Math.abs(player.y - bus.y) < 32 &&
    forward + 72 > 5 && forward - 72 < reach;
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
