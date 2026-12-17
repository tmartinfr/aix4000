import { WIDTH, WORLD, ROTONDE_X, ROI_RENE_X, shops, facadeX, facadeWidth } from '../model.js';
import { SceneArt } from './SceneArt.js';

export class BackdropArt extends SceneArt {
  facade(x, width, height, seed) {
    const sx = x - this.cameraX, top = 292 - height;
    if (sx + width < 0 || sx > WIDTH) return;
    const shop = shops.find(item => item.facade === seed);
    const burnt = shop?.kind === 'burnt';
    const walls = ['#e9c997', '#e6b987', '#f0d7a8', '#d8af82', '#e3c39c'];
    this.rect(sx, top, width, height, burnt ? '#77716b' : walls[seed % walls.length]);
    this.rect(sx - 3, top - 5, width + 6, 10, burnt ? '#393b3b' : '#b88863');
    this.rect(sx, top + 7, width, 4, burnt ? '#575653' : '#f8e2bb');
    this.rect(sx + 5, top - 14, width - 10, 10, burnt ? '#474747' : '#a8755c');
    this.rect(sx + 9, top - 20, width - 18, 8, burnt ? '#383b3b' : '#be8d6e');
    for (let row = 0; row < 2; row++) for (let col = 0; col < Math.floor(width / 35); col++) {
      const wx = sx + 13 + col * 35, wy = top + 24 + row * 47;
      this.rect(wx - 3, wy - 4, 24, 34, burnt ? '#5d5954' : '#f6dfb5'); this.rect(wx, wy, 18, 26, burnt ? '#242b2d' : '#475f68');
      this.rect(wx + 8, wy, 2, 26, burnt ? '#524b45' : '#bd986f');
      this.rect(wx + 2, wy + 5, 5, 11, burnt ? '#3d4241' : '#8fb3aa'); this.rect(wx + 11, wy + 5, 5, 11, burnt ? '#41403b' : '#8fb3aa');
      this.rect(wx - 5, wy + 27, 28, 4, burnt ? '#514941' : '#b18c6c');
      if (row === 0) {
        this.rect(wx - 4, wy + 31, 27, 3, '#493f44');
        for (let j = 0; j < 4; j++) this.rect(wx + j * 7 - 3, wy + 31, 2, 11, '#493f44');
      }
      if (burnt && (row + col) % 2 === 0) {
        this.rect(wx - 1, wy + 8, 21, 5, '#8c7564');
        this.rect(wx - 1, wy + 17, 21, 4, '#8c7564');
      }
    }
    this.rect(sx, 263, width, 29, burnt ? '#4c4a47' : '#9b795f'); this.rect(sx + 2, 266, width - 4, 25, burnt ? '#2c3231' : '#4e625f');
    for (let i = 8; i < width - 10; i += 31) {
      this.rect(sx + i, 267, 3, 23, burnt ? '#60544b' : '#d7c09a'); this.rect(sx + i + 4, 269, 23, 17, burnt ? '#303838' : '#608078');
    }
    if (shop) { this.shopfront(sx, width, top, shop); return; }
    if (seed % 2 === 0) {
      this.rect(sx - 5, 257, width + 10, 7, '#a54f49'); this.rect(sx, 264, width, 17, '#c66456');
      for (let i = 0; i < width; i += 24) this.rect(sx + i, 275, 12, 6, '#eed0a6');
    }
  }

