const keyMap = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  KeyJ: 'attack', Space: 'attack', KeyK: 'jump', Enter: 'start',
};

export class GameInput {
  constructor(scene) {
    this.scene = scene;
    this.held = new Set();
  }

  bind() {
    const { scene, held } = this;
    scene.input.keyboard.on('keydown', (event) => {
      const key = keyMap[event.code];
      if (!key) return;
      event.preventDefault();
      if (!held.has(key)) {
        if (key === 'attack' || key === 'start') scene.punch();
        if (key === 'jump') scene.jump();
      }
      held.add(key);
    });
    scene.input.keyboard.on('keyup', (event) => {
      const key = keyMap[event.code];
      if (key) held.delete(key);
    });
    window.addEventListener('blur', () => held.clear());
    scene.input.on('pointerdown', () => { if (scene.mode !== 'playing') scene.startGame(); });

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
          if (key === 'attack') scene.punch();
          if (key === 'jump') scene.jump();
        }
        held.add(key);
      });
      button.addEventListener('pointerup', release);
      button.addEventListener('pointercancel', release);
    }
  }

  direction() {
    return {
      x: Number(this.held.has('right')) - Number(this.held.has('left')),
      y: Number(this.held.has('down')) - Number(this.held.has('up')),
    };
  }
}
