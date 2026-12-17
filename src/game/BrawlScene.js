import Phaser from 'phaser';
import { WIDTH, HEIGHT, WORLD, FINISH_X, BEER_SLOW_FRAMES, ENEMY_HIT_STUN, ENEMY_FINISHER_STUN, REVOLVER_ROUNDS, REVOLVER_DAMAGE, BIRD_DROP_DAMAGE, DIABLINE_DAMAGE, walkableFountains, waves, difficulties, characters, difficultyById, enemyTargetX, isEnraged, enemyPace, clamp, rand, createPlayer, createCalissons, createBeers, createWaveEnemies, collectCalisson, collectBeer, discoverRevolver, spendRevolverRound, playerMoveSpeed, moveAroundFountains, birdDropHitsPlayer, diablineHitsPlayer, shotHitsDiabline, punchHitsDiabline, punchDamage, reachedFinish } from './model.js';
import { GameInput } from './Input.js';
import { GameAudio } from './audio/GameAudio.js';
import { BackdropArt } from './render/BackdropArt.js';
import { ActorArt } from './render/ActorArt.js';

function color(value) {
  return [parseInt(value.slice(1, 7), 16), value.length === 9 ? parseInt(value.slice(7), 16) / 255 : 1];
}

const VICTORY_READY_FRAMES = 160;

export default class BrawlScene extends Phaser.Scene {
  constructor() { super('Brawl'); }

  create() {
    this.backgroundGraphics = this.add.graphics();
    this.backgroundGraphics.setDepth(0);
    this.treeGraphics = this.add.graphics();
    this.treeGraphics.setDepth(2);
    this.worldGraphics = this.add.graphics();
    this.worldGraphics.setDepth(3);
    this.graphics = this.worldGraphics;
    this.overlayGraphics = this.add.graphics();
    this.overlayGraphics.setDepth(5);
    this.overlaying = false;
    this.textDepth = 4;
    this.textPool = [];
    this.backdropArt = new BackdropArt(this);
    this.actorArt = new ActorArt(this);
    this.audio = new GameAudio();
    this.mode = 'title';
    this.difficultyId = 'normal';
    this.characterId = characters[0].id;
    this.player = null;
    this.enemies = [];
    this.shots = [];
    this.particles = [];
    this.popups = [];
    const coats = ['#b65f56', '#587b8f', '#d2a35e', '#687b5f', '#93688b', '#d08162'];
    const skinTones = ['#d7a47d', '#a9795c', '#ecc39a', '#8e654e'];
    const startingX = [90, 245, 410, 595, 785, 965, 1140, 1305, 1470, 1640, 1815, 1980, 2155, 2320, 2490, 2670, 2840, 3000];
    this.pedestrians = startingX.map((x, i) => ({
      x, y: 322 + (i % 3) * 7,
      speed: (i % 4 < 2 ? 1 : -1) * (.4 + (i % 3) * .17),
      coat: coats[i % coats.length], skin: skinTones[i % skinTones.length],
      hair: i % 3 === 0 ? '#3d333b' : '#655244', phase: i * 1.7,
      bag: i % 4 === 0,
    }));
    this.diablines = [{ x: 700, y: 355, speed: -1.3, kind: 'diabline' }, { x: 2200, y: 362, speed: 1.1, kind: 'diabline' }];
    this.birds = [{ x: 510, y: 145, speed: -1.8, phase: 0, cool: 70 }, { x: 1050, y: 175, speed: -2.2, phase: 2, cool: 130 }];
    this.droppings = [];
    this.splats = [];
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

    this.controls = new GameInput(this);
    this.controls.bind();
    this.updateMusicButton();
    this.updateFullscreenButton();
  }

  soundEffect(frequency = 220, duration = .08, type = 'square', volume = .05) {
    this.audio.playEffect(frequency, duration, type, volume);
  }

  toggleMusic() {
    this.audio.setMusicEnabled(!this.audio.enabled);
    this.updateMusicButton();
  }

  updateMusicButton() {
    const button = document.getElementById('music-toggle');
    button.textContent = this.audio.enabled ? '♫ MUSIQUE ACTIVE' : '♫ MUSIQUE COUPÉE';
    button.setAttribute('aria-label', this.audio.enabled ? 'Couper la musique' : 'Activer la musique');
    button.setAttribute('aria-pressed', String(this.audio.enabled));
  }

