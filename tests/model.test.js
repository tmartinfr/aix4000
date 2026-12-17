import test from 'node:test';
import assert from 'node:assert/strict';
import { BEER_SLOW_FRAMES, BIRD_DROP_DAMAGE, DIABLINE_DAMAGE, ENEMY_FINISHER_STUN, ENEMY_HIT_STUN, PLAYER_HIT_INVULNERABILITY, REVOLVER_DAMAGE, REVOLVER_ROUNDS, birdDropHitsPlayer, canStandAt, characters, createBeers, createCalissons, createPlayer, createWaveEnemies, collectBeer, collectCalisson, diablineHitsPlayer, difficulties, discoverRevolver, enemyPace, enemyTargetX, enemyTypes, facadeWidth, facadeX, FINISH_X, ROI_RENE_X, WIDTH, WORLD, isEnraged, moveAroundFountains, playerMoveSpeed, punchDamage, punchHitsDiabline, reachedFinish, shops, shotHitsDiabline, spendRevolverRound, streetFountains, walkableFountains, waves } from '../src/game/model.js';

test('all five selectable characters carry their appearance into play', () => {
  assert.deepEqual(characters.map(character => character.id), ['jo', 'cedric', 'thomas', 'john', 'tom']);
  for (const character of characters) assert.equal(createPlayer('normal', character.id).characterId, character.id);
  assert.equal(createPlayer().characterId, 'jo');
  assert.equal(createPlayer('normal', 'unknown').characterId, 'jo');
});

test('Roi René blocks the middle lane with space to pass above or below', () => {
  const statue = walkableFountains.find(item => item.kind === 'roiRene');
  assert.equal(statue.x, ROI_RENE_X);
  assert.equal(canStandAt(statue.x, statue.y), false);
  assert.equal(canStandAt(statue.x, 325), true);
  assert.equal(canStandAt(statue.x, 455), true);
  const player = { x: statue.x - 100, y: statue.y };
  moveAroundFountains(player, 30, 0);
  assert.equal(player.x, statue.x - 100);
  moveAroundFountains(player, 0, 65);
  moveAroundFountains(player, 220, 0);
  assert.ok(player.x > statue.x);
});

test('students appear in later waves with their own combat stats', () => {
  assert.ok(enemyTypes.student.hp > 0);
  assert.equal(createWaveEnemies(0, 0).some(enemy => enemy.type === 'student'), false);
  assert.equal(createWaveEnemies(1, 0).some(enemy => enemy.type === 'student'), true);
  assert.equal(createWaveEnemies(2, 0).some(enemy => enemy.type === 'student'), true);
});

test('drunk enemies join the first and later waves with their own combat stats', () => {
  assert.ok(enemyTypes.drunk.hp > 0);
  for (const wave of [0, 2, 4]) {
    const drunks = createWaveEnemies(wave, 0).filter(enemy => enemy.type === 'drunk');
    assert.equal(drunks.length, 1);
    assert.equal(drunks[0].damage, enemyTypes.drunk.damage);
  }
});

test('Diablines hit players in their lane unless jumping or invulnerable', () => {
  const player = createPlayer();
  const bus = { x: player.x, y: player.y };
  assert.ok(DIABLINE_DAMAGE > 0);
  assert.equal(diablineHitsPlayer(bus, player), true);
  player.y += 27;
  assert.equal(diablineHitsPlayer(bus, player), false);
  player.y = bus.y;
  player.z = 25;
  assert.equal(diablineHitsPlayer(bus, player), false);
  player.z = 0;
  player.inv = 1;
  assert.equal(diablineHitsPlayer(bus, player), false);
});

test('revolver shots hit a Diabline only when crossing its lane and body', () => {
  const bus = { x: 700, y: 355 };
  const shot = { laneY: 355 };
  assert.equal(shotHitsDiabline(shot, bus, 600, 630), true);
  assert.equal(shotHitsDiabline(shot, bus, 500, 600), false);
  shot.laneY = 387;
  assert.equal(shotHitsDiabline(shot, bus, 600, 630), false);
});

test('punches reach a Diabline in front of the player on the same lane', () => {
  const player = createPlayer();
  player.y = 355;
  const bus = { x: player.x + 120, y: 355 };
  assert.equal(punchHitsDiabline(player, bus, 82), true);
  bus.x = player.x + 160;
  assert.equal(punchHitsDiabline(player, bus, 82), false);
  bus.x = player.x + 120;
  player.y += 32;
  assert.equal(punchHitsDiabline(player, bus, 82), false);
  player.y = bus.y;
  player.z = 34;
  assert.equal(punchHitsDiabline(player, bus, 82), false);
});

test('bird droppings hurt only players on the landing spot who can take damage', () => {
  const player = createPlayer();
  const drop = { x: player.x, targetY: player.y };
  assert.ok(BIRD_DROP_DAMAGE > 0);
  assert.equal(birdDropHitsPlayer(drop, player), true);
  player.x += 22;
  assert.equal(birdDropHitsPlayer(drop, player), false);
  player.x = drop.x;
  player.z = 25;
  assert.equal(birdDropHitsPlayer(drop, player), false);
  player.z = 0;
  player.inv = 1;
  assert.equal(birdDropHitsPlayer(drop, player), false);
});

