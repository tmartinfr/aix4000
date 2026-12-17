import test from 'node:test';
import assert from 'node:assert/strict';
import { actionFor, characterDirection } from '../src/game/Input.js';

test('physical movement keys work on QWERTY and AZERTY layouts', () => {
  assert.equal(actionFor({ code: 'KeyW', key: 'w' }), 'up');
  assert.equal(actionFor({ code: 'KeyW', key: 'z' }), 'up');
  assert.equal(actionFor({ code: 'KeyA', key: 'q' }), 'left');
  assert.equal(actionFor({ code: 'KeyS', key: 's' }), 'down');
  assert.equal(actionFor({ code: 'KeyD', key: 'd' }), 'right');
});

test('letter shortcuts follow the printed keys on AZERTY', () => {
  assert.equal(characterDirection({ code: 'KeyA', key: 'q' }), -1);
  assert.equal(characterDirection({ code: 'KeyE', key: 'e' }), 1);
  assert.equal(characterDirection({ code: 'KeyQ', key: 'a' }), 0);
  assert.equal(actionFor({ code: 'Semicolon', key: 'm' }), 'music');
  assert.equal(actionFor({ code: 'KeyJ', key: 'j' }), 'attack');
});
