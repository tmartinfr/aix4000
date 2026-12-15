import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { midiFrequency } from '../src/game/audio/MidiMusic.js';
import { parseMidi } from '../src/game/audio/MidiScore.js';

test('bundled Place au soleil MIDI contains timed notes from all three instrument tracks', () => {
  const file = readFileSync(new URL('../src/assets/place_au_soleil.mid', import.meta.url));
  const score = parseMidi(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
  assert.ok(score.duration > 60);
  assert.ok(score.notes.length > 500);
  assert.deepEqual(new Set(score.notes.map(note => note.track)), new Set([1, 2, 3]));
  assert.ok(score.notes.every(note => note.duration > 0 && note.start >= 0 && note.start + note.duration <= score.duration));
});

test('MIDI pitch conversion keeps A4 at concert pitch', () => {
  assert.equal(midiFrequency(69), 440);
  assert.ok(midiFrequency(57) < midiFrequency(60));
});
