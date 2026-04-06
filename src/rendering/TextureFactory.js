// src/rendering/TextureFactory.js
// Factory Pattern: criacao centralizada de texturas do jogo.

export class TextureFactory {
  static create(scene) {
    const g = scene.add.graphics();

    TextureFactory._createPlatform(g);
    TextureFactory._createHero(g);
    TextureFactory._createBrick(g);
    TextureFactory._createBrickVariant(g);
    TextureFactory._createWindowBrick(g);
    TextureFactory._createGroundTile(g);

    g.destroy();
  }

  static _createPlatform(g) {
    const w = 120, h = 32;
    const brickW = 18, brickH = 16;
    const rows = Math.ceil(h / brickH);
    const cols = Math.ceil(w / brickW);

    // Base fill
    g.fillStyle(0x5c4478, 1);
    g.fillRect(0, 0, w, h);

    // Brick grid matching tower brick size (18px wide)
    for (let row = 0; row < rows; row++) {
      const offset = (row % 2 === 0) ? 0 : 9;
      for (let col = -1; col <= cols; col++) {
        const bx = col * brickW + offset;
        const by = row * brickH;
        if (bx + brickW <= 0 || bx >= w) continue;
        const x0 = Math.max(bx, 0);
        const x1 = Math.min(bx + brickW, w);
        const y0 = Math.max(by, 0);
        const y1 = Math.min(by + brickH, h);
        const shade = ((row + col) % 2 === 0) ? 0x6d4d84 : 0x5a3e72;
        g.fillStyle(shade, 1);
        g.fillRect(x0 + 1, y0 + 1, (x1 - x0) - 2, (y1 - y0) - 2);
      }
    }

    // Top edge highlight
    g.fillStyle(0x8d6da4, 0.6);
    g.fillRect(0, 0, w, 3);

    // Bottom shadow
    g.fillStyle(0x2d1e3f, 0.8);
    g.fillRect(0, h - 3, w, 3);

    // Gold trim on top
    g.fillStyle(0xd9a441, 0.5);
    g.fillRect(3, 0, w - 6, 2);

    g.generateTexture("towerPlatform", w, h);
    g.clear();
  }

  static _createHero(g) {
    // Body outline
    g.fillStyle(0x111111, 1);
    g.fillRect(0, 0, 28, 34);

    // Hair/head
    g.fillStyle(0xd8b47c, 1);
    g.fillRect(4, 2, 20, 10);

    // Eyes
    g.fillStyle(0x222222, 1);
    g.fillRect(8, 5, 3, 3);
    g.fillRect(16, 5, 3, 3);
    // Eye shine
    g.fillStyle(0xffffff, 1);
    g.fillRect(9, 5, 1, 1);
    g.fillRect(17, 5, 1, 1);

    // Body/tunic - deep red
    g.fillStyle(0x8a2d2d, 1);
    g.fillRect(4, 14, 20, 14);

    // Belt
    g.fillStyle(0xd9a441, 1);
    g.fillRect(4, 18, 20, 3);
    g.fillStyle(0xf7d77f, 1);
    g.fillRect(12, 18, 4, 3);

    // Instrument/lute on back
    g.fillStyle(0x7a5b2d, 1);
    g.fillRect(20, 10, 6, 12);
    g.fillStyle(0xb8923a, 1);
    g.fillRect(21, 11, 4, 10);

    // Boots
    g.fillStyle(0x3d2518, 1);
    g.fillRect(4, 28, 8, 6);
    g.fillRect(16, 28, 8, 6);

    g.generateTexture("hero", 28, 34);
    g.clear();
  }

  static _createBrick(g) {
    g.fillStyle(0x4d355f, 1);
    g.fillRect(0, 0, 18, 18);
    g.fillStyle(0x6d4d84, 1);
    g.fillRect(1, 1, 16, 16);
    // Highlight on top-left
    g.fillStyle(0x7d5d94, 0.5);
    g.fillRect(1, 1, 16, 2);
    g.fillRect(1, 1, 2, 16);
    // Shadow on bottom-right
    g.fillStyle(0x3a2548, 0.6);
    g.fillRect(1, 15, 16, 2);
    g.fillRect(15, 1, 2, 16);
    g.generateTexture("brick", 18, 18);
    g.clear();
  }

