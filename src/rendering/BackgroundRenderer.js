// src/rendering/BackgroundRenderer.js
// Renderizacao do cenario: fundo, lua, estrelas, torre.

import { CAMERA } from "../config/constants.js";

export class BackgroundRenderer {
  static render(scene, worldTop, groundY, baseX) {
    BackgroundRenderer._renderSky(scene, worldTop, groundY);
    BackgroundRenderer._renderMoon(scene, worldTop);
    BackgroundRenderer._renderStars(scene, worldTop);
    BackgroundRenderer._renderTowerBackdrop(scene, worldTop, groundY, baseX);
    BackgroundRenderer._renderGround(scene, groundY);
  }

  static _renderSky(scene, worldTop, groundY) {
    scene.add
      .rectangle(
        scene.scale.width / 2,
        worldTop + 40,
        scene.scale.width,
        groundY - worldTop + 500,
        0x120d1c
      )
      .setDepth(-20);
  }

  static _renderMoon(scene, worldTop) {
    const moon = scene.add.circle(scene.scale.width - 130, worldTop + 140, 48, 0xf4db9f);
    moon.setDepth(-15);
    moon.setScrollFactor(CAMERA.parallaxMoon);
  }

  static _renderStars(scene, worldTop) {
    for (let i = 0; i < 95; i += 1) {
      const x = 30 + ((i * 97) % (scene.scale.width - 60));
      const y = worldTop + 20 + ((i * 43) % 2100);
      const star = scene.add.rectangle(x, y, 2, 2, 0xf6efcc, 0.65);
      star.setDepth(-18);
      star.setScrollFactor(CAMERA.parallaxStars);
    }
  }

  static _renderTowerBackdrop(scene, worldTop, groundY, baseX) {
    const towerHeight = groundY - worldTop + 320;

    scene.add
      .rectangle(baseX, groundY - towerHeight / 2 + 130, 420, towerHeight, 0x241733)
      .setDepth(-12);

    for (let y = groundY - 40; y > worldTop + 20; y -= 36) {
      for (let x = baseX - 180; x <= baseX + 170; x += 18) {
        scene.add.image(x, y, "brick").setDepth(-10).setAlpha(0.82);
      }
    }

    for (let y = groundY - 70; y > worldTop + 80; y -= 110) {
      scene.add.rectangle(baseX - 110, y, 10, 16, 0xf7c96a, 0.8).setDepth(-8);
      scene.add.rectangle(baseX + 110, y + 25, 10, 16, 0xf7c96a, 0.8).setDepth(-8);
    }
  }

  static _renderGround(scene, groundY) {
    scene.add
      .rectangle(scene.scale.width / 2, groundY + 28, scene.scale.width + 100, 80, 0x221728)
      .setDepth(-5);
  }
}
