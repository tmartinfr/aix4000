import test from 'node:test';
import assert from 'node:assert/strict';
import { createCalissons, createPlayer, createWaveEnemies, collectCalisson, enemyTypes, FINISH_X, ROI_RENE_X, WORLD, punchDamage, reachedFinish, waves } from '../src/game/model.js';

test('one Calisson behind the final wave heals and powers the player', () => {
  const [calisson, ...others] = createCalissons();
  assert.equal(others.length, 0);
  assert.ok(calisson.x > Math.max(...waves[2].foes.map(([, x]) => x)));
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

test('wave enemies use configured stats and include handbag ladies', () => {
  for (let wave = 0; wave < waves.length; wave++) {
    for (const enemy of createWaveEnemies(wave)) {
      assert.equal(enemy.hp, enemyTypes[enemy.type].hp);
      assert.equal(enemy.max, enemy.hp);
    }
  }
  assert.equal(createWaveEnemies(1).filter(enemy => enemy.type === 'lady').length, 1);
  assert.equal(createWaveEnemies(2).filter(enemy => enemy.type === 'lady').length, 1);
});