test('the starting Rotonde can be walked around from the spawn point', () => {
  const rotonde = walkableFountains.find(fountain => fountain.kind === 'rotonde');
  const player = createPlayer();
  assert.ok(canStandAt(player.x, player.y));
  assert.equal(canStandAt(rotonde.x, rotonde.y), false);
  assert.ok(canStandAt(rotonde.x, 325));
  assert.ok(canStandAt(rotonde.x, 455));
  moveAroundFountains(player, 0, 52);
  moveAroundFountains(player, rotonde.x - player.x + 120, 0);
  assert.ok(player.x > rotonde.x + rotonde.rx);
});

test('street fountains block the basin but leave routes on both sides', () => {
  assert.equal(streetFountains.length, 2);
  for (const fountain of streetFountains) {
    assert.equal(canStandAt(fountain.x, fountain.y), false);
    assert.equal(canStandAt(fountain.x, 325), true);
    assert.equal(canStandAt(fountain.x, 455), true);
    const walker = { x: fountain.x - 80, y: fountain.y };
    moveAroundFountains(walker, 30, 0);
    assert.equal(walker.x, fountain.x - 80);
    moveAroundFountains(walker, 0, 65);
    moveAroundFountains(walker, 100, 0);
    assert.ok(walker.x > fountain.x);
  }
});

test('named shops occupy unique storefronts, with a double-width Cintra', () => {
  assert.equal(shops.length, 13);
  assert.equal(new Set(shops.map(shop => shop.name)).size, shops.length);
  const occupied = shops.flatMap(shop => Array.from({ length: shop.span ?? 1 }, (_, offset) => shop.facade + offset));
  assert.equal(new Set(occupied).size, occupied.length);
  assert.equal(shops.find(shop => shop.name === 'CINTRA').span, 2);
  for (const [name, kind] of [['Le Pacha', 'kebab'], ['Bar des PTT', 'bar'], ['Chez Gilles', 'barber']]) {
    const shop = shops.find(item => item.name === name);
    assert.equal(shop.kind, kind);
    assert.ok(facadeX(shop.facade) < WORLD);
  }
});

test('moving beside Armurerie secretly grants exactly five revolver shots', () => {
  const armory = shops.find(shop => shop.kind === 'armory');
  const player = createPlayer();
  player.x = facadeX(armory.facade) + facadeWidth(armory.facade) / 2;
  assert.equal(discoverRevolver(player), false);
  player.y = 350;
  assert.equal(discoverRevolver(player), true);
  assert.equal(player.revolverAmmo, REVOLVER_ROUNDS);
  assert.equal(discoverRevolver(player), false);
  for (let shot = 0; shot < REVOLVER_ROUNDS; shot++) assert.equal(spendRevolverRound(player), true);
  assert.equal(player.revolverAmmo, 0);
  assert.equal(spendRevolverRound(player), false);
  assert.equal(discoverRevolver(player), false);
  assert.equal(Math.ceil(enemyTypes.boss.hp / REVOLVER_DAMAGE), 3);
});

test('Calissons along the route heal and power the player', () => {
  const calissons = createCalissons();
  assert.equal(calissons.length, 3);
  assert.ok(calissons[0].x < calissons[1].x && calissons[1].x < calissons[2].x);
  for (const item of calissons) assert.ok(canStandAt(item.x, item.y));
  const calisson = calissons[2];
  const finalWave = waves.length - 1;
  assert.ok(calisson.x > Math.max(...createWaveEnemies(finalWave, waves[finalWave].x - 330).map(enemy => enemy.x)));
  assert.ok(calisson.x < FINISH_X);
  const player = createPlayer();
  player.hp = 80;
  assert.equal(collectCalisson(player, calisson), true);
  assert.equal(player.hp, 100);
  assert.equal(player.powerTime, 600);
  assert.equal(calisson.active, false);
  assert.equal(collectCalisson(player, calisson), false);
});

test('beer pickups slow movement, then normal speed returns', () => {
  const beers = createBeers();
  assert.equal(beers.length, 2);
  assert.ok(beers[0].x < beers[1].x);
  const player = createPlayer();
  const normalSpeed = playerMoveSpeed(player);
  assert.equal(collectBeer(player, beers[0]), true);
  assert.equal(beers[0].active, false);
  assert.equal(collectBeer(player, beers[0]), false);
  assert.equal(player.slowTime, BEER_SLOW_FRAMES);
  assert.ok(playerMoveSpeed(player) < normalSpeed);
  player.attack = 15;
  assert.ok(playerMoveSpeed(player) < 2.1);
  player.attack = 0;
  player.slowTime = 0;
  assert.equal(playerMoveSpeed(player), normalSpeed);
});

test('beer slowdown and Calisson punch power can coexist', () => {
  const player = createPlayer();
  collectBeer(player, createBeers()[0]);
  collectCalisson(player, createCalissons()[0]);
  assert.ok(playerMoveSpeed(player) < playerMoveSpeed(createPlayer()));
  assert.equal(punchDamage(1, player.powerTime > 0), 2);
});