  shopfront(x, width, top, shop) {
    const center = x + width / 2;
    if (shop.kind === 'grocery') {
      this.rect(x - 3, 250, width + 6, 25, '#f8efe2');
      this.rect(x, 251, width, 4, '#d95252');
      this.text(center, 264, shop.name, 16, '#be3b43');
      for (const offset of [9, width - 33]) {
        this.rect(x + offset, 284, 25, 16, '#a56d46');
        for (let i = 0; i < 3; i++) this.ellipse(x + offset + 5 + i * 7, 283, 4, 4, i % 2 ? '#f5bc63' : '#79a66d');
      }
      this.rect(center - 13, 276, 26, 23, '#92b8aa');
    } else if (shop.kind === 'pub') {
      this.rect(x - 3, 249, width + 6, 28, '#254e43');
      this.rect(x + 4, 252, width - 8, 2, '#c6a363');
      this.text(center, 263, shop.name, 18, '#f0d48e');
      this.rect(x - 3, 276, width + 6, 8, '#36715d');
      for (let i = 0; i < width; i += 25) this.rect(x + i, 278, 11, 6, '#e1c884');
      this.rect(center - 13, 284, 26, 16, '#2b473f');
      this.rect(center - 2, 285, 3, 15, '#c4a86d');
    } else if (shop.kind === 'armory') {
      this.rect(x - 3, 249, width + 6, 27, '#38434c');
      this.rect(x + 3, 252, width - 6, 3, '#a6aeb2');
      this.text(center, 263, shop.name, 15, '#e0cfaa');
      this.rect(x + 8, 281, width - 16, 18, '#7b939b');
      this.rect(x + 10, 283, width - 20, 13, '#3a515e');
      this.rect(center - 20, 288, 40, 2, '#b8a689');
      this.rect(center - 6, 283, 3, 13, '#b8a689');
    } else if (shop.kind === 'burnt') {
      for (let i = 0; i < 6; i++) {
        this.rect(x + 8 + i * 21, top + 12 + (i % 3) * 18, 12, 19, '#5c5851');
        this.rect(x + 5 + i * 22, 267, 13, 18, '#3a3b39');
      }
      this.rect(x - 3, 248, width + 6, 28, '#382f2e');
      this.rect(x + 3, 251, width - 6, 3, '#8c6e5b');
      this.text(center, 263, shop.name, 12, '#d8bd9d');
      this.rect(center - 18, 278, 36, 22, '#574b42');
      this.rect(center - 17, 281, 34, 4, '#9c8068');
      this.rect(center - 17, 290, 34, 4, '#9c8068');
    } else if (shop.kind === 'coworking') {
      this.rect(x - 3, 248, width + 6, 29, '#f2cc53');
      this.rect(x + 3, 251, width - 6, 3, '#fff0a8');
      this.text(center, 263, shop.name, 14, '#323c48');
      this.rect(x + 7, 280, width - 14, 19, '#85aeba');
      this.rect(x + 10, 282, width - 20, 15, '#c9e5e0');
      for (let i = 0; i < 3; i++) {
        this.rect(x + 20 + i * 36, 289, 22, 2, '#617b7d');
        this.rect(x + 27 + i * 36, 283, 9, 6, '#4c6d77');
      }
    } else if (shop.kind === 'apple') {
      this.rect(x - 3, 248, width + 6, 29, '#d8dfe0');
      this.rect(x + 3, 251, width - 6, 3, '#ffffff');
      this.text(center, 263, shop.name, 14, '#343f46');
      this.rect(x + 7, 280, width - 14, 19, '#9bb3b9');
      this.rect(center - 18, 281, 36, 18, '#e5ece8');
      this.rect(center - 8, 285, 16, 11, '#657d86');
      this.rect(center - 10, 296, 20, 2, '#e5ece8');
    } else if (shop.kind === 'piadina') {
      this.rect(x - 3, 247, width + 6, 29, '#aa503b');
      this.rect(x + 3, 250, width - 6, 3, '#e9b679');
      this.text(center, 262, shop.name, 18, '#fff1cb');
      this.rect(x - 3, 276, width + 6, 8, '#d1784b');
      for (let i = 0; i < width; i += 24) this.rect(x + i, 277, 11, 6, '#f2d5a4');
      this.ellipse(center, 291, 17, 7, '#efd39a');
      this.ellipse(center, 291, 11, 3, '#8eac73');
    } else if (shop.kind === 'coffee') {
      this.rect(x - 3, 248, width + 6, 29, '#4b352d');
      this.rect(x + 3, 251, width - 6, 3, '#ae845e');
      this.text(center, 263, shop.name, 17, '#f3ddb9');
      this.rect(x + 6, 280, width - 12, 19, '#765a47');
      this.rect(center - 12, 284, 21, 11, '#ead8bc');
      this.rect(center + 9, 286, 6, 6, '#ead8bc');
      this.rect(center - 16, 296, 34, 2, '#dfc7a6');
      for (const offset of [-6, 0, 6]) this.line(center + offset, 281, center + offset + 2, 276, 2, '#e8d1b3');
    } else if (shop.kind === 'climbing') {
      this.rect(x - 3, 248, width + 6, 29, '#394b5a');
      this.rect(x + 3, 251, width - 6, 3, '#edb354');
      this.text(center, 263, shop.name, 15, '#f6e5c4');
      this.rect(x + 7, 280, width - 14, 19, '#6d8390');
      for (let i = 0; i < 7; i++) this.ellipse(x + 16 + i * 18, 285 + (i % 3) * 5, 4, 3, i % 2 ? '#f0b955' : '#d27d67');
    } else if (shop.kind === 'restaurant') {
      this.rect(x - 4, 246, width + 8, 30, '#6e343a');
      this.rect(x + 4, 249, width - 8, 3, '#e6bf8c');
      this.text(center, 262, shop.name, 22, '#f8e9c9');
      this.rect(x - 4, 276, width + 8, 9, '#963f44');
      for (let i = 0; i < width; i += 26) this.rect(x + i, 278, 13, 6, '#f1d7ae');
      for (const offset of [-width / 4, width / 4]) {
        this.rect(center + offset - 15, 285, 30, 15, '#493b39');
        this.rect(center + offset - 12, 287, 24, 9, '#b48f68');
      }
    } else if (shop.kind === 'kebab') {
      this.rect(x - 3, 248, width + 6, 28, '#a84731');
      this.rect(x + 3, 251, width - 6, 3, '#efbc72');
      this.text(center, 263, shop.name, 18, '#fff0cc');
      this.rect(x - 3, 276, width + 6, 8, '#e8b56e');
      for (let i = 0; i < width; i += 24) this.rect(x + i, 277, 12, 6, '#aa4935');
      this.rect(x + 13, 284, 35, 16, '#714a35');
      this.rect(x + 21, 281, 3, 17, '#e8d1a2');
      this.ellipse(x + 23, 289, 8, 6, '#c98249');
      this.rect(x + 30, 284, 3, 14, '#e8d1a2');
      this.rect(x + 59, 283, width - 73, 16, '#f0d7a4');
      this.ellipse(x + 78, 291, 12, 5, '#d3a665');
      this.ellipse(x + 78, 289, 9, 3, '#6f9c5f');
    } else if (shop.kind === 'bar') {
      this.rect(x - 3, 248, width + 6, 29, '#542f3a');
      this.rect(x + 3, 251, width - 6, 3, '#d9ac71');
      this.text(center, 263, shop.name, 16, '#f6dfb4');
      this.rect(x - 3, 276, width + 6, 8, '#7b4148');
      for (let i = 0; i < width; i += 25) this.rect(x + i, 278, 12, 5, '#d7a66e');
      this.rect(x + 10, 284, width - 20, 15, '#3c3a3b');
      this.rect(x + 18, 286, 6, 10, '#aa7652');
      this.rect(x + 17, 283, 8, 4, '#e9c992');
      this.rect(x + 42, 286, 5, 10, '#699581');
      this.rect(x + 41, 282, 7, 5, '#d8d0a6');
      this.rect(center + 18, 284, 25, 16, '#6b4c42');
      this.rect(center + 23, 287, 15, 3, '#e1be8b');
    } else if (shop.kind === 'barber') {
      this.rect(x - 3, 248, width + 6, 29, '#d8d5c7');
      this.rect(x + 3, 251, width - 6, 3, '#467c89');
      this.text(center, 263, shop.name, 17, '#315a65');
      this.rect(x + 9, 280, width - 18, 19, '#8fb3b2');
      this.rect(center - 18, 281, 36, 18, '#e7e5d7');
      this.rect(center - 14, 283, 28, 12, '#a8c8c4');
      this.rect(center - 8, 296, 16, 3, '#48545b');
      this.rect(x + 12, 279, 9, 21, '#f2eee1');
      for (let i = 0; i < 4; i++) this.line(x + 13, 282 + i * 5, x + 20, 279 + i * 5, 2, i % 2 ? '#4d8da0' : '#c85354');
    }
  }

