import Phaser from 'phaser';

const WIDTH = 960;
const HEIGHT = 540;
const WORLD = 2520;
const ROTONDE_X = 115;
const ROI_RENE_X = 2445;
const FINISH_X = 2425;
const held = new Set();
const keyMap = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  KeyJ: 'attack', Space: 'attack', KeyK: 'jump', Enter: 'start',
};
const waves = [
  { x: 530, foes: [['grunt', 610, 376], ['grunt', 760, 422], ['fast', 880, 345]] },
  { x: 1240, foes: [['grunt', 1330, 365], ['fast', 1430, 427], ['fast', 1550, 360], ['lady', 1660, 415]] },
  { x: 1910, foes: [['grunt', 1990, 367], ['fast', 2110, 425], ['lady', 2240, 348], ['boss', 2360, 405]] },
];
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const rand = (low, high) => low + Math.random() * (high - low);

function color(value) {
  return [parseInt(value.slice(1, 7), 16), value.length === 9 ? parseInt(value.slice(7), 16) / 255 : 1];
}

class BrawlScene extends Phaser.Scene {
  constructor() { super('Brawl'); }

  create() {
    this.graphics = this.add.graphics();
    this.graphics.setDepth(0);
    this.overlayGraphics = this.add.graphics();
    this.overlayGraphics.setDepth(2);
    this.overlaying = false;
    this.textPool = [];
    this.mode = 'title';
    this.player = null;
    this.enemies = [];
    this.particles = [];
    this.popups = [];
    const coats = ['#b65f56', '#587b8f', '#d2a35e', '#687b5f', '#93688b', '#d08162'];
    const skinTones = ['#d7a47d', '#a9795c', '#ecc39a', '#8e654e'];
    const startingX = [90, 245, 410, 595, 785, 965, 1140, 1305, 1470, 1640, 1815, 1980, 2155, 2320, 2490];
    this.pedestrians = startingX.map((x, i) => ({
      x, y: 322 + (i % 3) * 7,
      speed: (i % 4 < 2 ? 1 : -1) * (.4 + (i % 3) * .17),
      coat: coats[i % coats.length], skin: skinTones[i % skinTones.length],
      hair: i % 3 === 0 ? '#3d333b' : '#655244', phase: i * 1.7,
      bag: i % 4 === 0,
    }));
    this.cameraX = 0;
    this.score = 0;
    this.wave = 0;
    this.waveActive = false;
    this.flash = 0;
    this.shake = 0;
    this.tick = 0;
    this.victoryTime = 0;
    this.announcement = '';
    this.announceTime = 0;

    this.input.keyboard.on('keydown', (event) => {
      const key = keyMap[event.code];
      if (!key) return;
      event.preventDefault();
      if (!held.has(key)) {
        if (key === 'attack' || key === 'start') this.punch();
        if (key === 'jump') this.jump();
      }
      held.add(key);
    });
    this.input.keyboard.on('keyup', (event) => {
      const key = keyMap[event.code];
      if (key) held.delete(key);
    });
    window.addEventListener('blur', () => held.clear());
    this.input.on('pointerdown', () => { if (this.mode !== 'playing') this.startGame(); });

    for (const button of document.querySelectorAll('.touch button')) {
      const key = button.dataset.key;
      const release = (event) => {
        event.preventDefault();
        button.classList.remove('pressed');
        held.delete(key);
      };
      button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        button.classList.add('pressed');
        if (!held.has(key)) {
          if (key === 'attack') this.punch();
          if (key === 'jump') this.jump();
        }
        held.add(key);
      });
      button.addEventListener('pointerup', release);
      button.addEventListener('pointercancel', release);
    }
  }

  soundEffect(frequency = 220, duration = .08, type = 'square', volume = .05) {
    try {
      const context = this.audioContext || (this.audioContext = new (window.AudioContext || window.webkitAudioContext)());
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(50, frequency * .55), context.currentTime + duration);
      gain.gain.setValueAtTime(volume, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + duration);
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.start(); oscillator.stop(context.currentTime + duration);
    } catch { /* Audio is optional. */ }
  }

  startGame() {
    this.player = { x: 170, y: 403, z: 0, vz: 0, hp: 100, max: 100, face: 1, attack: 0, cool: 0, combo: 0, comboTime: 0, powerTime: 0, inv: 0, step: 0 };
    this.enemies = []; this.particles = []; this.popups = [];
    this.calissons = [{ x: 1740, y: 403, active: true }];
    this.cameraX = 0; this.score = 0; this.wave = 0; this.waveActive = false;
    this.flash = 0; this.shake = 0; this.tick = 0; this.victoryTime = 0; this.announcement = ''; this.announceTime = 0;
    this.mode = 'playing';
  }

  spawnWave() {
    const data = waves[this.wave];
    if (!data) return;
    this.waveActive = true;
    this.enemies = data.foes.map(([type, x, y], i) => {
      const hp = type === 'boss' ? 12 : type === 'fast' || type === 'lady' ? 3 : 4;
      return { type, x, y, z: 0, hp, max: hp, face: -1, hit: 0, stun: 0, strike: 0, cool: 35 + i * 15, step: rand(0, 6), dead: false };
    });
    this.announcement = this.wave === 2 ? 'FINAL WAVE' : `WAVE ${this.wave + 1}`;
    this.announceTime = 110;
    this.soundEffect(300, .25, 'sawtooth', .045);
  }

  burst(x, y, tint, count = 10) {
    for (let i = 0; i < count; i++) this.particles.push({ x, y, vx: rand(-4, 4), vy: rand(-5, 1), life: rand(16, 33), tint, size: rand(2, 5) });
  }

  popup(x, y, message, tint = '#ffcf54') { this.popups.push({ x, y, message, tint, life: 52 }); }

  punch() {
    if (this.mode !== 'playing') { this.startGame(); return; }
    const player = this.player;
    if (player.cool > 0) return;
    player.combo = player.comboTime > 0 ? (player.combo % 3) + 1 : 1;
    player.comboTime = 40;
    player.attack = 15;
    player.cool = player.combo === 3 ? 24 : 15;
    this.soundEffect(player.combo === 3 ? 155 : 220, .1, 'square', .045);
    let hits = 0;
    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      const dx = enemy.x - player.x;
      if (dx * player.face <= 5 || dx * player.face >= (player.combo === 3 ? 105 : 82) || Math.abs(enemy.y - player.y) >= 42 || player.z >= 34) continue;
      enemy.hp -= (player.combo === 3 ? 2 : 1) + Number(player.powerTime > 0);
      enemy.stun = player.combo === 3 ? 32 : 22;
      enemy.hit = 12;
      enemy.x += player.face * (player.combo === 3 ? 43 : 27);
      this.burst(enemy.x, enemy.y - 48, player.combo === 3 ? '#ffcf54' : '#f4fafc', player.combo === 3 ? 16 : 9);
      this.popup(enemy.x, enemy.y - 100, player.combo === 3 ? 'SMASH!' : 'HIT!');
      this.shake = player.combo === 3 ? 9 : 4;
      this.flash = player.combo === 3 ? 3 : 0;
      this.score += enemy.hp <= 0 ? 100 : 10;
      hits++;
      if (enemy.hp <= 0) { enemy.dead = true; this.burst(enemy.x, enemy.y - 35, '#f77c78', 19); }
    }
    if (hits) this.soundEffect(player.combo === 3 ? 95 : 125, .15, 'sawtooth', .08);
  }

  jump() {
    if (this.mode !== 'playing') { this.startGame(); return; }
    if (this.player.z === 0) { this.player.vz = 12.4; this.soundEffect(370, .12, 'triangle', .04); }
  }

  update(_time, delta) {
    const dt = Math.min(2, delta / 16.667);
    this.tick += dt;
    if (this.mode === 'win') this.victoryTime += dt;
    for (const person of this.pedestrians) {
      person.x += person.speed * dt;
      if (person.x > WORLD + 100) person.x = -100;
      if (person.x < -100) person.x = WORLD + 100;
    }
    if (this.mode === 'playing') this.updateGame(dt);
    this.renderGame();
  }

  updateGame(dt) {
    const p = this.player;
    p.inv = Math.max(0, p.inv - dt); p.cool = Math.max(0, p.cool - dt);
    p.attack = Math.max(0, p.attack - dt); p.comboTime = Math.max(0, p.comboTime - dt);
    p.powerTime = Math.max(0, p.powerTime - dt);
    if (!p.comboTime) p.combo = 0;
    this.announceTime = Math.max(0, this.announceTime - dt);
    this.flash = Math.max(0, this.flash - dt); this.shake = Math.max(0, this.shake - dt);
    let dx = Number(held.has('right')) - Number(held.has('left'));
    let dy = Number(held.has('down')) - Number(held.has('up'));
    if (dx && dy) { dx *= .707; dy *= .707; }
    const speed = p.attack > 0 ? 2.1 : 3.3;
    p.x = clamp(p.x + dx * speed * dt, 42, WORLD - 42);
    p.y = clamp(p.y + dy * speed * .67 * dt, 325, 455);
    if (dx) p.face = Math.sign(dx);
    if (dx || dy) p.step += dt * .22;
    if (p.z > 0 || p.vz > 0) {
      p.z += p.vz * dt; p.vz -= .62 * dt;
      if (p.z < 0) { p.z = 0; p.vz = 0; this.soundEffect(100, .07, 'triangle', .03); }
    }
    for (const calisson of this.calissons) {
      if (!calisson.active || Math.abs(p.x - calisson.x) > 27 || Math.abs(p.y - calisson.y) > 27 || p.z > 35) continue;
      calisson.active = false;
      p.hp = Math.min(p.max, p.hp + 25);
      p.powerTime = 600;
      this.score += 50;
      this.burst(calisson.x, calisson.y - 20, '#fff0bd', 18);
      this.popup(calisson.x, calisson.y - 70, 'CALISSON POWER!', '#fff0bd');
      this.soundEffect(540, .24, 'triangle', .06);
    }
    if (this.wave < waves.length && !this.waveActive && p.x >= waves[this.wave].x) this.spawnWave();
    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      enemy.hit = Math.max(0, enemy.hit - dt);
      enemy.strike = Math.max(0, enemy.strike - dt);
      if (enemy.stun > 0) { enemy.stun -= dt; continue; }
      enemy.cool = Math.max(0, enemy.cool - dt);
      const ex = p.x - enemy.x, ey = p.y - enemy.y;
      const distance = Math.hypot(ex, ey * 1.6);
      if (distance > 55) {
        const speed = enemy.type === 'fast' ? 2.15 : enemy.type === 'boss' ? 1.1 : enemy.type === 'lady' ? 1.3 : 1.55;
        enemy.x += Math.sign(ex) * speed * dt;
        enemy.y += Math.sign(ey) * speed * .55 * dt;
        enemy.step += dt * .17;
      } else if (enemy.cool <= 0 && p.inv <= 0 && p.z < 25) {
        enemy.cool = enemy.type === 'fast' ? 65 : enemy.type === 'boss' ? 95 : enemy.type === 'lady' ? 85 : 75;
        enemy.strike = 14;
        p.hp -= enemy.type === 'boss' ? 19 : enemy.type === 'fast' ? 9 : enemy.type === 'lady' ? 11 : 12;
        p.inv = 75;
        p.x = clamp(p.x + Math.sign(ex) * 16, 42, WORLD - 42);
        this.shake = 8; this.flash = 5;
        this.burst(p.x, p.y - 52, '#ffb16d', 12);
        this.popup(p.x, p.y - 105, 'OUCH!', '#ff7775');
        this.soundEffect(90, .2, 'sawtooth', .08);
        if (p.hp <= 0) { p.hp = 0; this.mode = 'gameover'; this.soundEffect(130, .6, 'sawtooth', .07); }
      }
      enemy.face = Math.sign(ex) || enemy.face;
    }
    this.enemies = this.enemies.filter(enemy => !enemy.dead);
    if (this.waveActive && this.enemies.length === 0) {
      this.waveActive = false; this.wave++;
      if (this.wave === waves.length) { this.announcement = 'REACH ROI RENÉ'; this.announceTime = 110; this.score += 150; }
      else { this.announcement = 'COURS CLEAR'; this.announceTime = 75; this.score += 150; }
    }
    if (this.wave === waves.length && p.x >= FINISH_X && this.mode === 'playing') {
      this.mode = 'win'; this.victoryTime = 0; this.score += 500; this.soundEffect(480, .45, 'triangle', .08);
    }
    const target = clamp(p.x - 330, 0, WORLD - WIDTH);
    this.cameraX += (target - this.cameraX) * Math.min(1, .12 * dt);
    for (const particle of this.particles) {
      particle.x += particle.vx * dt; particle.y += particle.vy * dt;
      particle.vy += .18 * dt; particle.life -= dt;
    }
    this.particles = this.particles.filter(particle => particle.life > 0);
    for (const popup of this.popups) { popup.y -= .7 * dt; popup.life -= dt; }
    this.popups = this.popups.filter(popup => popup.life > 0);
  }

  rect(x, y, width, height, tint) {
    const [value, alpha] = color(tint);
    this.graphics.fillStyle(value, alpha);
    this.graphics.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
  }

  ellipse(x, y, radiusX, radiusY, tint) {
    const [value, alpha] = color(tint);
    this.graphics.fillStyle(value, alpha);
    this.graphics.fillEllipse(Math.round(x), Math.round(y), radiusX * 2, radiusY * 2);
  }

  diamond(x, y, radiusX, radiusY, tint) {
    const [value, alpha] = color(tint);
    this.graphics.fillStyle(value, alpha);
    this.graphics.fillTriangle(x - radiusX, y, x, y - radiusY, x + radiusX, y);
    this.graphics.fillTriangle(x - radiusX, y, x + radiusX, y, x, y + radiusY);
  }

  calisson(item) {
    if (!item.active) return;
    const x = item.x - this.cameraX;
    if (x < -40 || x > WIDTH + 40) return;
    const y = item.y - 18 + Math.sin(this.tick * .09 + item.x) * 4;
    this.ellipse(x, item.y + 3, 25, 6, '#514f4566');
    this.ellipse(x, y, 34, 20, '#fff3ba44');
    this.diamond(x, y + 5, 25, 13, '#ae7345');
    this.diamond(x, y + 2, 24, 12, '#e9b67d');
    this.diamond(x, y - 2, 21, 10, '#fff9e9');
    this.line(x - 9, y - 7, x + 7, y - 7, 2, '#ffffff');
    const sparkle = Math.sin(this.tick * .13 + item.x) * 3;
    this.rect(x - 30, y - 17 + sparkle, 4, 4, '#ffe4a0');
    this.rect(x + 27, y - 21 - sparkle, 3, 3, '#ffffff');
  }

  line(x1, y1, x2, y2, width, tint) {
    const [value, alpha] = color(tint);
    this.graphics.lineStyle(width, value, alpha);
    this.graphics.beginPath(); this.graphics.moveTo(x1, y1); this.graphics.lineTo(x2, y2); this.graphics.strokePath();
  }

  text(x, y, content, size = 20, tint = '#ffffff', align = 'center', font = 'Arial') {
    let item = this.textPool[this.textCount];
    if (!item) { item = this.add.text(0, 0, '', { fontFamily: font }); this.textPool.push(item); }
    this.textCount++;
    item.setText(String(content));
    item.setStyle({ fontFamily: font, fontSize: `${size}px`, color: tint, fontStyle: 'bold' });
    item.setOrigin(align === 'left' ? 0 : align === 'right' ? 1 : .5, .5);
    item.setPosition(x, y); item.setVisible(true); item.setAlpha(1);
    item.setDepth(this.overlaying ? 3 : 1);
  }

  facade(x, width, height, seed) {
    const sx = x - this.cameraX * .48, top = 292 - height;
    if (sx + width < 0 || sx > WIDTH) return;
    const walls = ['#e9c997', '#e6b987', '#f0d7a8', '#d8af82', '#e3c39c'];
    this.rect(sx, top, width, height, walls[seed % walls.length]);
    this.rect(sx - 3, top - 5, width + 6, 10, '#b88863');
    this.rect(sx, top + 7, width, 4, '#f8e2bb');
    this.rect(sx + 5, top - 14, width - 10, 10, '#a8755c');
    this.rect(sx + 9, top - 20, width - 18, 8, '#be8d6e');
    for (let row = 0; row < 2; row++) for (let col = 0; col < Math.floor(width / 35); col++) {
      const wx = sx + 13 + col * 35, wy = top + 24 + row * 47;
      this.rect(wx - 3, wy - 4, 24, 34, '#f6dfb5'); this.rect(wx, wy, 18, 26, '#475f68');
      this.rect(wx + 8, wy, 2, 26, '#bd986f');
      this.rect(wx + 2, wy + 5, 5, 11, '#8fb3aa'); this.rect(wx + 11, wy + 5, 5, 11, '#8fb3aa');
      this.rect(wx - 5, wy + 27, 28, 4, '#b18c6c');
      if (row === 0) {
        this.rect(wx - 4, wy + 31, 27, 3, '#493f44');
        for (let j = 0; j < 4; j++) this.rect(wx + j * 7 - 3, wy + 31, 2, 11, '#493f44');
      }
    }
    this.rect(sx, 263, width, 29, '#9b795f'); this.rect(sx + 2, 266, width - 4, 25, '#4e625f');
    for (let i = 8; i < width - 10; i += 31) {
      this.rect(sx + i, 267, 3, 23, '#d7c09a'); this.rect(sx + i + 4, 269, 23, 17, '#608078');
    }
    if (seed % 2 === 0) {
      this.rect(sx - 5, 257, width + 10, 7, '#a54f49'); this.rect(sx, 264, width, 17, '#c66456');
      for (let i = 0; i < width; i += 24) this.rect(sx + i, 275, 12, 6, '#eed0a6');
      this.text(sx + width / 2, 270, seed % 4 === 0 ? 'CAFÉ MIRABEAU' : 'BRASSERIE', 14, '#ffead0');
    }
  }

  planeTree(x, seed) {
    const sx = x - this.cameraX * .73;
    if (sx < -155 || sx > WIDTH + 155) return;
    this.rect(sx - 14, 142, 28, 167, '#846d58'); this.rect(sx - 9, 140, 11, 166, '#c4ae88');
    for (let i = 0; i < 8; i++) this.rect(sx - 11 + (i * 7) % 12, 157 + i * 20, 5, 13, i % 2 ? '#e4d1aa' : '#6d715d');
    for (const direction of [-1, 1]) {
      this.line(sx, 206, sx + direction * 42, 129, 12, '#786a52');
      this.line(sx + direction * 42, 129, sx + direction * 76, 95, 10, '#786a52');
      this.line(sx + direction * 31, 151, sx + direction * 89, 122, 7, '#786a52');
    }
    const leaves = ['#476c4e', '#587b52', '#708a58', '#82935c', '#395f50'];
    for (let i = 0; i < 23; i++) {
      const lx = sx - 111 + (i * 67 + seed * 23) % 222, ly = 38 + (i * 41 + seed * 13) % 109;
      this.ellipse(lx, ly, 34 + (i % 3) * 7, 23 + (i % 4) * 4, leaves[(i + seed) % leaves.length]);
    }
    for (let i = 0; i < 14; i++) this.ellipse(sx - 105 + (i * 53 + seed * 17) % 211, 40 + (i * 37) % 109, 15, 8, '#9ba76a');
    this.rect(sx - 17, 302, 34, 8, '#a18b6e'); this.rect(sx - 21, 309, 42, 3, '#6e735c');
  }

  fountain(x, kind) {
    const sx = x - this.cameraX * .82;
    if (sx < -90 || sx > WIDTH + 90) return;
    this.ellipse(sx, 303, 67, 13, '#6c7774'); this.ellipse(sx, 299, 61, 11, '#d5bb94');
    this.ellipse(sx, 297, 53, 7, '#6c9a98');
    this.rect(sx - 37, 279, 74, 19, '#bca884'); this.rect(sx - 31, 277, 62, 7, '#ddc69b');
    if (kind === 'moss') {
      this.ellipse(sx, 269, 34, 23, '#4c7961'); this.ellipse(sx - 7, 261, 27, 20, '#729163');
      this.ellipse(sx + 9, 252, 18, 16, '#829865'); this.rect(sx - 3, 233, 6, 23, '#9acdc4');
      this.rect(sx - 17, 270, 5, 17, '#76ae9e'); this.rect(sx + 24, 272, 4, 18, '#76ae9e');
    } else {
      this.rect(sx - 18, 265, 36, 13, '#d4c098'); this.rect(sx - 10, 243, 20, 24, '#c9b48c');
      this.rect(sx - 4, 222, 8, 22, '#ddcba6'); this.ellipse(sx, 219, 9, 7, '#e4d3ad');
      this.rect(sx - 31, 264, 5, 25, '#8fc5ba'); this.rect(sx + 26, 264, 5, 25, '#8fc5ba');
    }
    for (let i = 0; i < 5; i++) this.rect(sx - 42 + i * 19, 299 + i % 2, 8, 2, '#d9ece1');
  }

  rotonde() {
    const x = ROTONDE_X - this.cameraX;
    if (x < -120 || x > WIDTH + 120) return;
    // Broad lower basin, two tiers, water jets and three crowning figures.
    this.ellipse(x, 309, 104, 20, '#7b8c89');
    this.ellipse(x, 303, 98, 16, '#e3d2ac');
    this.ellipse(x, 299, 87, 11, '#75a9aa');
    this.rect(x - 70, 289, 140, 11, '#c6b294');
    this.rect(x - 62, 281, 124, 9, '#e6d3ac');
    for (const side of [-1, 1]) {
      this.ellipse(x + side * 57, 284, 12, 8, '#907e68');
      this.rect(x + side * 54 - 4, 278, 9, 6, '#c1aa89');
      this.line(x + side * 46, 262, x + side * 64, 283, 3, '#b9e4dc');
      this.line(x + side * 34, 247, x + side * 48, 277, 3, '#b9e4dc');
    }
    this.rect(x - 31, 264, 62, 15, '#cfbb99');
    this.ellipse(x, 262, 38, 6, '#e8d8b7');
    this.rect(x - 20, 239, 40, 23, '#bfa986');
    this.rect(x - 27, 235, 54, 7, '#ead9b5');
    this.rect(x - 13, 208, 26, 28, '#c8b494');
    this.rect(x - 20, 201, 40, 8, '#eadbbd');
    for (const offset of [-16, 0, 16]) {
      this.rect(x + offset - 5, 184, 10, 17, '#ede0c3');
      this.ellipse(x + offset, 178, 6, 6, '#f2e7ce');
    }
    this.text(x, 166, 'LA ROTONDE', 15, '#304f5c');
  }

  roiRene() {
    const x = ROI_RENE_X - this.cameraX;
    if (x < -105 || x > WIDTH + 105) return;
    this.ellipse(x, 309, 75, 15, '#758f8d');
    this.ellipse(x, 304, 70, 11, '#ddcba5');
    this.ellipse(x, 300, 58, 7, '#7fb7b3');
    this.rect(x - 43, 281, 86, 20, '#c5b18f');
    this.rect(x - 37, 277, 74, 7, '#ead9b8');
    this.rect(x - 25, 253, 50, 25, '#bba582');
    this.rect(x - 29, 249, 58, 6, '#e5d4b1');
    // The king's robe, crown, sceptre and small bunch of grapes.
    this.rect(x - 16, 210, 32, 39, '#d7c6a4');
    this.rect(x - 20, 237, 40, 13, '#d7c6a4');
    this.rect(x - 10, 191, 20, 19, '#eadbbb');
    this.rect(x - 13, 186, 26, 6, '#cbb98d');
    for (const spike of [-10, 0, 10]) this.rect(x + spike - 2, 181, 4, 7, '#d7c696');
    this.rect(x - 24, 210, 8, 24, '#d4c09c');
    this.rect(x + 16, 210, 8, 21, '#d4c09c');
    this.line(x - 25, 196, x - 25, 251, 3, '#876f52');
    this.ellipse(x + 23, 229, 6, 5, '#8e9b65');
    this.rect(x - 21, 244, 13, 5, '#9d8a6c');
    this.rect(x - 19, 239, 12, 5, '#c5ae89');
    this.text(x, 165, 'ROI RENÉ', 15, '#304f5c');
  }

  terrace(x) {
    const sx = x - this.cameraX * .61;
    if (sx < -160 || sx > WIDTH + 160) return;
    for (let i = 0; i < 3; i++) {
      const tx = sx + i * 46;
      this.ellipse(tx, 298, 17, 4, '#6c6458'); this.rect(tx - 2, 281, 4, 17, '#574944');
      this.ellipse(tx, 280, 18, 5, '#eee0bd');
      this.rect(tx - 22, 286, 3, 14, '#5d4942'); this.rect(tx - 26, 284, 12, 3, '#5d4942');
      this.rect(tx + 20, 286, 3, 14, '#5d4942'); this.rect(tx + 15, 284, 12, 3, '#5d4942');
    }
  }

  backdrop() {
    const sky = ['#83bfd0', '#8fc5ce', '#a8d0ca', '#c4d6c5', '#e3d4b8', '#f4cba3'];
    for (let i = 0; i < sky.length; i++) this.rect(0, i * 52, WIDTH, 52, sky[i]);
    this.ellipse(780 - this.cameraX * .04, 70, 42, 42, '#ffe5ae');
    for (let i = 0; i < 20; i++) this.facade(i * 139 - 50, 137 + (i % 3) * 13, 171 + (i * 31) % 35, i);
    for (let x = 390; x < WORLD + 250; x += 620) this.terrace(x);
    for (let x = 150; x < WORLD + 180; x += 245) this.planeTree(x, Math.floor(x / 245));
    this.fountain(910, 'moss'); this.fountain(1820, 'stone');
    this.rotonde(); this.roiRene();
    this.rect(0, 310, WIDTH, 230, '#b9aa8f'); this.rect(0, 310, WIDTH, 7, '#e4d2ad');
    this.rect(0, 317, WIDTH, 6, '#8d8776'); this.rect(0, 323, WIDTH, 217, '#b5a990');
    for (let row = 0; row < 7; row++) {
      const y = 329 + row * 32;
      this.rect(0, y, WIDTH, 2, row % 2 ? '#9e967f' : '#cabba0');
      for (let x = -100; x < WORLD + 100; x += 94) {
        const sx = x + (row % 2) * 47 - this.cameraX;
        if (sx > -100 && sx < WIDTH + 20) this.rect(sx, y, 2, 32, '#a39982');
      }
    }
    for (let x = 0; x < WORLD; x += 173) {
      const sx = x - this.cameraX;
      if (sx > -100 && sx < WIDTH + 100) {
        this.ellipse(sx + 26, 344 + (x % 3) * 35, 28, 5, '#687d6880');
        this.ellipse(sx - 12, 407 + (x % 5) * 10, 20, 4, '#667b6880');
        this.rect(sx + 56, 359 + (x % 4) * 29, 4, 2, '#e7d3aa');
      }
    }
    for (let x = 610; x < WORLD; x += 690) {
      const sx = x - this.cameraX;
      if (sx > -35 && sx < WIDTH + 35) {
        this.rect(sx, 303, 40, 18, '#b38764'); this.rect(sx + 4, 299, 32, 5, '#d4ad7e');
        this.ellipse(sx + 20, 293, 21, 10, '#547857'); this.ellipse(sx + 9, 288, 11, 7, '#7f985e');
      }
    }
    const plaque = 1580 - this.cameraX * .48;
    if (plaque > -210 && plaque < WIDTH) {
      this.rect(plaque, 229, 178, 34, '#efe5ca'); this.rect(plaque + 3, 232, 172, 28, '#365a68');
      this.text(plaque + 89, 246, 'COURS MIRABEAU', 16, '#f9ebcf');
    }
  }

  pedestrian(person) {
    const x = person.x - this.cameraX * .73, y = person.y;
    if (x < -25 || x > WIDTH + 25) return;
    const stride = Math.sin(this.tick * .15 * Math.abs(person.speed) + person.phase) * 4;
    const bob = Math.abs(stride) * .2;
    const face = Math.sign(person.speed);
    this.ellipse(x, y + 2, 12, 3, '#4e594d66');
    this.rect(x - 7 + stride, y - 15, 5, 14, '#4b4d57');
    this.rect(x + 2 - stride, y - 15, 5, 14, '#4b4d57');
    this.rect(x - 8 + stride, y - 2, 7, 3, '#3a3740');
    this.rect(x + 1 - stride, y - 2, 7, 3, '#3a3740');
    this.rect(x - 9, y - 35 - bob, 18, 21, person.coat);
    this.rect(x - 11, y - 32 - bob, 4, 17, person.coat);
    this.rect(x + 7, y - 32 - bob, 4, 17, person.coat);
    this.rect(x - 10, y - 18 - bob, 4, 5, person.skin);
    this.rect(x + 7, y - 18 - bob, 4, 5, person.skin);
    this.rect(x - 7, y - 49 - bob, 14, 15, person.skin);
    this.rect(x - 8, y - 50 - bob, 16, 5, person.hair);
    this.rect(x + face * 4, y - 42 - bob, 2, 2, '#3a3434');
    if (person.bag) {
      this.rect(x - face * 15, y - 25 - bob, 8, 10, '#7b564a');
      this.rect(x - face * 13, y - 32 - bob, 3, 8, '#5e463e');
    }
  }

  fighter(actor, hero = false) {
    const x = actor.x - this.cameraX, y = actor.y, z = actor.z || 0;
    const boss = actor.type === 'boss', fast = actor.type === 'fast', lady = actor.type === 'lady';
    const face = actor.face || 1, step = Math.sin(actor.step || 0) * 3;
    this.ellipse(x, y + 3, boss ? 38 : 29, 8, '#10172499');
    if (hero && actor.inv > 0 && Math.floor(this.tick / 4) % 2 === 0) return;
    if (hero && actor.powerTime > 0) this.ellipse(x, y - (actor.z || 0) - 53, 38, 63, '#ffe79a33');
    const part = (left, top, width, height, tint) => this.rect(x + (face === 1 ? left : -left - width), y - z + top, width, height, tint);
    if (lady) {
      const jacket = actor.hit > 0 ? '#fff6d8' : '#9a6e8d';
      const skirt = actor.hit > 0 ? '#e1b45e' : '#543c5b';
      const skinTone = '#d4a681';
      const striking = actor.strike > 0;
      part(-14 + step, -25, 10, 23, '#453a4d');
      part(5 - step, -25, 10, 23, '#453a4d');
      part(-17 + step, -5, 15, 5, '#251f30');
      part(3 - step, -5, 15, 5, '#251f30');
      part(-23, -52, 46, 31, skirt);
      part(-26, -27, 52, 7, '#755473');
      part(-21, -84, 42, 38, jacket);
      part(-15, -79, 30, 30, '#b48ba6');
      part(-29, -79, 10, 33, jacket);
      part(-29, -49, 10, 10, skinTone);
      part(19, -79, striking ? 34 : 10, 13, jacket);
      part(striking ? 45 : 21, -66, 10, 19, skinTone);
      part(-16, -113, 32, 34, '#b8b4b1');
      part(-12, -108, 24, 28, skinTone);
      part(-18, -113, 36, 10, '#c7c1bd');
      part(-18, -103, 7, 28, '#b8b4b1');
      part(11, -103, 7, 28, '#b8b4b1');
      part(-21, -117, 42, 5, '#593e58');
      part(-14, -123, 28, 8, '#744c67');
      part(7, -128, 4, 9, '#e8c98c');
      part(-9, -97, 8, 3, '#4d3e48');
      part(3, -97, 8, 3, '#4d3e48');
      part(-1, -96, 3, 2, '#4d3e48');
      for (let i = 0; i < 5; i++) part(-9 + i * 4, -81 + (i % 2), 3, 3, '#f2e7d0');
      const bagX = striking ? 43 : 24;
      part(bagX + 3, -54, 15, 5, '#8e6176');
      part(bagX, -49, 21, 20, '#693e59');
      part(bagX + 4, -43, 13, 3, '#b68c9e');
      if (actor.hp > 0 && actor.hp < actor.max) {
        this.rect(x - 22, y - z - 140, 44, 5, '#162033');
        this.rect(x - 22, y - z - 140, 44 * actor.hp / actor.max, 5, '#e5a2c6');
      }
      return;
    }
    const skin = hero ? '#dfb28d' : boss ? '#b8856b' : fast ? '#d59b83' : '#c49880';
    let coat = hero ? '#5ad4df' : boss ? '#a5568b' : fast ? '#eea34d' : '#bb626e';
    let dark = hero ? '#207b93' : boss ? '#663c6b' : fast ? '#aa6436' : '#783d51';
    if (actor.hit > 0) { coat = '#fff6d8'; dark = '#e1b45e'; }
    part(-18 + step, -33, 14, 30, hero ? '#263c65' : '#29384e');
    part(5 - step, -33, 14, 30, hero ? '#25395e' : '#2c364d');
    part(-21 + step, -6, 20, 7, '#121a2b'); part(4 - step, -6, 20, 7, '#121a2b');
    part(-22, -81, boss ? 48 : 44, 49, dark); part(-17, -78, boss ? 38 : 34, 42, coat);
    part(-18, -39, 36, 6, '#242a3e'); part(0, -39, 8, 5, hero ? '#ffdb6c' : '#b9b9ad');
    part(-29, -77, 11, 34, coat); part(-29, -47, 12, 12, skin);
    const punching = hero && actor.attack > 0;
    part(18, -76, punching ? 48 : 11, 13, coat);
    part(punching ? 59 : 18, -64, 12, punching ? 14 : 22, skin);
    part(-16, -110, 32, 31, skin); part(-18, -112, 36, 10, hero ? '#20283d' : '#272131');
    part(-16, -103, 8, 8, hero ? '#ffcf54' : '#302634');
    part(1, -96, 5, 4, '#273043'); part(14, -94, 6, 6, skin);
    if (hero) {
      part(-20, -111, 41, 5, '#ffcf54'); part(-24, -106, 12, 5, '#ffcf54');
      part(-29, -102, 11, 4, '#ffcf54');
    }
    if (boss) {
      part(-25, -85, 8, 45, '#8e4a77'); part(19, -86, 9, 45, '#8e4a77');
      part(-5, -112, 19, 5, '#e09aab');
    }
    if (punching) {
      part(46, -74, 32, 3, '#fff0af'); part(68, -85, 3, 22, '#fff0af');
      part(75, -77, 9, 8, '#ffcf54');
    }
    if (hero && actor.powerTime > 0) {
      part(-25, -81, 5, 30, '#ffdf83');
      part(19, -81, 5, 30, '#ffdf83');
    }
    if (!hero && actor.hp > 0 && actor.hp < actor.max) {
      this.rect(x - 22, y - z - 130, 44, 5, '#162033');
      this.rect(x - 22, y - z - 130, 44 * actor.hp / actor.max, 5, boss ? '#f2a0c9' : '#ffbb6c');
    }
  }

  hud() {
    const p = this.player;
    this.rect(0, 0, WIDTH, 66, '#101829dd'); this.rect(0, 64, WIDTH, 2, '#687b98');
    this.text(24, 19, 'PLAYER 1', 18, '#ffcf54', 'left');
    this.rect(24, 33, 206, 17, '#263247');
    this.rect(27, 36, 200 * p.hp / p.max, 11, p.hp < 30 ? '#ee6668' : '#61d6d6');
    this.text(239, 42, `${Math.ceil(p.hp)} / 100`, 12, '#c9d5e0', 'left');
    this.text(WIDTH - 24, 17, 'SCORE', 17, '#ffcf54', 'right');
    this.text(WIDTH - 24, 43, String(this.score).padStart(6, '0'), 25, '#f6f2e7', 'right');
    if (p.powerTime > 0) {
      this.rect(18, 68, 208, 30, '#203148dd');
      this.text(28, 82, `CALISSON POWER  ${Math.ceil(p.powerTime / 60)}s`, 15, '#fff0bd', 'left');
      this.rect(18, 97, 208 * p.powerTime / 600, 3, '#ffcf54');
    }
    if (this.wave <= waves.length) {
      this.text(WIDTH / 2, 22, this.wave === waves.length ? 'REACH ROI RENÉ' : `WAVE ${this.wave + 1} / 3`, 15, '#e4e6df');
      this.rect(WIDTH / 2 - 78, 39, 156, 5, '#2c3b50');
      const previous = this.wave ? waves[this.wave - 1].x : 0;
      const destination = this.wave === waves.length ? FINISH_X : waves[this.wave].x;
      this.rect(WIDTH / 2 - 78, 39, 156 * clamp((p.x - previous) / (destination - previous), 0, 1), 5, '#ffcf54');
    }
    if (this.announceTime > 0) {
      const alpha = clamp(Math.min(1, this.announceTime / 15, (110 - this.announceTime) / 14), 0, 1);
      this.rect(295, 94, 370, 61, '#132035dd');
      this.rect(295, 94, 370, 3, '#ffcf54');
      this.text(WIDTH / 2, 126, this.announcement, 38, '#ffcf54');
      this.textPool[this.textCount - 1].setAlpha(alpha);
    }
    if (this.enemies.length > 0) this.text(WIDTH / 2, 83, `ENEMIES LEFT  ${this.enemies.length}`, 17, '#f5c27d');
  }

  sophieClapping() {
    const x = 728 + Math.max(0, 30 - this.victoryTime) * 8;
    const y = 390;
    const skin = '#dfb08e';
    const suit = '#324b69';
    const clap = (1 - Math.cos(this.victoryTime * .42)) / 2;
    const handGap = 25 - clap * 20;
    this.ellipse(x, y + 3, 30, 7, '#0b1528aa');
    this.rect(x - 16, y - 28, 12, 27, '#27354e');
    this.rect(x + 4, y - 28, 12, 27, '#27354e');
    this.rect(x - 18, y - 4, 16, 5, '#141e31');
    this.rect(x + 3, y - 4, 16, 5, '#141e31');
    this.rect(x - 24, y - 77, 48, 51, suit);
    this.rect(x - 17, y - 74, 34, 47, '#435d7c');
    this.line(x - 10, y - 70, x + 12, y - 29, 6, '#2b569a');
    this.line(x - 7, y - 70, x + 15, y - 29, 5, '#f2eee3');
    this.line(x - 4, y - 70, x + 18, y - 29, 4, '#d75d5b');
    this.rect(x - 20, y - 111, 40, 35, '#4d3940');
    this.rect(x - 14, y - 106, 28, 29, skin);
    this.rect(x - 18, y - 111, 36, 10, '#4d3940');
    this.rect(x - 20, y - 100, 7, 26, '#4d3940');
    this.rect(x + 13, y - 100, 7, 26, '#4d3940');
    this.rect(x - 7, y - 91, 3, 3, '#4a3940');
    this.rect(x + 5, y - 91, 3, 3, '#4a3940');
    this.rect(x - 3, y - 82, 7, 2, '#a35f63');
    for (const side of [-1, 1]) {
      this.line(x + side * 22, y - 67, x + side * 27, y - 52, 10, suit);
      this.line(x + side * 27, y - 52, x + side * handGap, y - 59, 9, suit);
      this.ellipse(x + side * handGap, y - 59, 6, 6, skin);
    }
    if (clap > .86) {
      this.line(x, y - 74, x, y - 84, 3, '#ffcf54');
      this.line(x - 8, y - 71, x - 13, y - 77, 3, '#ffcf54');
      this.line(x + 8, y - 71, x + 13, y - 77, 3, '#ffcf54');
    }
    this.text(x, 268, 'BRAVO !', 18, '#ffcf54');
    this.rect(x - 92, 394, 184, 37, '#203148');
    this.text(x, 404, 'SOPHIE JOISSAINS', 14, '#f6f1e8');
    this.text(x, 422, 'MAIRE D’AIX', 11, '#b9c9d8');
  }

  overlay(title, subtitle, button, dead = false) {
    const worldGraphics = this.graphics;
    this.graphics = this.overlayGraphics;
    this.overlaying = true;
    this.rect(0, 0, WIDTH, HEIGHT, '#080d19c9');
    this.rect(125, 94, 710, 343, '#152137');
    this.rect(125, 94, 710, 3, '#5e7691'); this.rect(125, 434, 710, 3, '#5e7691');
    this.rect(125, 94, 3, 343, '#5e7691'); this.rect(832, 94, 3, 343, '#5e7691');
    this.rect(128, 97, 704, 7, dead ? '#ef7974' : '#ffcf54');
    this.text(480, 165, title, 62, dead ? '#ef7974' : '#ffcf54');
    this.text(480, 222, subtitle, 17, '#f5f2e8');
    if (this.mode === 'title') {
      this.text(480, 278, 'MOVE  WASD / ARROWS     •     PUNCH  J / SPACE     •     JUMP  K', 15, '#a5b7ca');
      this.text(480, 309, 'Land three punches quickly for a heavy finishing hit.', 15, '#a5b7ca');
    } else this.text(480, 283, `FINAL SCORE  ${String(this.score).padStart(6, '0')}`, 19, '#b8c5d5');
    if (this.mode === 'win') this.sophieClapping();
    this.rect(327, 345, 306, 55, dead ? '#d66568' : '#ffcf54');
    this.text(480, 372, button, 26, '#172033');
    this.text(480, 415, 'Press ENTER / J or tap to play', 12, '#8fa1ba');
    this.overlaying = false;
    this.graphics = worldGraphics;
  }

  renderGame() {
    this.graphics.clear();
    this.overlayGraphics.clear();
    this.textCount = 0;
    const jitterX = this.shake > 0 ? rand(-this.shake, this.shake) : 0;
    const jitterY = this.shake > 0 ? rand(-this.shake / 2, this.shake / 2) : 0;
    this.graphics.setPosition(jitterX, jitterY);
    this.backdrop();
    for (const person of this.pedestrians) this.pedestrian(person);
    if (this.mode !== 'title') for (const item of this.calissons) this.calisson(item);
    if (this.wave === waves.length && this.mode === 'playing') {
      const markerX = ROI_RENE_X - this.cameraX;
      if (markerX > 0 && markerX < WIDTH) this.text(markerX, 139 + Math.sin(this.tick * .12) * 5, '▼', 25, '#ffcf54');
    }
    if (this.mode === 'title') {
      this.fighter({ x: 430 + this.cameraX, y: 447, z: 0, face: 1, step: this.tick * .12, attack: 0, inv: 0 }, true);
      this.fighter({ x: 580 + this.cameraX, y: 445, z: 0, face: -1, type: 'grunt', step: this.tick * .1, hp: 4, max: 4 });
      this.overlay('AIX 4000', 'From La Rotonde to Roi René. Take back the Cours.', 'START FIGHTING');
    } else {
      for (const actor of [...this.enemies, this.player].sort((a, b) => a.y - b.y)) this.fighter(actor, actor === this.player);
      for (const particle of this.particles) this.rect(particle.x - this.cameraX, particle.y, particle.size, particle.size, particle.tint);
      if (this.mode === 'playing') for (const popup of this.popups) this.text(popup.x - this.cameraX, popup.y, popup.message, 22, popup.tint);
      this.hud();
      if (this.flash > 0) this.rect(0, 0, WIDTH, HEIGHT, '#ffffff22');
      if (this.mode === 'gameover') this.overlay('GAME OVER', 'The Cours got the better of you.', 'TRY AGAIN', true);
      if (this.mode === 'win') this.overlay('AIX IS YOURS', 'You made it from La Rotonde to Roi René!', 'PLAY AGAIN');
    }
    for (let i = this.textCount; i < this.textPool.length; i++) this.textPool[i].setVisible(false);
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#171d31',
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: BrawlScene,
});
