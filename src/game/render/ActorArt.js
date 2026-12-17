import { WIDTH, isEnraged } from '../model.js';
import { SceneArt } from './SceneArt.js';

export class ActorArt extends SceneArt {
  bullet(shot) {
    const x = shot.x - this.cameraX;
    if (x < -30 || x > WIDTH + 30) return;
    const direction = Math.sign(shot.vx);
    this.line(x - direction * 17, shot.y, x, shot.y, 3, '#ffb759');
    this.ellipse(x, shot.y, 8, 4, '#fff0bd');
    this.ellipse(x, shot.y, 3, 2, '#ffffff');
  }

  beer(item) {
    if (!item.active) return;
    const x = item.x - this.cameraX;
    if (x < -40 || x > WIDTH + 40) return;
    const y = item.y - 20 + Math.sin(this.tick * .09 + item.x) * 3;
    this.ellipse(x, item.y + 3, 21, 5, '#514f4566');
    this.ellipse(x, y, 27, 24, '#f4c36833');
    this.rect(x + 10, y - 10, 13, 19, '#f2e5ce');
    this.rect(x + 14, y - 6, 6, 11, '#9a7655');
    this.rect(x - 14, y - 12, 28, 29, '#eadbc1');
    this.rect(x - 11, y - 9, 22, 23, '#cb8236');
    this.rect(x - 8, y - 7, 5, 18, '#eab760');
    this.rect(x + 5, y - 7, 3, 18, '#a35f29');
    this.rect(x - 16, y - 15, 32, 7, '#fff3d4');
    for (const offset of [-10, -2, 7]) this.ellipse(x + offset, y - 16, 5, 5, '#fff8e9');
    this.rect(x - 16, y + 16, 32, 3, '#d6c6ad');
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

  heroHead(part, variant, skin) {
    part(-16, -110, 32, 31, skin);
    if (variant !== 'jo' && variant !== 'tom') part(-18, -112, 36, 10, '#20283d');
    if (variant === 'john') {
      part(-17, -102, 34, 13, '#1c3547');
      part(-13, -100, 26, 9, '#94d0d4');
      part(19, -112, 4, 33, '#f3bb64');
    }
    if (variant === 'cedric') {
      part(-20, -115, 40, 13, '#2f6d54');
      part(-15, -124, 30, 12, '#4d9870');
      part(-4, -129, 8, 6, '#a8cf8b');
      part(-18, -107, 6, 8, '#5e4545');
    }
    if (variant === 'thomas') part(-16, -108, 32, 7, '#473d3a');
    if (variant !== 'jo' && variant !== 'tom') part(-16, -103, 8, 8, variant === 'john' ? '#1c3547' : variant === 'cedric' ? '#2f6d54' : '#473d3a');
    part(1, -96, 5, 4, '#273043');
    part(14, -94, 6, 6, skin);
    if (variant === 'tom') { part(4, -88, 11, 3, '#4b302b'); part(6, -85, 7, 2, '#4b302b'); }
  }

  portrait(characterId, x, y) {
    const graphics = this.scene.graphics;
    const cedric = characterId === 'cedric';
    const scale = cedric ? .8 : 1;
    graphics.save().translateCanvas(x, y + (cedric ? 18 : 11)).scaleCanvas(scale, scale);
    const part = (left, top, width, height, tint) => this.rect(left, top + 110, width, height, tint);
    this.heroHead(part, characterId, '#dfb28d');
    graphics.restore();
  }

  fighter(actor, hero = false) {
    const x = actor.x - this.cameraX, y = actor.y, z = actor.z || 0;
    const heroVariant = hero ? actor.characterId || 'john' : null;
    const dancing = heroVariant === 'cedric';
    const boss = actor.type === 'boss', tycoon = actor.type === 'tycoon', fast = actor.type === 'fast', lady = actor.type === 'lady', student = actor.type === 'student', drunk = actor.type === 'drunk';
    const large = boss || tycoon;
    const enraged = !hero && isEnraged(actor);
    const face = actor.face || 1, step = Math.sin((actor.step || 0) + (dancing ? this.tick * .18 : 0)) * 3;
    const armSwing = dancing ? Math.round(Math.sin(this.tick * .22) * 9) : actor.walking ? Math.round(Math.sin(actor.step || 0) * 7) : 0;
    this.ellipse(x, y + 3, large ? 38 : 29, 8, '#72766c');
    if (enraged) this.ellipse(x, y - z - 52, large ? 42 : 34, 57, '#ff615533');
    if (hero && actor.powerTime > 0) this.ellipse(x, y - (actor.z || 0) - 53, 38, 63, '#ffe79a33');
    const part = (left, top, width, height, tint) => this.rect(x + (face === 1 ? left : -left - width), y - z + top, width, height, tint);
    if (lady) {
      const jacket = actor.hit > 0 ? '#fff6d8' : enraged ? '#bd525d' : '#9a6e8d';
      const skirt = actor.hit > 0 ? '#e1b45e' : enraged ? '#6d354b' : '#543c5b';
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
      part(-29, -79 + armSwing, 10, 33, jacket);
      part(-29, -49 + armSwing, 10, 10, skinTone);
      part(19, -79 - (striking ? 0 : armSwing), striking ? 34 : 10, 13, jacket);
      part(striking ? 45 : 21, -66 - (striking ? 0 : armSwing), 10, 19, skinTone);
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
      const bagSwing = striking ? 0 : -armSwing;
      part(bagX + 3, -54 + bagSwing, 15, 5, '#8e6176');
      part(bagX, -49 + bagSwing, 21, 20, '#693e59');
      part(bagX + 4, -43 + bagSwing, 13, 3, '#b68c9e');
      if (actor.hp > 0 && actor.hp < actor.max) {
        this.rect(x - 22, y - z - 140, 44, 5, '#162033');
        this.rect(x - 22, y - z - 140, 44 * actor.hp / actor.max, 5, enraged ? '#ff746e' : '#e5a2c6');
      }
      return;
    }
    const skin = hero ? '#dfb28d' : boss ? '#b8856b' : tycoon ? '#d7a47d' : fast ? '#d59b83' : student ? '#d1a283' : drunk ? '#d6a07c' : '#c49880';
    let coat = heroVariant === 'john' ? '#3d92a8' : heroVariant === 'cedric' ? '#cb715f' : heroVariant === 'thomas' ? '#66746d' : heroVariant === 'jo' ? '#e5e9e4' : heroVariant === 'tom' ? '#4d7563' : boss ? '#a5568b' : tycoon ? '#225950' : fast ? '#eea34d' : student ? '#677da2' : drunk ? '#6d8860' : '#bb626e';
    let dark = heroVariant === 'john' ? '#234e6b' : heroVariant === 'cedric' ? '#803f56' : heroVariant === 'thomas' ? '#3e4b54' : heroVariant === 'jo' ? '#8499a3' : heroVariant === 'tom' ? '#324e48' : boss ? '#663c6b' : tycoon ? '#173a38' : fast ? '#aa6436' : student ? '#384d70' : drunk ? '#40533e' : '#783d51';
    if (enraged) { coat = '#d55b54'; dark = '#78383d'; }
    if (actor.hit > 0) { coat = '#fff6d8'; dark = '#e1b45e'; }
    if (student) {
      part(-19, -110, 38, 45, '#463c39');
      part(-22, -101, 9, 40, '#382f32');
      part(13, -101, 9, 40, '#382f32');
    }
    if (heroVariant === 'john') {
      part(-31, -82, 12, 49, '#465866');
      part(-29, -79, 8, 41, '#b7c8c0');
    }
    part(-18 + step, -33, 14, 30, heroVariant === 'thomas' ? skin : heroVariant === 'jo' ? '#e5e9e4' : hero ? '#263c65' : '#29384e');
    part(5 - step, -33, 14, 30, heroVariant === 'thomas' ? skin : heroVariant === 'jo' ? '#d6ded9' : hero ? '#25395e' : '#2c364d');
    part(-21 + step, -6, 20, 7, heroVariant === 'jo' ? '#bfcfca' : '#121a2b');
    part(4 - step, -6, 20, 7, heroVariant === 'jo' ? '#bfcfca' : '#121a2b');
    if (heroVariant === 'tom') {
      part(-21 + step, -7, 20, 8, '#75d867');
      part(4 - step, -7, 20, 8, '#75d867');
      part(-17 + step, -6, 12, 3, '#d6f1a4');
      part(8 - step, -6, 12, 3, '#d6f1a4');
    }
    part(-22, -81, large ? 48 : 44, 49, dark); part(-17, -78, large ? 38 : 34, 42, coat);
    if (heroVariant === 'thomas') {
      part(-21 + step, -38, 19, 16, '#3e4b54');
      part(2 - step, -38, 19, 16, '#3e4b54');
      part(-21 + step, -24, 19, 3, '#65746e');
      part(2 - step, -24, 19, 3, '#65746e');
    }
    if (heroVariant === 'jo') part(-18, -39, 36, 6, '#f4f3ea');
    else if (heroVariant !== 'thomas') {
      part(-18, -39, 36, 6, '#242a3e');
      part(0, -39, 8, 5, hero ? '#ffdb6c' : '#b9b9ad');
    }
    part(-29, -77 + armSwing, heroVariant === 'thomas' ? 16 : 11, 34, heroVariant === 'thomas' ? skin : coat);
    part(-29, -47 + armSwing, heroVariant === 'thomas' ? 16 : 12, 12, skin);
    const punching = hero && actor.attack > 0;
    const armed = hero && (actor.revolverAmmo > 0 || actor.gunFlash > 0);
    if (punching && !actor.gunFlash) {
      const reach = Math.round(Math.min(1, actor.attack / 5) * 12);
      const fistX = 56 + reach;
      part(18, -76, fistX - 18, heroVariant === 'thomas' ? 19 : 15, heroVariant === 'thomas' ? '#ad795e' : dark);
      part(20, -78, fistX - 23, 12, heroVariant === 'thomas' ? skin : coat);
      part(fistX - 5, -75, 7, 17, dark);
      part(fistX, -78, 20, 19, '#825743');
      part(fistX + 2, -76, 17, 15, skin);
      part(fistX + 16, -74, 7, 11, '#c78d70');
      for (let i = 0; i < 4; i++) part(fistX + 3 + i * 4, -78, 3, 5, '#f2c5a1');
      part(fistX + 3, -64, 11, 6, '#bd8065');
      part(fistX + 4, -64, 9, 3, skin);
    } else {
      const frontSwing = armed ? 0 : -armSwing;
      if (heroVariant === 'jo' && !armed) {
        part(18, -76 + frontSwing, 11, 34, coat);
        part(18, -44 + frontSwing, 12, 8, skin);
      } else {
        part(18, -76 + frontSwing, armed ? 48 : heroVariant === 'thomas' ? 17 : 11, heroVariant === 'thomas' ? 18 : 13, heroVariant === 'thomas' ? skin : coat);
        part(armed ? 59 : 18, -64 + frontSwing, 12, armed ? 14 : 22, skin);
      }
    }
    if (hero) this.heroHead(part, heroVariant, skin);
    else { part(-16, -110, 32, 31, skin); part(-18, -112, 36, 10, drunk ? '#694935' : '#272131'); }
    if (heroVariant === 'john') part(-18, -78, 36, 5, '#a8d1c9');
    if (heroVariant === 'thomas') {
      part(-23, -83, 7, 33, skin);
      part(16, -83, 7, 33, skin);
      part(-25, -69, 8, 4, '#a96f58');
      part(18, -69, 8, 4, '#a96f58');
    }
    if (heroVariant === 'jo') {
      part(-15, -79, 30, 39, '#f4f3ea');
      part(-4, -78, 8, 24, '#78a8ac');
      part(-15, -76, 8, 13, '#d6ded9');
      part(7, -76, 8, 13, '#d6ded9');
      part(10, -63, 3, 3, '#366978');
    }
    if (heroVariant === 'tom') {
      part(-18, -39, 36, 5, '#263c38');
      part(-14, -77, 28, 8, '#79a47d');
    }
    if (tycoon) {
      part(-25, -83, 9, 48, dark); part(16, -83, 9, 48, dark);
      part(-8, -77, 16, 15, '#eee5cb');
      part(-2, -75, 4, 12, '#b58944');
      const dollar = ['00100', '01111', '10100', '01110', '00101', '11110', '00100'];
      for (let row = 0; row < dollar.length; row++) {
        for (let col = 0; col < 5; col++) if (dollar[row][col] === '1') part(-7 + col * 3, -61 + row * 3, 3, 3, '#e8c665');
      }
      part(-29, -72, 5, 6, '#e8c665'); part(24, -72, 5, 6, '#e8c665');
      part(-17, -111, 34, 8, '#3c3438');
    }
    if (student) {
      part(-20, -113, 40, 13, '#463c39');
      part(-17, -103, 8, 24, '#463c39');
      part(13, -103, 7, 24, '#463c39');
      part(-33, -73 + armSwing, 15, 23, '#6d493e');
      part(-31, -71 + armSwing, 11, 18, '#e8dfc7');
      part(-30, -69 + armSwing, 10, 4, '#a35f59');
    }
    if (drunk) {
      part(-11, -99, 8, 4, '#b96761');
      part(8, -99, 7, 4, '#b96761');
      part(13, -91, 8, 7, '#c66a5e');
      part(-9, -80, 18, 8, '#e8d2a4');
      part(27, -52, 4, 12, '#ead4af');
      part(30, -59, 18, 21, '#e8d5ae');
      part(33, -56, 12, 16, '#bf7830');
      part(34, -56, 3, 14, '#e7aa55');
      part(47, -53, 5, 12, '#e8d5ae');
      part(30, -62, 18, 5, '#fff3d8');
      part(33, -65, 5, 4, '#fff8e9');
      part(41, -64, 5, 3, '#fff8e9');
    }
    if (!hero) {
      part(-16, -103, 8, 8, '#302634');
      part(1, -96, 5, 4, '#273043'); part(14, -94, 6, 6, skin);
    }
    if (boss) {
      part(-25, -85, 8, 45, '#8e4a77'); part(19, -86, 9, 45, '#8e4a77');
      part(-5, -112, 19, 5, '#e09aab');
    }
    if (armed) {
      part(67, -69, 23, 8, '#434c59');
      part(63, -61, 8, 14, '#6d4a3b');
      if (actor.gunFlash > 6) this.ellipse(x + face * 96, y - z - 65, 16, 8, '#ffe49c');
    }
    if (hero && actor.powerTime > 0) {
      part(-25, -81, 5, 30, '#ffdf83');
      part(19, -81, 5, 30, '#ffdf83');
    }
    if (!hero && actor.hp > 0 && actor.hp < actor.max) {
      this.rect(x - 22, y - z - 130, 44, 5, '#162033');
      this.rect(x - 22, y - z - 130, 44 * actor.hp / actor.max, 5, enraged ? '#ff746e' : boss ? '#f2a0c9' : '#ffbb6c');
    }
  }

  sophieClapping(x, y, walking) {
    const skin = '#dfb08e';
    const suit = '#324b69';
    const clap = walking ? 0 : (1 - Math.cos(this.victoryTime * .42)) / 2;
    const handGap = 25 - clap * 20;
    this.ellipse(x, y + 3, 30, 7, '#72766c');
    const stride = walking ? Math.sin(this.victoryTime * .3) * 5 : 0;
    this.rect(x - 16 + stride, y - 28, 12, 27, '#27354e');
    this.rect(x + 4 - stride, y - 28, 12, 27, '#27354e');
    this.rect(x - 18 + stride, y - 4, 16, 5, '#141e31');
    this.rect(x + 3 - stride, y - 4, 16, 5, '#141e31');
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
  }

}