  async toggleFullscreen() {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.querySelector('.frame').requestFullscreen();
  }

  updateFullscreenButton() {
    const button = document.getElementById('fullscreen-toggle');
    const active = Boolean(document.fullscreenElement);
    button.textContent = active ? '⛶ QUITTER PLEIN ÉCRAN' : '⛶ PLEIN ÉCRAN';
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', active ? 'Quitter le plein écran' : 'Passer en plein écran');
  }

  startGame() {
    if (this.mode === 'win') return;
    this.player = createPlayer(this.difficultyId, this.characterId);
    this.enemies = []; this.shots = []; this.particles = []; this.popups = [];
    this.calissons = createCalissons();
    this.beers = createBeers();
    for (const bus of this.diablines) { bus.overlappingPlayer = false; bus.disabledUntil = 0; }
    this.droppings = []; this.splats = [];
    this.birds[0].x = 510; this.birds[0].cool = 70;
    this.birds[1].x = 1050; this.birds[1].cool = 130;
    this.cameraX = 0; this.score = 0; this.wave = 0; this.waveActive = false;
    this.flash = 0; this.shake = 0; this.tick = 0; this.victoryTime = 0; this.announcement = ''; this.announceTime = 0;
    this.mode = 'playing';
    this.audio.startMusic();
  }

  selectDifficulty(index) {
    if (this.mode === 'playing' || this.mode === 'win' || index < 0 || index >= difficulties.length) return;
    this.difficultyId = difficulties[index].id;
  }

  selectDifficultyAt(x, y) {
    if (this.mode === 'playing' || this.mode === 'win' || y < 330 || y > 368) return false;
    const index = Math.floor((x - 179) / 152);
    if (index < 0 || index >= difficulties.length || x > 179 + index * 152 + 136) return false;
    this.selectDifficulty(index);
    return true;
  }

  selectCharacter(index) {
    if (this.mode === 'playing' || this.mode === 'win' || index < 0 || index >= characters.length) return;
    this.characterId = characters[index].id;
  }

  cycleCharacter(direction) {
    const index = characters.findIndex(character => character.id === this.characterId);
    this.selectCharacter((index + direction + characters.length) % characters.length);
  }

  selectCharacterAt(x, y) {
    if (this.mode === 'playing' || this.mode === 'win' || y < 238 || y > 294) return false;
    const index = Math.floor((x - 143) / 138);
    if (index < 0 || index >= characters.length || x > 143 + index * 138 + 124) return false;
    this.selectCharacter(index);
    return true;
  }

  spawnWave() {
    const data = waves[this.wave];
    if (!data) return;
    this.waveActive = true;
    this.enemies = createWaveEnemies(this.wave, this.cameraX, this.difficultyId);
    this.announcement = this.wave === waves.length - 1 ? 'VAGUE FINALE' : `VAGUE ${this.wave + 1}`;
    this.announceTime = 110;
    this.soundEffect(300, .25, 'sawtooth', .045);
  }

  burst(x, y, tint, count = 10) {
    for (let i = 0; i < count; i++) this.particles.push({ x, y, vx: rand(-4, 4), vy: rand(-5, 1), life: rand(16, 33), tint, size: rand(2, 5) });
  }

  popup(x, y, message, tint = '#ffcf54', life = 52, badge = false) { this.popups.push({ x, y, message, tint, life, badge }); }

  hitEnemy(enemy, damage, knockback, stun, tint, message, burstCount) {
    const alreadyEnraged = isEnraged(enemy);
    enemy.hp -= damage;
    if (!alreadyEnraged && isEnraged(enemy)) {
      enemy.cool = Math.min(enemy.cool, 20);
      this.popup(enemy.x, enemy.y - 126, 'ENRAGÉ !', '#ff746e');
    }
    enemy.stun = stun;
    enemy.hit = 12;
    enemy.x += knockback;
    this.burst(enemy.x, enemy.y - 48, tint, burstCount);
    this.popup(enemy.x, enemy.y - 100, message, tint);
    this.score += enemy.hp <= 0 ? 100 : 10;
    if (enemy.hp <= 0) { enemy.dead = true; this.burst(enemy.x, enemy.y - 35, '#f77c78', 19); }
  }

