// An original eight-bar melody for the street cellist. Notes are MIDI pitches;
// durations are in beats. Keeping the score separate makes it easy to revise.
export const CELLO_MELODY = [
  [57, 1], [60, .5], [62, .5], [64, 1], [62, 1],
  [60, 1], [57, 1], [55, 1], [57, 1],
  [52, 1], [55, .5], [57, .5], [60, 1], [59, 1],
  [57, 2], [52, 1], [57, 1],
  [53, 1], [57, .5], [60, .5], [62, 1], [60, 1],
  [59, 1], [55, 1], [52, 1], [55, 1],
  [57, .5], [59, .5], [60, 1], [59, 1], [55, 1],
  [57, 3], [null, 1],
];

export const midiFrequency = (note) => 440 * 2 ** ((note - 69) / 12);

const BEAT_SECONDS = 60 / 84;

export class StreetCello {
  constructor() {
    this.enabled = true;
    this.context = null;
    this.timer = null;
    this.noteIndex = 0;
    this.nextNoteAt = 0;
  }

  get isPlaying() {
    return this.enabled && this.timer !== null && this.context?.state === 'running';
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

    const delay = context.createDelay(.6);
    delay.delayTime.value = .19;
    const feedback = context.createGain();
    feedback.gain.value = .16;
    const wet = context.createGain();
    wet.gain.value = .18;
    this.musicBus.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(this.master);

    const real = new Float32Array(10);
    const imaginary = new Float32Array([0, 1, .7, .45, .29, .18, .12, .08, .05, .03]);
    this.celloWave = context.createPeriodicWave(real, imaginary);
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
      context.resume().then(() => {
        if (!this.enabled || this.timer !== null) return;
        this.musicBus.gain.setTargetAtTime(.55, context.currentTime, .15);
        this.nextNoteAt = context.currentTime + .08;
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
    if (!this.isPlaying) return;
    const horizon = this.context.currentTime + .32;
    while (this.nextNoteAt < horizon) {
      const [note, beats] = CELLO_MELODY[this.noteIndex];
      if (note !== null) this.playNote(note, beats * BEAT_SECONDS * .94, this.nextNoteAt);
      this.nextNoteAt += beats * BEAT_SECONDS;
      this.noteIndex = (this.noteIndex + 1) % CELLO_MELODY.length;
    }
  }

  playNote(note, duration, at) {
    const context = this.context;
    const frequency = midiFrequency(note);
    const end = at + duration;
    const tone = context.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = Math.min(1400, frequency * 5);
    tone.Q.value = .65;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(.001, at);
    envelope.gain.linearRampToValueAtTime(.22, at + .09);
    envelope.gain.setTargetAtTime(.16, at + .1, .22);
    envelope.gain.setValueAtTime(.16, end);
    envelope.gain.exponentialRampToValueAtTime(.001, end + .25);
    tone.connect(envelope);
    envelope.connect(this.musicBus);

    const vibrato = context.createOscillator();
    vibrato.frequency.value = 5.2;
    const vibratoDepth = context.createGain();
    vibratoDepth.gain.setValueAtTime(0, at);
    vibratoDepth.gain.linearRampToValueAtTime(frequency * .005, at + .22);
    vibrato.connect(vibratoDepth);
    for (const [type, gainValue, detune] of [['cello', .55, -3], ['cello', .3, 3], ['sine', .15, 0]]) {
      const oscillator = context.createOscillator();
      if (type === 'cello') oscillator.setPeriodicWave(this.celloWave);
      else oscillator.type = type;
      oscillator.frequency.value = frequency;
      oscillator.detune.value = detune;
      vibratoDepth.connect(oscillator.frequency);
      const voiceGain = context.createGain();
      voiceGain.gain.value = gainValue;
      oscillator.connect(voiceGain);
      voiceGain.connect(tone);
      oscillator.start(at);
      oscillator.stop(end + .27);
    }
    vibrato.start(at);
    vibrato.stop(end + .27);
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
