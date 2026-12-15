import { parseMidi } from './MidiScore.js';

export const midiFrequency = note => 440 * 2 ** ((note - 69) / 12);

export class MidiMusic {
  constructor() {
    this.enabled = true;
    this.context = null;
    this.timer = null;
    this.score = null;
    this.scorePromise = null;
    this.noteIndex = 0;
    this.loopStart = 0;
  }

  get isPlaying() {
    return this.enabled && this.timer !== null && this.context?.state === 'running';
  }

  loadScore() {
    if (!this.scorePromise) {
      const url = new URL('../../assets/place_au_soleil.mid', import.meta.url);
      this.scorePromise = fetch(url).then(response => {
        if (!response.ok) throw new Error(`Could not load music: ${response.status}`);
        return response.arrayBuffer();
      }).then(parseMidi).then(score => {
        if (!score.notes.length || !score.duration) throw new Error('Empty MIDI score');
        this.score = score;
        return score;
      });
    }
    return this.scorePromise;
  }

  ensureContext() {
    if (this.context) return this.context;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    const context = new AudioContext();
    this.context = context;
    this.master = context.createGain();
    this.master.gain.value = .75;
    this.master.connect(context.destination);
    this.musicBus = context.createGain();
    this.musicBus.gain.value = 0;
    this.musicBus.connect(this.master);
    this.effectBus = context.createGain();
    this.effectBus.gain.value = 1;
    this.effectBus.connect(this.master);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) context.suspend();
      else if (this.enabled && this.timer !== null) context.resume();
    });
    return context;
  }

  startMusic() {
    if (!this.enabled || this.timer !== null) return;
    try {
      const context = this.ensureContext();
      if (!context) return;
      // Resume during the player's click or key press to satisfy browser audio rules.
      const resumed = context.resume();
      Promise.all([resumed, this.loadScore()]).then(() => {
        if (!this.enabled || this.timer !== null) return;
        this.musicBus.gain.setTargetAtTime(.42, context.currentTime, .15);
        this.noteIndex = 0;
        this.loopStart = context.currentTime + .08;
        this.timer = window.setInterval(() => this.schedule(), 70);
        this.schedule();
      }).catch(() => {});
    } catch { /* The game remains playable without audio. */ }
  }

  setMusicEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      if (this.timer !== null) window.clearInterval(this.timer);
      this.timer = null;
      if (this.context) this.musicBus.gain.setTargetAtTime(0, this.context.currentTime, .08);
    } else this.startMusic();
  }

  schedule() {
    if (!this.isPlaying || !this.score) return;
    const horizon = this.context.currentTime + .32;
    const { notes, duration } = this.score;
    while (this.loopStart + notes[this.noteIndex].start < horizon) {
      const note = notes[this.noteIndex];
      const at = this.loopStart + note.start;
      if (at >= this.context.currentTime - .03) this.playNote(note, at);
      this.noteIndex++;
      if (this.noteIndex === notes.length) {
        this.noteIndex = 0;
        this.loopStart += duration;
      }
    }
  }

  playNote(note, at) {
    const context = this.context;
    const frequency = midiFrequency(note.pitch);
    const bass = note.track === 3;
    const envelope = context.createGain();
    const attack = bass ? .018 : .009;
    const release = bass ? .16 : .12;
    const end = at + note.duration;
    const level = Math.min(.13, .1 * note.velocity) * (bass ? .8 : 1);
    envelope.gain.setValueAtTime(.001, at);
    envelope.gain.linearRampToValueAtTime(level, at + attack);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.001, level * .25), end);
    envelope.gain.exponentialRampToValueAtTime(.001, end + release);
    envelope.connect(this.musicBus);
    const tone = context.createOscillator();
    tone.type = bass ? 'sine' : 'triangle';
    tone.frequency.value = frequency;
    tone.connect(envelope);
    tone.start(at);
    tone.stop(end + release + .02);
    if (!bass) {
      const overtone = context.createOscillator();
      const overtoneGain = context.createGain();
      overtone.type = 'sine';
      overtone.frequency.value = frequency * 2;
      overtoneGain.gain.value = .2;
      overtone.connect(overtoneGain);
      overtoneGain.connect(envelope);
      overtone.start(at);
      overtone.stop(end + release + .02);
    }
  }

  playGunshot() {
    try {
      const context = this.ensureContext();
      if (!context) return;
      context.resume();
      const now = context.currentTime;
      const duration = .16;
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
      const noise = buffer.getChannelData(0);
      for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;
      const crack = context.createBufferSource();
      crack.buffer = buffer;
      const filter = context.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 320;
      const crackGain = context.createGain();
      crackGain.gain.setValueAtTime(.42, now);
      crackGain.gain.exponentialRampToValueAtTime(.001, now + duration);
      crack.connect(filter);
      filter.connect(crackGain);
      crackGain.connect(this.effectBus);
      crack.start(now);
      crack.stop(now + duration);

      const thump = context.createOscillator();
      const thumpGain = context.createGain();
      thump.type = 'triangle';
      thump.frequency.setValueAtTime(175, now);
      thump.frequency.exponentialRampToValueAtTime(55, now + .13);
      thumpGain.gain.setValueAtTime(.2, now);
      thumpGain.gain.exponentialRampToValueAtTime(.001, now + .14);
      thump.connect(thumpGain);
      thumpGain.connect(this.effectBus);
      thump.start(now);
      thump.stop(now + .15);
    } catch { /* The game remains playable without audio. */ }
  }

  playEffect(frequency = 220, duration = .08, type = 'square', volume = .05) {
    try {
      const context = this.ensureContext();
      if (!context) return;
      context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(50, frequency * .55), context.currentTime + duration);
      gain.gain.setValueAtTime(volume, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(this.effectBus);
      oscillator.start();
      oscillator.stop(context.currentTime + duration);
    } catch { /* Sound effects are optional. */ }
  }
}