  disableDiabline(bus) {
    bus.disabledUntil = this.tick + 300;
    bus.overlappingPlayer = false;
    this.score += 75;
    this.burst(bus.x, bus.y - 27, '#ffb759', 22);
    this.popup(bus.x, bus.y - 75, 'DIABLINE HS !', '#ffe49c');
    this.shake = 8;
    this.soundEffect(90, .22, 'sawtooth', .07);
  }

  fireRevolver() {
    const player = this.player;
    player.combo = 0;
    player.comboTime = 0;
    player.attack = 12;
    player.cool = player.revolverAmmo > 0 ? 30 : 15;
    player.gunFlash = 12;
    this.shots.push({ x: player.x + player.face * 92, lastX: player.x, y: player.y - player.z - 65, laneY: player.y, vx: player.face * 14, life: 42 });
    this.shake = 6;
    this.flash = 2;
    this.audio.playGunshot();
  }

  punch() {
    if (this.mode === 'win') {
      if (this.victoryTime >= VICTORY_READY_FRAMES) this.mode = 'victory';
      return;
    }
    if (this.mode !== 'playing') { this.startGame(); return; }
    const player = this.player;
    if (player.cool > 0) return;
    if (spendRevolverRound(player)) { this.fireRevolver(); return; }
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
      this.hitEnemy(enemy, punchDamage(player.combo, player.powerTime > 0), player.face * (player.combo === 3 ? 43 : 27), player.combo === 3 ? ENEMY_FINISHER_STUN : ENEMY_HIT_STUN, player.combo === 3 ? '#ffcf54' : '#f4fafc', player.combo === 3 ? 'FRACAS !' : 'TOUCHÉ !', player.combo === 3 ? 16 : 9);
      this.shake = player.combo === 3 ? 9 : 4;
      this.flash = player.combo === 3 ? 3 : 0;
      hits++;
    }
    for (const bus of this.diablines) {
      if (bus.disabledUntil > this.tick || !punchHitsDiabline(player, bus, player.combo === 3 ? 105 : 82)) continue;
      this.disableDiabline(bus);
      hits++;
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
    for (const bus of this.diablines) {
      if (bus.disabledUntil > this.tick) continue;
      bus.x += bus.speed * dt;
      if (bus.x < -100) bus.x = WORLD + 100;
      if (bus.x > WORLD + 100) bus.x = -100;
    }
    for (const bird of this.birds) {
      bird.x += bird.speed * dt;
      if (bird.x < this.cameraX - 80) bird.x = this.cameraX + WIDTH + 80;
    }
    if (this.mode === 'playing') this.updateGame(dt);
    this.renderGame();
  }

