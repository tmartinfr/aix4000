import test from 'node:test';
import assert from 'node:assert/strict';
import { GameAudio } from '../src/game/audio/GameAudio.js';

test('MP3 music loops and resumes after mute or a hidden tab', () => {
  const previousAudio = globalThis.Audio;
  const previousDocument = globalThis.document;
  const listeners = new Map();
  globalThis.Audio = class {
    constructor(url) { this.src = url; this.paused = true; this.playCount = 0; }
    play() { this.paused = false; this.playCount++; return Promise.resolve(); }
    pause() { this.paused = true; }
  };
  globalThis.document = { hidden: false, addEventListener: (event, listener) => listeners.set(event, listener) };
  try {
    const audio = new GameAudio();
    assert.match(audio.music.src, /fly_me_to_the_moon\.mp3$/);
    assert.equal(audio.music.loop, true);
    assert.equal(audio.isPlaying, false);
    audio.startMusic();
    assert.equal(audio.isPlaying, true);
    audio.setMusicEnabled(false);
    assert.equal(audio.isPlaying, false);
    audio.setMusicEnabled(true);
    assert.equal(audio.isPlaying, true);
    globalThis.document.hidden = true;
    listeners.get('visibilitychange')();
    assert.equal(audio.isPlaying, false);
    globalThis.document.hidden = false;
    listeners.get('visibilitychange')();
    assert.equal(audio.isPlaying, true);
  } finally {
    globalThis.Audio = previousAudio;
    globalThis.document = previousDocument;
  }
});