  planeTree(x, seed) {
    const sx = Math.round(x - this.cameraX * .73);
    if (sx < -155 || sx > WIDTH + 155) return;
    this.rect(sx - 14, 142, 28, 167, '#846d58'); this.rect(sx - 9, 140, 11, 166, '#c4ae88');
    for (let i = 0; i < 8; i++) this.rect(sx - 11 + (i * 7) % 12, 157 + i * 20, 5, 13, i % 2 ? '#e4d1aa' : '#6d715d');
    for (const direction of [-1, 1]) {
      this.line(sx, 206, sx + direction * 42, 129, 12, '#786a52');
      this.line(sx + direction * 42, 129, sx + direction * 76, 95, 10, '#786a52');
      this.line(sx + direction * 31, 151, sx + direction * 89, 122, 7, '#786a52');
    }
    const leaves = ['#476c4e', '#587b52', '#708a58', '#82935c', '#395f50'];
    this.ellipse(sx - 84, 100, 63, 59, '#395f50');
    this.ellipse(sx + 84, 100, 63, 59, '#395f50');
    this.ellipse(sx, 101, 125, 65, '#395f50');
    this.ellipse(sx, 97, 104, 60, '#395f50');
    this.ellipse(sx - 43, 109, 65, 41, '#476c4e');
    this.ellipse(sx + 45, 104, 66, 45, '#476c4e');
    for (let i = 0; i < 23; i++) {
      const lx = sx - 111 + (i * 67 + seed * 23) % 222, ly = 38 + (i * 41 + seed * 13) % 109;
      this.ellipse(lx, ly, 34 + (i % 3) * 7, 23 + (i % 4) * 4, leaves[(i + seed) % leaves.length]);
    }
    for (let i = 0; i < 14; i++) this.ellipse(sx - 105 + (i * 53 + seed * 17) % 211, 40 + (i * 37) % 109, 15, 8, '#9ba76a');
    this.rect(sx - 17, 302, 34, 8, '#a18b6e'); this.rect(sx - 21, 309, 42, 3, '#6e735c');
  }