  updateGame(dt) {
    const p = this.player;
    p.inv = Math.max(0, p.inv - dt); p.cool = Math.max(0, p.cool - dt);
    p.attack = Math.max(0, p.attack - dt); p.comboTime = Math.max(0, p.comboTime - dt);
    p.gunFlash = Math.max(0, p.gunFlash - dt);
    p.powerTime = Math.max(0, p.powerTime - dt);
    p.slowTime = Math.max(0, p.slowTime - dt);
    if (!p.comboTime) p.combo = 0;
    this.announceTime = Math.max(0, this.announceTime - dt);
    this.flash = Math.max(0, this.flash - dt); this.shake = Math.max(0, this.shake - dt);
    let { x: dx, y: dy } = this.controls.direction();
    if (dx && dy) { dx *= .707; dy *= .707; }
    const speed = playerMoveSpeed(p);
    const oldPlayerX = p.x, oldPlayerY = p.y;
    moveAroundFountains(p, dx * speed * dt, dy * speed * .67 * dt);
    p.walking = p.x !== oldPlayerX || p.y !== oldPlayerY;
    if (dx) p.face = Math.sign(dx);
    if (dx || dy) p.step += dt * .22;
    if (p.z > 0 || p.vz > 0) {
      p.z += p.vz * dt; p.vz -= .62 * dt;
      if (p.z < 0) { p.z = 0; p.vz = 0; this.soundEffect(100, .07, 'triangle', .03); }
    }
    for (const bus of this.diablines) {
      if (bus.disabledUntil > this.tick) continue;
      const overlapping = Math.abs(bus.x - p.x) < 76 && Math.abs(bus.y - p.y) < 27;
      if (!overlapping) { bus.overlappingPlayer = false; continue; }
      if (bus.overlappingPlayer) continue;
      bus.overlappingPlayer = true;
      if (!diablineHitsPlayer(bus, p)) continue;
      p.hp = Math.max(0, p.hp - DIABLINE_DAMAGE);
      p.inv = difficultyById(this.difficultyId).playerInvulnerability;
      moveAroundFountains(p, Math.sign(bus.speed) * 22, 0);
      this.shake = 8; this.flash = 5;
      this.popup(p.x, p.y - 112, 'DIABLINE !', '#f6c961');
      this.soundEffect(105, .2, 'sawtooth', .08);
      if (p.hp === 0) this.mode = 'gameover';
    }
    for (const bird of this.birds) {
      bird.cool -= dt;
      if (bird.cool <= 0 && Math.abs(bird.x - p.x) < 20) {
        this.droppings.push({ x: bird.x, y: bird.y + 8, vy: 2, targetY: p.y });
        bird.cool = 180;
      }
    }
    for (const drop of this.droppings) {
      drop.vy += .24 * dt;
      drop.y += drop.vy * dt;
      if (drop.y < drop.targetY) continue;
      drop.landed = true;
      this.splats.push({ x: drop.x, y: drop.targetY, life: 52 });
      if (birdDropHitsPlayer(drop, p)) {
        p.hp = Math.max(0, p.hp - BIRD_DROP_DAMAGE);
        p.inv = difficultyById(this.difficultyId).playerInvulnerability;
        this.shake = 5; this.flash = 3;
        this.popup(p.x, p.y - 112, 'AÏE !', '#e9ead8');
        this.soundEffect(135, .12, 'sawtooth', .06);
        if (p.hp === 0) this.mode = 'gameover';
      }
    }
    this.droppings = this.droppings.filter(drop => !drop.landed);
    for (const splat of this.splats) splat.life -= dt;
    this.splats = this.splats.filter(splat => splat.life > 0);
    if (discoverRevolver(p)) {
      this.burst(p.x, p.y - 48, '#ffe49c', 18);
      this.popup(p.x, p.y - 122, 'S&W 500 • 5 BALLES', '#ffe49c', 80, true);
      this.soundEffect(620, .12, 'triangle', .035);
    }
    for (const calisson of this.calissons) {
      if (!calisson.active || Math.abs(p.x - calisson.x) > 27 || Math.abs(p.y - calisson.y) > 27 || p.z > 35) continue;
      collectCalisson(p, calisson);
      this.score += 50;
      this.burst(calisson.x, calisson.y - 20, '#fff0bd', 18);
      this.popup(calisson.x, calisson.y - 70, 'POUVOIR DU CALISSON !', '#fff0bd');
      this.soundEffect(540, .24, 'triangle', .06);
    }
    for (const beer of this.beers) {
      if (!beer.active || Math.abs(p.x - beer.x) > 27 || Math.abs(p.y - beer.y) > 27 || p.z > 35) continue;
      collectBeer(p, beer);
      this.score += 25;
      this.burst(beer.x, beer.y - 20, '#f4c368', 12);
      this.popup(beer.x, beer.y - 70, 'BIÈRE : RALENTI !', '#f4c368');
      this.soundEffect(260, .2, 'triangle', .05);
    }
    if (this.wave < waves.length && !this.waveActive && p.x >= waves[this.wave].x) this.spawnWave();
    for (const shot of this.shots) {
      shot.x += shot.vx * dt;
      shot.life -= dt;
      const left = Math.min(shot.lastX, shot.x) - 22;
      const right = Math.max(shot.lastX, shot.x) + 22;
      shot.lastX = shot.x;
      for (const enemy of this.enemies) {
        if (enemy.dead || enemy.x < left || enemy.x > right || Math.abs(shot.laneY - enemy.y) >= 42) continue;
        this.hitEnemy(enemy, REVOLVER_DAMAGE, Math.sign(shot.vx) * 38, ENEMY_HIT_STUN, '#ffe49c', 'PAN !', 18);
        shot.life = 0;
        this.shake = 7;
        break;
      }
      if (shot.life > 0) for (const bus of this.diablines) {
        if (bus.disabledUntil > this.tick || !shotHitsDiabline(shot, bus, left, right)) continue;
        this.disableDiabline(bus);
        shot.life = 0;
        break;
      }
    }
    this.shots = this.shots.filter(shot => shot.life > 0 && shot.x > -50 && shot.x < WORLD + 50);
    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      enemy.hit = Math.max(0, enemy.hit - dt);
      enemy.strike = Math.max(0, enemy.strike - dt);
      if (enemy.stun > 0) { enemy.stun -= dt; continue; }
      enemy.cool = Math.max(0, enemy.cool - dt);
      const ex = p.x - enemy.x, ey = p.y - enemy.y;
      const distance = Math.hypot(ex, ey * 1.6);
      const targetX = enemyTargetX(enemy, p.x);
      const pace = enemyPace(enemy);
      if (distance > 55 || (enemy.flank && enemy.x > targetX + 8)) {
        const oldX = enemy.x, oldY = enemy.y;
        moveAroundFountains(enemy, Math.sign(targetX - enemy.x) * pace.speed * dt, Math.sign(ey) * pace.speed * .55 * dt);
        if (enemy.x === oldX) {
          const fountain = walkableFountains.find(item => Math.abs(enemy.x - item.x) < (item.rx ?? 70) + 10 && Math.abs(enemy.y - item.y) < 45);
          if (fountain) moveAroundFountains(enemy, 0, Math.sign(enemy.y - fountain.y || 1) * pace.speed * dt);
        }
        enemy.walking = enemy.x !== oldX || enemy.y !== oldY;
        enemy.step += dt * .17;
      } else if (enemy.cool <= 0 && p.inv <= 0 && p.z < 25) {
        enemy.walking = false;
        enemy.cool = pace.cooldown;
        enemy.strike = 14;
        p.hp -= enemy.damage;
        p.inv = difficultyById(this.difficultyId).playerInvulnerability;
        moveAroundFountains(p, Math.sign(ex) * 16, 0);
        this.shake = 8; this.flash = 5;
        this.burst(p.x, p.y - 52, '#ffb16d', 12);
        this.popup(p.x, p.y - 105, 'AÏE !', '#ff7775');
        this.soundEffect(90, .2, 'sawtooth', .08);
        if (p.hp <= 0) { p.hp = 0; this.mode = 'gameover'; this.soundEffect(130, .6, 'sawtooth', .07); }
      } else enemy.walking = false;
      enemy.face = Math.sign(ex) || enemy.face;
    }
    this.enemies = this.enemies.filter(enemy => !enemy.dead);
    if (this.waveActive && this.enemies.length === 0) {
      this.waveActive = false; this.wave++;
      if (this.wave === waves.length) { this.announcement = 'REJOIGNEZ LA MAIRIE'; this.announceTime = 110; this.score += 150; }
      else { this.announcement = 'COURS DÉGAGÉ'; this.announceTime = 75; this.score += 150; }
    }
    if (reachedFinish(this.wave, p.x) && this.mode === 'playing') {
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
    item.setDepth(this.overlaying ? 6 : this.textDepth);
  }

