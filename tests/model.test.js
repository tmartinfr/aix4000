import test from 'node:test';
import assert from 'node:assert/strict';
import { createCalissons, createPlayer, createWaveEnemies, collectCalisson, enemyTypes, FINISH_X, ROI_RENE_X, WIDTH, WORLD, punchDamage, reachedFinish, shops, waves } from '../src/game/model.js';

test('named shops occupy unique storefronts, with a double-width Cintra', () => {
  assert.equal(shops.length, 10);
  assert.equal(new Set(shops.map(shop => shop.name)).size, shops.length);
  const occupied = shops.flatMap(shop => Array.from({ length: shop.span ?? 1 }, (_, offset) => shop.facade + offset));
  assert.equal(new Set(occupied).size, occupied.length);
  assert.equal(shops.find(shop => shop.name === 'CINTRA').span, 2);
});

test('one Calisson behind the final wave heals and powers the player', () => {
  const [calisson, ...others] = createCalissons();
  assert.equal(others.length, 0);
  assert.ok(calisson.x > Math.max(...createWaveEnemies(2, waves[2].x - 330).map(enemy => enemy.x)));
  assert.ok(calisson.x < FINISH_X);
  const player = createPlayer();
  player.hp = 80;
  assert.equal(collectCalisson(player, calisson), true);
  assert.equal(player.hp, 100);
  assert.equal(player.powerTime, 600);
  assert.equal(calisson.active, false);
  assert.equal(collectCalisson(player, calisson), false);
});

test('Calisson power adds one damage to regular and finishing punches', () => {
  assert.equal(punchDamage(1, false), 1);
  assert.equal(punchDamage(1, true), 2);
  assert.equal(punchDamage(3, false), 2);
  assert.equal(punchDamage(3, true), 3);
});

test('the route finishes only after wave three, beyond Roi René', () => {
  assert.ok(FINISH_X > ROI_RENE_X + 300);
  assert.ok(WORLD > FINISH_X + 100);
  assert.equal(reachedFinish(2, FINISH_X), false);
  assert.equal(reachedFinish(3, FINISH_X - 1), false);
  assert.equal(reachedFinish(3, FINISH_X), true);
});

test('wave enemies enter from the forward screen edge with configured stats', () => {
  for (let wave = 0; wave < waves.length; wave++) {
    const cameraX = waves[wave].x - 330;
    const enemies = createWaveEnemies(wave, cameraX);
    for (const enemy of enemies) {
      assert.equal(enemy.hp, enemyTypes[enemy.type].hp);
      assert.equal(enemy.max, enemy.hp);
      assert.ok(enemy.x > cameraX + WIDTH + 40);
      assert.equal(enemy.face, -1);
    }
  }
  assert.equal(createWaveEnemies(1, 0).filter(enemy => enemy.type === 'lady').length, 1);
  assert.equal(createWaveEnemies(2, 0).filter(enemy => enemy.type === 'lady').length, 1);
});
