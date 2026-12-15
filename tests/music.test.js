import test from 'node:test';
import assert from 'node:assert/strict';
import { CELLO_MELODY, midiFrequency } from '../src/game/audio/StreetCello.js';

test('street cello score loops in eight complete bars', () => {
  assert.equal(CELLO_MELODY.reduce((beats, [, duration]) => beats + duration, 0), 32);
  assert.ok(CELLO_MELODY.every(([note, duration]) => duration > 0 && (note === null || (note >= 36 && note <= 72))));
});

test('MIDI pitch conversion keeps A4 at concert pitch', () => {
  assert.equal(midiFrequency(69), 440);
  assert.ok(midiFrequency(57) < midiFrequency(60));
});
