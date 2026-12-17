const musicUrl = new URL('../../assets/fly_me_to_the_moon.mp3', import.meta.url).href;

export class GameAudio {
  constructor() {
    this.enabled = true;
    this.started = false;
    this.music = new Audio(musicUrl);
    this.music.loop = true;
    this.music.preload = 'auto';
    this.music.volume = .42;
    this.context = null;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.music.pause();
      else if (this.enabled && this.started) this.music.play().catch(() => {});
    });
  }

  get isPlaying() {
    return this.enabled && !this.music.paused;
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
    this.effectBus = context.createGain();
    this.effectBus.gain.value = 1;
    this.effectBus.connect(this.master);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) context.suspend();
      else context.resume();
    });
    return context;
  }

  startMusic() {
    this.started = true;
    if (this.enabled) this.music.play().catch(() => {});
  }

  setMusicEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) this.music.pause();
    else if (this.started) this.music.play().catch(() => {});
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
