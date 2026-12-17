import Phaser from 'phaser';
import BrawlScene from './game/BrawlScene.js';
import { WIDTH, HEIGHT } from './game/model.js';
import versionText from '../VERSION?raw';

document.getElementById('version').textContent = `VERSION ${versionText.trim()}`;

const movementHints = [...document.querySelectorAll('[data-move-code]')];

async function updateMovementHints() {
  if (!navigator.keyboard?.getLayoutMap) return;
  try {
    const layout = await navigator.keyboard.getLayoutMap();
    for (const hint of movementHints) {
      const key = layout.get(hint.dataset.moveCode);
      if (key) hint.textContent = key.toLocaleUpperCase();
    }
  } catch {
    // The fallback labels show both common layouts.
  }
}

window.addEventListener('keydown', (event) => {
  const hint = movementHints.find(item => item.dataset.moveCode === event.code);
  if (hint && event.key.length === 1) hint.textContent = event.key.toLocaleUpperCase();
});

updateMovementHints();
navigator.keyboard?.addEventListener?.('layoutchange', updateMovementHints);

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