  streetFountain({ x, y, kind }) {
    const sx = x - this.cameraX;
    if (sx < -90 || sx > WIDTH + 90) return;
    this.ellipse(sx, y + 3, 73, 16, '#8a806d');
    this.ellipse(sx, y, 67, 13, '#6c7774'); this.ellipse(sx, y - 4, 61, 11, '#d5bb94');
    this.ellipse(sx, y - 6, 53, 7, '#6c9a98');
    this.rect(sx - 37, y - 24, 74, 19, '#bca884'); this.rect(sx - 31, y - 26, 62, 7, '#ddc69b');
    if (kind === 'moss') {
      this.ellipse(sx, y - 34, 34, 23, '#4c7961'); this.ellipse(sx - 7, y - 42, 27, 20, '#729163');
      this.ellipse(sx + 9, y - 51, 18, 16, '#829865'); this.rect(sx - 3, y - 70, 6, 23, '#9acdc4');
      this.rect(sx - 17, y - 33, 5, 17, '#76ae9e'); this.rect(sx + 24, y - 31, 4, 18, '#76ae9e');
    } else {
      this.rect(sx - 18, y - 38, 36, 13, '#d4c098'); this.rect(sx - 10, y - 60, 20, 24, '#c9b48c');
      this.rect(sx - 4, y - 81, 8, 22, '#ddcba6'); this.ellipse(sx, y - 84, 9, 7, '#e4d3ad');
      this.rect(sx - 31, y - 39, 5, 25, '#8fc5ba'); this.rect(sx + 26, y - 39, 5, 25, '#8fc5ba');
    }
    for (let i = 0; i < 5; i++) this.rect(sx - 42 + i * 19, y - 4 + i % 2, 8, 2, '#d9ece1');
  }

