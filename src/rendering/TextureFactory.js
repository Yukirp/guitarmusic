// src/rendering/TextureFactory.js
// Factory Pattern: criacao centralizada de texturas do jogo.

export class TextureFactory {
  static create(scene) {
    const g = scene.add.graphics();

    TextureFactory._createPlatform(g);
    TextureFactory._createHero(g);
    TextureFactory._createBrick(g);

    g.destroy();
  }

  static _createPlatform(g) {
    g.fillStyle(0x8c6a2f, 1);
    g.fillRect(0, 0, 140, 28);
    g.fillStyle(0x6f4f20, 1);
    g.fillRect(0, 20, 140, 8);
    g.lineStyle(2, 0xd3b36b, 0.9);
    g.strokeRect(1, 1, 138, 26);
    g.generateTexture("towerPlatform", 140, 28);
    g.clear();
  }

  static _createHero(g) {
    g.fillStyle(0x111111, 1);
    g.fillRect(0, 0, 28, 34);
    g.fillStyle(0xd8b47c, 1);
    g.fillRect(4, 4, 20, 10);
    g.fillStyle(0x8a2d2d, 1);
    g.fillRect(4, 14, 20, 18);
    g.fillStyle(0xf5e8c8, 1);
    g.fillRect(10, 20, 8, 8);
    g.generateTexture("hero", 28, 34);
    g.clear();
  }

  static _createBrick(g) {
    g.fillStyle(0x4d355f, 1);
    g.fillRect(0, 0, 18, 18);
    g.fillStyle(0x6d4d84, 1);
    g.fillRect(2, 2, 14, 14);
    g.generateTexture("brick", 18, 18);
    g.clear();
  }
}