test('Calisson power adds one damage to regular and finishing punches', () => {
  assert.equal(punchDamage(1, false), 1);
  assert.equal(punchDamage(1, true), 2);
  assert.equal(punchDamage(3, false), 2);
  assert.equal(punchDamage(3, true), 3);
});

test('the route finishes only after all five waves, beyond Roi René', () => {
  assert.ok(ROI_RENE_X > waves[waves.length - 1].x);
  assert.ok(FINISH_X > ROI_RENE_X + 150);
  assert.ok(WORLD > FINISH_X + 100);
  assert.equal(waves.length, 5);
  assert.equal(reachedFinish(waves.length - 1, FINISH_X), false);
  assert.equal(reachedFinish(waves.length, FINISH_X - 1), false);
  assert.equal(reachedFinish(waves.length, FINISH_X), true);
});

test('the upper route passes the final Roi René statue', () => {
  const walker = { x: ROI_RENE_X - 120, y: 325 };
  for (let i = 0; i < 50; i++) moveAroundFountains(walker, 10, 0);
  assert.ok(walker.x >= FINISH_X);
});

test('wave enemies enter from the forward screen edge with configured stats', () => {
  assert.deepEqual(waves.map(wave => wave.foes.length), [3, 5, 5, 5, 6]);
  assert.ok(ENEMY_HIT_STUN < 15);
  assert.ok(ENEMY_FINISHER_STUN < 24);
  assert.ok(PLAYER_HIT_INVULNERABILITY < enemyTypes.grunt.cooldown);
  for (let wave = 0; wave < waves.length; wave++) {
    const cameraX = waves[wave].x - 330;
    const enemies = createWaveEnemies(wave, cameraX);
    for (const enemy of enemies) {
      assert.equal(enemy.hp, enemyTypes[enemy.type].hp);
      assert.equal(enemy.max, enemy.hp);
      assert.ok(enemy.x > cameraX + WIDTH + 40);
      assert.ok(canStandAt(enemy.x, enemy.y));
      assert.equal(enemy.face, -1);
    }
  }
  assert.equal(createWaveEnemies(1, 0).filter(enemy => enemy.type === 'lady').length, 1);
  assert.equal(createWaveEnemies(2, 0).filter(enemy => enemy.type === 'lady').length, 1);
  assert.ok(enemyTypes.tycoon.hp > enemyTypes.boss.hp);
  assert.equal(createWaveEnemies(0, 0).some(enemy => enemy.type === 'tycoon'), false);
  assert.equal(createWaveEnemies(3, 0).some(enemy => enemy.type === 'tycoon'), true);
  assert.equal(createWaveEnemies(4, 0).some(enemy => enemy.type === 'tycoon'), true);
});

test('flankers aim behind the player after entering from the right', () => {
  for (let wave = 0; wave < waves.length; wave++) {
    const enemies = createWaveEnemies(wave, 0);
    assert.equal(enemies.filter(enemy => enemy.flank).length, wave === 0 ? 1 : 2);
    for (const enemy of enemies) {
      assert.equal(enemyTargetX(enemy, 500), enemy.flank ? 465 : 500);
    }
  }
});

test('wounded enemies become faster and attack more often', () => {
  const boss = createWaveEnemies(2, 0).find(enemy => enemy.type === 'boss');
  const normal = enemyPace(boss);
  assert.equal(isEnraged(boss), false);
  boss.hp = Math.floor(boss.max / 2);
  assert.equal(isEnraged(boss), true);
  assert.ok(enemyPace(boss).speed > normal.speed);
  assert.ok(enemyPace(boss).cooldown < normal.cooldown);
  boss.hp = 0;
  assert.equal(isEnraged(boss), false);
});

test('four difficulties scale each wave from easy to extreme', () => {
  assert.deepEqual(difficulties.map(difficulty => difficulty.id), ['easy', 'normal', 'hard', 'extreme']);
  const players = difficulties.map(difficulty => createPlayer(difficulty.id));
  assert.deepEqual(players.map(player => player.hp), [120, 100, 90, 70]);
  for (let wave = 0; wave < waves.length; wave++) {
    const cameraX = waves[wave].x - 330;
    const groups = difficulties.map(difficulty => createWaveEnemies(wave, cameraX, difficulty.id));
    for (let index = 1; index < groups.length; index++) {
      assert.ok(groups[index].length >= groups[index - 1].length);
      assert.ok(groups[index][0].hp >= groups[index - 1][0].hp);
      assert.ok(groups[index][0].damage >= groups[index - 1][0].damage);
      assert.ok(enemyPace(groups[index][0]).speed >= enemyPace(groups[index - 1][0]).speed);
      assert.ok(enemyPace(groups[index][0]).cooldown <= enemyPace(groups[index - 1][0]).cooldown);
    }
    assert.ok(groups[3].length >= groups[1].length + 3);
    if (wave === waves.length - 1) assert.ok(Math.max(...groups[3].map(enemy => enemy.x)) < createCalissons().at(-1).x);
  }
  assert.ok(difficulties[3].playerInvulnerability < PLAYER_HIT_INVULNERABILITY);
});