  static _createBrickVariant(g) {
    // Slightly different brick for variety
    g.fillStyle(0x3f2d50, 1);
    g.fillRect(0, 0, 18, 18);
    g.fillStyle(0x5d4574, 1);
    g.fillRect(1, 1, 16, 16);
    // Moss/age spots
    g.fillStyle(0x3a5540, 0.3);
    g.fillRect(3, 12, 4, 4);
    g.fillRect(11, 2, 3, 3);
    // Highlight
    g.fillStyle(0x6d5584, 0.4);
    g.fillRect(1, 1, 16, 2);
    g.generateTexture("brickAlt", 18, 18);
    g.clear();
  }

  static _createWindowBrick(g) {
    const ww = 36, wh = 52;

    // Outer stone frame — thick medieval masonry
    g.fillStyle(0x3a254d, 1);
    g.fillRect(0, 0, ww, wh);

    // Frame bevel — highlight top-left
    g.fillStyle(0x6d4d84, 0.6);
    g.fillRect(0, 0, ww, 3);
    g.fillRect(0, 0, 3, wh);

    // Frame bevel — shadow bottom-right
    g.fillStyle(0x1a0f25, 0.7);
    g.fillRect(0, wh - 3, ww, 3);
    g.fillRect(ww - 3, 0, 3, wh);

    // Inner stone step (recessed frame)
    g.fillStyle(0x4d355f, 1);
    g.fillRect(4, 4, ww - 8, wh - 8);

    // Gothic arch opening — tall pointed shape built with rects
    // Main opening
    g.fillStyle(0x06030d, 1);
    g.fillRect(7, 12, ww - 14, wh - 20);
    // Arch shoulders
    g.fillRect(8, 8, ww - 16, 4);
    // Arch peak (pointed)
    g.fillRect(10, 5, ww - 20, 3);
    g.fillRect(12, 3, ww - 24, 2);
    g.fillRect(14, 1, ww - 28, 2);
    // Extra pixel for the tip
    g.fillRect(16, 0, 4, 1);

    // Stone sill at bottom — thick ledge
    g.fillStyle(0x5a4070, 1);
    g.fillRect(3, wh - 10, ww - 6, 5);
    g.fillStyle(0x7d5d94, 0.5);
    g.fillRect(3, wh - 10, ww - 6, 2);

    // Keystone at arch peak
    g.fillStyle(0x6d4d84, 1);
    g.fillRect(15, 0, 6, 6);
    g.fillStyle(0x7d5d94, 0.5);
    g.fillRect(15, 0, 6, 2);

    // Warm glow from inside (layered, deeper in center)
    g.fillStyle(0xf7c96a, 0.12);
    g.fillRect(8, 9, ww - 16, wh - 19);
    g.fillStyle(0xf7c96a, 0.22);
    g.fillRect(10, 14, ww - 20, wh - 28);
    g.fillStyle(0xf7c96a, 0.35);
    g.fillRect(12, 18, ww - 24, 14);

    // Iron bar (vertical center)
    g.fillStyle(0x2d1e3f, 0.9);
    g.fillRect(ww / 2 - 1, 6, 2, wh - 16);

    g.generateTexture("windowBrick", ww, wh);
    g.clear();
  }

  static _createGroundTile(g) {
    // Cobblestone ground tile
    g.fillStyle(0x2a1d34, 1);
    g.fillRect(0, 0, 24, 24);
    // Stones
    g.fillStyle(0x352842, 1);
    g.fillRect(1, 1, 10, 10);
    g.fillRect(13, 1, 10, 10);
    g.fillRect(1, 13, 10, 10);
    g.fillRect(13, 13, 10, 10);
    // Highlights
    g.fillStyle(0x403050, 0.5);
    g.fillRect(1, 1, 10, 2);
    g.fillRect(13, 1, 10, 2);
    g.fillRect(1, 13, 10, 2);
    g.fillRect(13, 13, 10, 2);
    g.generateTexture("groundTile", 24, 24);
    g.clear();
  }
}