  hud() {
    const p = this.player;
    this.rect(0, 0, WIDTH, 66, '#101829dd'); this.rect(0, 64, WIDTH, 2, '#687b98');
    this.text(24, 19, characters.find(character => character.id === p.characterId)?.label ?? 'JOUEUR 1', 18, '#ffcf54', 'left');
    this.rect(24, 33, 206, 17, '#263247');
    this.rect(27, 36, 200 * p.hp / p.max, 11, p.hp < 30 ? '#ee6668' : '#61d6d6');
    this.text(239, 42, `${Math.ceil(p.hp)} / ${p.max}`, 12, '#c9d5e0', 'left');
    this.text(WIDTH - 24, 17, 'SCORE', 17, '#ffcf54', 'right');
    this.text(WIDTH - 24, 43, String(this.score).padStart(6, '0'), 25, '#f6f2e7', 'right');
    if (p.revolverAmmo > 0 || p.gunFlash > 0) this.text(WIDTH - 24, 82, `S&W 500   ${p.revolverAmmo} / ${REVOLVER_ROUNDS}`, 16, '#ffe49c', 'right');
    if (p.powerTime > 0) {
      this.rect(18, 68, 208, 30, '#203148dd');
      this.text(28, 82, `POUVOIR CALISSON  ${Math.ceil(p.powerTime / 60)}s`, 15, '#fff0bd', 'left');
      this.rect(18, 97, 208 * p.powerTime / 600, 3, '#ffcf54');
    }
    if (p.slowTime > 0) {
      const y = p.powerTime > 0 ? 104 : 68;
      this.rect(18, y, 208, 30, '#392c28dd');
      this.text(28, y + 14, `BIÈRE : RALENTI  ${Math.ceil(p.slowTime / 60)}s`, 15, '#f4c368', 'left');
      this.rect(18, y + 29, 208 * p.slowTime / BEER_SLOW_FRAMES, 3, '#d58a48');
    }
    if (this.wave <= waves.length) {
      this.text(WIDTH / 2, 22, this.wave === waves.length ? 'REJOIGNEZ LA MAIRIE' : `VAGUE ${this.wave + 1} / ${waves.length}`, 15, '#e4e6df');
      this.text(WIDTH / 2, 57, difficultyById(this.difficultyId).label, 11, '#b8c5d5');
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
    if (this.enemies.length > 0) this.text(WIDTH / 2, 83, `ENNEMIS RESTANTS  ${this.enemies.length}`, 17, '#f5c27d');
  }

  overlay(title, subtitle, button, dead = false) {
    const worldGraphics = this.graphics;
    this.graphics = this.overlayGraphics;
    this.overlaying = true;
    this.rect(0, 0, WIDTH, HEIGHT, '#080d19c9');
    this.rect(125, 94, 710, 426, '#152137');
    this.rect(125, 94, 710, 3, '#5e7691'); this.rect(125, 517, 710, 3, '#5e7691');
    this.rect(125, 94, 3, 426, '#5e7691'); this.rect(832, 94, 3, 426, '#5e7691');
    this.rect(128, 97, 704, 7, dead ? '#ef7974' : '#ffcf54');
    this.text(480, 145, title, 57, dead ? '#ef7974' : '#ffcf54');
    this.text(480, 207, subtitle, 17, '#f5f2e8');
    if (this.mode === 'title') this.text(480, 225, 'PERSONNAGE  •  TOUCHER OU UTILISER Q / E', 12, '#a5b7ca');
    else this.text(480, 225, `SCORE FINAL  ${String(this.score).padStart(6, '0')}`, 16, '#b8c5d5');
    for (let index = 0; index < characters.length; index++) {
      const character = characters[index];
      const selected = this.characterId === character.id;
      const x = 143 + index * 138;
      this.rect(x, 238, 124, 56, selected ? '#ffcf54' : '#34455d');
      this.rect(x + 3, 241, 118, 50, selected ? '#293a50' : '#1d2b42');
      this.actorArt.portrait(character.id, x + 32, 238);
      this.text(x + 88, 266, character.label, 16, selected ? '#ffcf54' : '#f2eee3');
    }
    this.text(480, 310, 'DIFFICULTÉ  •  TOUCHER OU UTILISER 1–4', 12, '#a5b7ca');
    for (let index = 0; index < difficulties.length; index++) {
      const selected = this.difficultyId === difficulties[index].id;
      const x = 179 + index * 152;
      this.rect(x, 330, 136, 38, selected ? '#ffcf54' : '#34455d');
      this.text(x + 68, 349, `${index + 1} ${difficulties[index].label}`, 16, selected ? '#172033' : '#e5e9ef');
    }
    this.rect(327, 405, 306, 48, dead ? '#d66568' : '#ffcf54');
    this.text(480, 429, button, 24, '#172033');
    this.text(480, 483, 'Appuyez sur ENTRÉE / J ou touchez pour jouer', 12, '#8fa1ba');
    this.overlaying = false;
    this.graphics = worldGraphics;
  }

  renderGame() {
    this.backgroundGraphics.clear();
    this.treeGraphics.clear();
    this.worldGraphics.clear();
    this.overlayGraphics.clear();
    this.textCount = 0;
    const jitterX = this.shake > 0 ? rand(-this.shake, this.shake) : 0;
    const jitterY = this.shake > 0 ? rand(-this.shake / 2, this.shake / 2) : 0;
    this.backgroundGraphics.setPosition(jitterX, jitterY);
    this.treeGraphics.setPosition(jitterX, jitterY);
    this.worldGraphics.setPosition(jitterX, jitterY);
    this.graphics = this.backgroundGraphics;
    this.textDepth = 1;
    this.backdropArt.backdrop();
    this.graphics = this.treeGraphics;
    this.backdropArt.trees();
    this.graphics = this.worldGraphics;
    this.textDepth = 4;
    if (this.mode === 'title') this.backdropArt.rotonde();
    this.backdropArt.streetCellist();
    for (const person of this.pedestrians) this.backdropArt.pedestrian(person);
    if (this.mode === 'title') for (const bus of this.diablines) this.backdropArt.diabline(bus);
    for (const bird of this.birds) this.backdropArt.bird(bird);
    if (this.mode !== 'title') for (const item of this.calissons) this.actorArt.calisson(item);
    if (this.mode !== 'title') for (const item of this.beers) this.actorArt.beer(item);
    if (this.wave === waves.length && this.mode === 'playing') {
      const markerX = FINISH_X - this.cameraX;
      if (markerX > 0 && markerX < WIDTH) this.text(markerX, 139 + Math.sin(this.tick * .12) * 5, '▼', 25, '#ffcf54');
    }
    if (this.mode === 'title') {
      this.actorArt.fighter({ x: 430 + this.cameraX, y: 447, z: 0, face: 1, step: this.tick * .12, attack: 0, inv: 0, characterId: this.characterId }, true);
      this.actorArt.fighter({ x: 580 + this.cameraX, y: 445, z: 0, face: -1, type: 'grunt', step: this.tick * .1, hp: 4, max: 4 });
      this.overlay('AIX 4000', 'De la Rotonde au Roi René. Reprenez le cours.', 'AU COMBAT !');
    } else {
      for (const splat of this.splats) {
        const x = splat.x - this.cameraX;
        this.ellipse(x, splat.y, 13, 4, '#e9ead8');
        this.ellipse(x + 5, splat.y - 2, 4, 2, '#cdd2bf');
      }
      for (const actor of [...this.enemies, this.player, ...walkableFountains, ...this.diablines].sort((a, b) => a.y - b.y)) {
        if (actor.kind === 'rotonde') this.backdropArt.rotonde();
        else if (actor.kind === 'roiRene') this.backdropArt.roiRene();
        else if (actor.kind === 'diabline') { if (actor.disabledUntil <= this.tick) this.backdropArt.diabline(actor); }
        else if (actor.kind) this.backdropArt.streetFountain(actor);
        else this.actorArt.fighter(actor, actor === this.player);
      }
      if (this.mode === 'win') {
        const targetX = this.player.x + 82;
        const mayorX = Math.max(targetX, this.cameraX + WIDTH + 45 - this.victoryTime * 4);
        this.actorArt.sophieClapping(mayorX - this.cameraX, this.player.y, mayorX > targetX);
        if (this.victoryTime >= VICTORY_READY_FRAMES) this.text(WIDTH / 2, 188, 'APPUYEZ SUR FRAPPE POUR CONTINUER', 18, '#ffcf54');
      }
      for (const drop of this.droppings) {
        const x = drop.x - this.cameraX;
        this.ellipse(x, drop.targetY, 8, 3, '#343d4277');
        this.ellipse(x, drop.y, 4, 6, '#e8ead7');
      }
      for (const shot of this.shots) this.actorArt.bullet(shot);
      for (const particle of this.particles) this.rect(particle.x - this.cameraX, particle.y, particle.size, particle.size, particle.tint);
      if (this.mode === 'playing') for (const popup of this.popups) {
        const x = popup.x - this.cameraX;
        if (popup.badge) {
          this.rect(x - 145, popup.y - 20, 290, 40, '#1b2a42e8');
          this.rect(x - 145, popup.y + 17, 290, 3, '#ffe49c');
        }
        this.text(x, popup.y, popup.message, 22, popup.tint);
      }
      this.hud();
      if (this.flash > 0) this.rect(0, 0, WIDTH, HEIGHT, '#ffffff22');
      if (this.mode === 'gameover') this.overlay('PARTIE TERMINÉE', 'Le cours a eu raison de vous.', 'RÉESSAYER', true);
      if (this.mode === 'victory') this.overlay('AIX EST À VOUS', 'Vous avez dépassé le Roi René !', 'REJOUER');
    }
    for (let i = this.textCount; i < this.textPool.length; i++) this.textPool[i].setVisible(false);
  }
}