  rotonde() {
    const x = ROTONDE_X - this.cameraX;
    if (x < -130 || x > WIDTH + 130) return;
    const offset = 390 - 309;
    const ellipse = (cx, cy, rx, ry, tint) => this.ellipse(cx, cy + offset, rx, ry, tint);
    const rect = (left, top, width, height, tint) => this.rect(left, top + offset, width, height, tint);
    const line = (x1, y1, x2, y2, width, tint) => this.line(x1, y1 + offset, x2, y2 + offset, width, tint);
    // Broad lower basin, two tiers, water jets and three crowning figures.
    ellipse(x, 309, 104, 20, '#7b8c89');
    ellipse(x, 303, 98, 16, '#e3d2ac');
    ellipse(x, 299, 87, 11, '#75a9aa');
    rect(x - 70, 289, 140, 11, '#c6b294');
    rect(x - 62, 281, 124, 9, '#e6d3ac');
    for (const side of [-1, 1]) {
      ellipse(x + side * 57, 284, 12, 8, '#907e68');
      rect(x + side * 54 - 4, 278, 9, 6, '#c1aa89');
      line(x + side * 46, 262, x + side * 64, 283, 3, '#b9e4dc');
      line(x + side * 34, 247, x + side * 48, 277, 3, '#b9e4dc');
    }
    rect(x - 31, 264, 62, 15, '#cfbb99');
    ellipse(x, 262, 38, 6, '#e8d8b7');
    rect(x - 20, 239, 40, 23, '#bfa986');
    rect(x - 27, 235, 54, 7, '#ead9b5');
    rect(x - 13, 208, 26, 28, '#c8b494');
    rect(x - 20, 201, 40, 8, '#eadbbd');
    for (const offset of [-16, 0, 16]) {
      rect(x + offset - 5, 184, 10, 17, '#ede0c3');
      ellipse(x + offset, 178, 6, 6, '#f2e7ce');
    }
    this.text(x, 166 + offset, 'LA ROTONDE', 15, '#304f5c');
  }

