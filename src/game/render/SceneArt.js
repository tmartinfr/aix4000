export class SceneArt {
  constructor(scene) { this.scene = scene; }
  get cameraX() { return this.scene.cameraX; }
  get tick() { return this.scene.tick; }
  get victoryTime() { return this.scene.victoryTime; }
  rect(...args) { this.scene.rect(...args); }
  ellipse(...args) { this.scene.ellipse(...args); }
  diamond(...args) { this.scene.diamond(...args); }
  line(...args) { this.scene.line(...args); }
  text(...args) { this.scene.text(...args); }
}
