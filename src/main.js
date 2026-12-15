import Phaser from 'phaser';
import BrawlScene from './game/BrawlScene.js';
import { WIDTH, HEIGHT } from './game/model.js';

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