  roiRene() {
    const x = ROI_RENE_X - this.cameraX;
    if (x < -105 || x > WIDTH + 105) return;
    const offset = 390 - 309;
    const ellipse = (cx, cy, rx, ry, tint) => this.ellipse(cx, cy + offset, rx, ry, tint);
    const rect = (left, top, width, height, tint) => this.rect(left, top + offset, width, height, tint);
    const line = (x1, y1, x2, y2, width, tint) => this.line(x1, y1 + offset, x2, y2 + offset, width, tint);
    ellipse(x, 309, 75, 15, '#758f8d');
    ellipse(x, 304, 70, 11, '#ddcba5');
    ellipse(x, 300, 58, 7, '#7fb7b3');
    rect(x - 43, 281, 86, 20, '#c5b18f');
    rect(x - 37, 277, 74, 7, '#ead9b8');
    rect(x - 25, 253, 50, 25, '#bba582');
    rect(x - 29, 249, 58, 6, '#e5d4b1');
    // The king's robe, crown, sceptre and small bunch of grapes.
    rect(x - 16, 210, 32, 39, '#d7c6a4');
    rect(x - 20, 237, 40, 13, '#d7c6a4');
    rect(x - 10, 191, 20, 19, '#eadbbb');
    rect(x - 13, 186, 26, 6, '#cbb98d');
    for (const spike of [-10, 0, 10]) rect(x + spike - 2, 181, 4, 7, '#d7c696');
    rect(x - 24, 210, 8, 24, '#d4c09c');
    rect(x + 16, 210, 8, 21, '#d4c09c');
    line(x - 25, 196, x - 25, 251, 3, '#876f52');
    ellipse(x + 23, 229, 6, 5, '#8e9b65');
    rect(x - 21, 244, 13, 5, '#9d8a6c');
    rect(x - 19, 239, 12, 5, '#c5ae89');
    this.text(x, 165 + offset, 'ROI RENÉ', 15, '#304f5c');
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
    for (let i = 0; i < Math.ceil((WORLD + 50) / 139); i++) {
      const span = shops.find(shop => shop.facade === i)?.span ?? 1;
      this.facade(facadeX(i), facadeWidth(i, span), 171 + (i * 31) % 35, i);
      i += span - 1;
    }
    for (let x = 390; x < WORLD + 250; x += 620) this.terrace(x);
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
        this.ellipse(sx + 26, 344 + (x % 3) * 35, 28, 5, '#8d9a79');
        this.ellipse(sx - 12, 407 + (x % 5) * 10, 20, 4, '#8b9878');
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
      this.rect(plaque, 207, 178, 34, '#efe5ca'); this.rect(plaque + 3, 210, 172, 28, '#365a68');
      this.text(plaque + 89, 224, 'COURS MIRABEAU', 16, '#f9ebcf');
    }
  }

  trees() {
    for (let x = 150; x < WORLD + 180; x += 245) this.planeTree(x, Math.floor(x / 245));
  }

  pedestrian(person) {
    const x = person.x - this.cameraX * .73, y = person.y;
    if (x < -25 || x > WIDTH + 25) return;
    const stride = Math.sin(this.tick * .15 * Math.abs(person.speed) + person.phase) * 4;
    const bob = Math.abs(stride) * .2;
    const face = Math.sign(person.speed);
    this.ellipse(x, y + 2, 12, 3, '#828a75');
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

  diabline(bus) {
    const x = bus.x - this.cameraX, y = bus.y;
    if (x < -105 || x > WIDTH + 105) return;
    const face = bus.speed < 0 ? 1 : -1;
    const part = (left, top, width, height, tint) => this.rect(x + (face === 1 ? left : -left - width), y + top, width, height, tint);
    const edge = (x1, y1, x2, y2, width, tint) => this.line(x + face * x1, y + y1, x + face * x2, y + y2, width, tint);
    this.ellipse(x, y + 3, 74, 7, '#7b8177');
    // Orange cab, diagonal route colours, and open white passenger compartment.
    part(-72, -45, 59, 39, '#eb4b1f');
    part(-69, -50, 50, 8, '#f25c23');
    part(-70, -21, 60, 17, '#df3d1c');
    part(-65, -42, 30, 21, '#273f44');
    part(-61, -39, 21, 15, '#98b9ad');
    edge(-66, -22, -35, -45, 3, '#d5ded2');
    part(-72, -16, 5, 6, '#eee7cf');
    part(-16, -25, 86, 21, '#eee9d9');
    part(-11, -23, 78, 16, '#f9f8ed');
    part(-20, -55, 89, 7, '#f5f2e7');
    part(-17, -49, 4, 26, '#eeeae0');
    part(25, -49, 4, 26, '#d6d6cc');
    part(65, -48, 4, 26, '#eeeae0');
    part(-13, -47, 78, 21, '#9bb5ad');
    part(-8, -38, 67, 3, '#677d76');
    part(-8, -34, 3, 10, '#64746f');
    part(48, -34, 3, 10, '#64746f');
    part(-24, -45, 10, 30, '#fff6db');
    edge(-30, -43, -18, -16, 7, '#f6f1e7');
    edge(-26, -42, -13, -16, 9, '#f2b51e');
    part(-16, -15, 83, 4, '#dd5526');
    part(67, -34, 4, 27, '#e5e6db');
    part(-66, -5, 19, 5, '#39434a');
    part(43, -5, 18, 5, '#39434a');
    for (const wheelX of [-50, 51]) {
      this.ellipse(x + face * wheelX, y + 1, 10, 10, '#263038');
      this.ellipse(x + face * wheelX, y + 1, 5, 5, '#c6cbc8');
    }
    this.text(x + face * 37, y - 17, 'le bus', 10, '#d64c24');
  }

  bird(bird) {
    const x = bird.x - this.cameraX, y = bird.y + Math.sin(this.tick * .12 + bird.phase) * 3;
    if (x < -30 || x > WIDTH + 30) return;
    const wing = Math.sin(this.tick * .4 + bird.phase) * 7;
    this.line(x - 2, y, x - 15, y - 4 - wing, 4, '#4b5360');
    this.line(x + 2, y, x + 15, y - 4 - wing, 4, '#4b5360');
    this.ellipse(x, y, 7, 4, '#65707a');
    this.rect(x - 8, y + 2, 3, 2, '#d4a674');
  }

  streetCellist() {
    const x = Math.round(315 - this.cameraX * .73);
    const y = 316;
    if (x < -65 || x > WIDTH + 65) return;
    const playing = this.scene.audio.isPlaying;
    const bow = playing ? Math.sin(this.tick * .12) * 11 : 0;
    this.ellipse(x + 7, y + 3, 31, 5, '#828a75');
    this.rect(x - 21, y - 73, 42, 44, '#6d5853');
    this.rect(x - 4, y - 79, 10, 13, '#c99675');
    this.ellipse(x + 18, y - 42, 18, 27, '#74402d');
    this.rect(x - 15, y - 22, 24, 5, '#695a4d');
    this.rect(x - 11, y - 17, 3, 17, '#695a4d');
    this.rect(x + 5, y - 17, 3, 17, '#695a4d');
    this.rect(x - 18, y - 35, 10, 32, '#3c4656');
    this.rect(x - 1, y - 35, 10, 32, '#3c4656');
    this.rect(x - 20, y - 4, 14, 4, '#272b36');
    this.rect(x - 2, y - 4, 14, 4, '#272b36');
    this.rect(x - 19, y - 72, 36, 39, '#7b625b');
    this.rect(x - 13, y - 68, 23, 31, '#a7836c');
    this.rect(x - 9, y - 98, 21, 26, '#c99675');
    this.rect(x - 12, y - 102, 27, 9, '#4b403c');
    this.rect(x - 11, y - 96, 5, 15, '#4b403c');
    this.rect(x + 7, y - 85, 3, 3, '#2f3035');
    this.rect(x + 15, y - 93, 5, 43, '#a96038');
    this.rect(x + 16, y - 105, 4, 13, '#744027');
    this.ellipse(x + 18, y - 42, 15, 24, '#8e472d');
    this.ellipse(x + 18, y - 47, 11, 12, '#a85e38');
    this.ellipse(x + 18, y - 29, 11, 12, '#a85e38');
    this.rect(x + 16, y - 87, 4, 58, '#472f2b');
    this.rect(x + 12, y - 45, 12, 3, '#d6b17e');
    this.rect(x + 16, y - 19, 4, 17, '#604332');
    this.line(x + 3, y - 62, x + 17, y - 56, 8, '#a7836c');
    this.line(x + 17, y - 56, x + 22, y - 52, 5, '#c99675');
    this.line(x - 17, y - 64, x - 7, y - 53, 8, '#7b625b');
    this.line(x - 7, y - 53, x + 4 + bow, y - 48, 5, '#c99675');
    this.line(x - 9 + bow, y - 49, x + 47 + bow, y - 57, 2, '#eee1c5');
    this.rect(x + 44 + bow, y - 60, 4, 7, '#755a42');
    if (playing) this.text(x + 44, y - 107 + Math.sin(this.tick * .08) * 4, '♪', 20, '#415e64');
  }
}
