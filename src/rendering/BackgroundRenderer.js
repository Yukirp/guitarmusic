// src/rendering/BackgroundRenderer.js
// Renderizacao do cenario: fundo dinamico pixel art, lua, estrelas, torre.

import { CAMERA } from "../config/constants.js";

export class BackgroundRenderer {
  static render(scene, worldTop, groundY, baseX) {
    BackgroundRenderer._renderSky(scene, worldTop, groundY);
    BackgroundRenderer._renderDistantMountains(scene, worldTop, groundY);
    BackgroundRenderer._renderStars(scene, worldTop, groundY);
    BackgroundRenderer._renderMoon(scene, worldTop);
    BackgroundRenderer._renderClouds(scene, worldTop);
    BackgroundRenderer._renderTowerBackdrop(scene, worldTop, groundY, baseX);
    BackgroundRenderer._renderGround(scene, groundY, baseX);
    BackgroundRenderer._renderFireflies(scene, worldTop, groundY);
    BackgroundRenderer._renderTwinklingStars(scene, worldTop, groundY);
  }

  // ── Sky gradient (layered bands for pixel art feel) ──
  static _renderSky(scene, worldTop, groundY) {
    const w = scene.scale.width;
    const totalH = groundY - worldTop + 500;
    const bands = [
      { color: 0x060311, pct: 0.0 },
      { color: 0x0a0618, pct: 0.15 },
      { color: 0x100b22, pct: 0.3 },
      { color: 0x150e2d, pct: 0.5 },
      { color: 0x1a1238, pct: 0.65 },
      { color: 0x1e1540, pct: 0.8 },
      { color: 0x1a1035, pct: 0.92 },
      { color: 0x120d1c, pct: 1.0 },
    ];

    for (let i = 0; i < bands.length - 1; i++) {
      const y0 = worldTop + 40 + bands[i].pct * totalH;
      const y1 = worldTop + 40 + bands[i + 1].pct * totalH;
      const h = y1 - y0;
      scene.add
        .rectangle(w / 2, y0 + h / 2, w, h, bands[i].color)
        .setDepth(-25);
    }
  }

  // ── Distant mountain silhouettes ──
  static _renderDistantMountains(scene, worldTop, groundY) {
    const w = scene.scale.width;
    const horizonY = groundY - 60;

    // Far mountains (darker, smaller)
    const farPeaks = [
      { x: 60, h: 180 }, { x: 180, h: 240 }, { x: 320, h: 160 },
      { x: 480, h: 280 }, { x: 600, h: 200 }, { x: 740, h: 260 },
      { x: 880, h: 190 }, { x: 960, h: 220 },
    ];
    for (const peak of farPeaks) {
      const m = scene.add.triangle(
        peak.x, horizonY,
        0, 0,
        -peak.h * 0.7, peak.h,
        peak.h * 0.7, peak.h,
        0x0e0920, 0.6
      );
      m.setOrigin(0.5, 1).setDepth(-23).setScrollFactor(0.05);
    }

    // Near mountains (slightly lighter)
    const nearPeaks = [
      { x: 100, h: 120 }, { x: 300, h: 150 }, { x: 520, h: 100 },
      { x: 700, h: 170 }, { x: 850, h: 130 },
    ];
    for (const peak of nearPeaks) {
      const m = scene.add.triangle(
        peak.x, horizonY + 20,
        0, 0,
        -peak.h * 0.8, peak.h,
        peak.h * 0.8, peak.h,
        0x14102a, 0.5
      );
      m.setOrigin(0.5, 1).setDepth(-22).setScrollFactor(0.08);
    }
  }

  // ── Stars (static scattered, pixel-perfect) ──
  static _renderStars(scene, worldTop, groundY) {
    const w = scene.scale.width;
    // Large stars
    for (let i = 0; i < 40; i++) {
      const x = 20 + ((i * 97 + 13) % (w - 40));
      const y = worldTop + 30 + ((i * 43 + 7) % 1200);
      const size = (i % 5 === 0) ? 3 : 2;
      const alpha = 0.4 + (i % 4) * 0.15;
      const star = scene.add.rectangle(x, y, size, size, 0xf6efcc, alpha);
      star.setDepth(-20).setScrollFactor(CAMERA.parallaxStars);
    }

    // Tiny dim stars (more numerous)
    for (let i = 0; i < 80; i++) {
      const x = 10 + ((i * 71 + 31) % (w - 20));
      const y = worldTop + 20 + ((i * 59 + 17) % 1800);
      const alpha = 0.15 + (i % 3) * 0.1;
      const color = (i % 7 === 0) ? 0xaab8dd : 0xf6efcc;
      const star = scene.add.rectangle(x, y, 1, 1, color, alpha);
      star.setDepth(-20).setScrollFactor(CAMERA.parallaxStars);
    }
  }

  // ── Moon with craters and glow ──
  static _renderMoon(scene, worldTop) {
    const mx = scene.scale.width - 130;
    const my = worldTop + 140;

    // Outer glow layers
    const glowSizes = [90, 72, 60];
    const glowAlphas = [0.03, 0.06, 0.1];
    for (let i = 0; i < glowSizes.length; i++) {
      const glow = scene.add.circle(mx, my, glowSizes[i], 0xf4db9f, glowAlphas[i]);
      glow.setDepth(-16).setScrollFactor(CAMERA.parallaxMoon);
    }

    // Moon body
    const moon = scene.add.circle(mx, my, 48, 0xf4db9f);
    moon.setDepth(-15).setScrollFactor(CAMERA.parallaxMoon);

    // Darker edge (simulate sphere shading)
    const shadow = scene.add.circle(mx + 8, my - 4, 46, 0xe8c87a, 0.3);
    shadow.setDepth(-14.9).setScrollFactor(CAMERA.parallaxMoon);

    // Craters (darker spots)
    const craters = [
      { dx: -12, dy: -8, r: 8 }, { dx: 10, dy: 12, r: 6 },
      { dx: -5, dy: 15, r: 5 }, { dx: 18, dy: -5, r: 4 },
      { dx: -18, dy: 5, r: 3 },
    ];
    for (const c of craters) {
      const crater = scene.add.circle(mx + c.dx, my + c.dy, c.r, 0xdfc480, 0.4);
      crater.setDepth(-14.8).setScrollFactor(CAMERA.parallaxMoon);
    }

    // Gentle pulsing glow
    const pulseGlow = scene.add.circle(mx, my, 56, 0xf4db9f, 0.05);
    pulseGlow.setDepth(-16.5).setScrollFactor(CAMERA.parallaxMoon);
    scene.tweens.add({
      targets: pulseGlow,
      alpha: { from: 0.03, to: 0.1 },
      scaleX: { from: 1, to: 1.15 },
      scaleY: { from: 1, to: 1.15 },
      yoyo: true,
      repeat: -1,
      duration: 3000,
      ease: "Sine.InOut",
    });
  }

  // ── Drifting clouds ──
  static _renderClouds(scene, worldTop) {
    const w = scene.scale.width;
    const cloudConfigs = [
      { x: 100, y: worldTop + 200, w: 80, speed: 8000 },
      { x: 400, y: worldTop + 320, w: 60, speed: 12000 },
      { x: 700, y: worldTop + 150, w: 100, speed: 10000 },
      { x: 250, y: worldTop + 500, w: 50, speed: 15000 },
    ];

    for (const cfg of cloudConfigs) {
      // Each cloud is a cluster of small rectangles (pixel art style)
      const container = scene.add.container(cfg.x, cfg.y);
      const rects = [
        { dx: 0, dy: 0, w: cfg.w, h: 6 },
        { dx: -cfg.w * 0.2, dy: -4, w: cfg.w * 0.6, h: 4 },
        { dx: cfg.w * 0.15, dy: -6, w: cfg.w * 0.4, h: 4 },
        { dx: cfg.w * 0.1, dy: 6, w: cfg.w * 0.5, h: 4 },
      ];
      for (const r of rects) {
        const rect = scene.add.rectangle(r.dx, r.dy, r.w, r.h, 0x2a1f44, 0.15);
        container.add(rect);
      }
      container.setDepth(-19).setAlpha(0.4);

      // Slow drift animation
      scene.tweens.add({
        targets: container,
        x: cfg.x + Phaser.Math.Between(60, 120),
        duration: cfg.speed,
        yoyo: true,
        repeat: -1,
        ease: "Sine.InOut",
      });
    }
  }

  // ── Tower backdrop (enhanced with windows and detail) ──
  static _renderTowerBackdrop(scene, worldTop, groundY, baseX) {
    const towerTop = worldTop - 40;
    const towerHeight = groundY - towerTop;
    const towerCenterY = towerTop + towerHeight / 2;

    // Tower shadow on the background (depth illusion)
    scene.add
      .rectangle(baseX + 8, towerCenterY + 4, 430, towerHeight, 0x0a0612, 0.3)
      .setDepth(-13);

    // Tower body — from top to groundY
    scene.add
      .rectangle(baseX, towerCenterY, 420, towerHeight, 0x241733)
      .setDepth(-12);

    // Bricks with alternating textures — fill entire tower
    let brickRow = 0;
    for (let y = groundY; y > towerTop; y -= 18) {
      const offset = (brickRow % 2 === 0) ? 0 : 9;
      for (let x = baseX - 190; x <= baseX + 180; x += 18) {
        const tex = ((brickRow + Math.floor(x / 18)) % 5 === 0) ? "brickAlt" : "brick";
        scene.add.image(x + offset, y, tex).setDepth(-10).setAlpha(0.82);
      }
      brickRow++;
    }

    // Windows — placed between platform positions to avoid overlap
    // Platforms sit at groundY - (i+1)*118, so windows go at midpoints
    const platGap = 118;
    const platCount = 18;
    const platformYs = new Set();
    for (let i = 0; i < platCount; i++) {
      platformYs.add(groundY - (i + 1) * platGap);
    }

    // Place windows at midpoints between every other pair of platforms
    for (let i = 0; i < platCount - 1; i += 2) {
      const y1 = groundY - (i + 1) * platGap;
      const y2 = groundY - (i + 2) * platGap;
      const wy = Math.round((y1 + y2) / 2);
      if (wy < worldTop + 80) break;

      const side = (i % 4 < 2) ? -1 : 1;
      const wx = baseX + side * Phaser.Math.Between(30, 55);

      const win = scene.add.image(wx, wy, "windowBrick").setDepth(-8).setAlpha(0.92);
      win.setScale(1.2);

      // Warm glow spilling out
      const glow = scene.add.circle(wx, wy + 4, 28, 0xf7c96a, 0.05).setDepth(-7.5);
      scene.tweens.add({
        targets: glow,
        alpha: { from: 0.03, to: 0.1 },
        scaleX: { from: 0.9, to: 1.4 },
        scaleY: { from: 0.9, to: 1.4 },
        yoyo: true,
        repeat: -1,
        duration: Phaser.Math.Between(2000, 4000),
        delay: Phaser.Math.Between(0, 1500),
        ease: "Sine.InOut",
      });
    }

    // Torches (gold glow with animation)
    for (let y = groundY - 70; y > worldTop + 80; y -= 110) {
      BackgroundRenderer._createTorch(scene, baseX - 130, y);
      BackgroundRenderer._createTorch(scene, baseX + 130, y + 25);
    }

    // Tower top crenellations
    const topY = worldTop + 20;
    for (let x = baseX - 190; x <= baseX + 180; x += 36) {
      scene.add
        .rectangle(x, topY - 10, 18, 24, 0x3a254d)
        .setDepth(-9);
    }
  }

  static _createTorch(scene, x, y) {
    // Torch bracket
    scene.add.rectangle(x, y + 4, 4, 14, 0x7a5b2d).setDepth(-7);

    // Flame base
    const flame = scene.add.rectangle(x, y - 4, 6, 8, 0xf7c96a, 0.9).setDepth(-6);

    // Flame tip
    const tip = scene.add.rectangle(x, y - 10, 4, 6, 0xff9944, 0.7).setDepth(-6);

    // Animated flicker
    scene.tweens.add({
      targets: [flame, tip],
      alpha: { from: 0.6, to: 1 },
      scaleX: { from: 0.8, to: 1.2 },
      scaleY: { from: 0.9, to: 1.3 },
      yoyo: true,
      repeat: -1,
      duration: Phaser.Math.Between(200, 400),
      ease: "Sine.InOut",
    });

    // Glow around torch
    const glow = scene.add.circle(x, y - 2, 20, 0xf7c96a, 0.06).setDepth(-7);
    scene.tweens.add({
      targets: glow,
      alpha: { from: 0.03, to: 0.09 },
      scaleX: { from: 0.9, to: 1.2 },
      scaleY: { from: 0.9, to: 1.2 },
      yoyo: true,
      repeat: -1,
      duration: Phaser.Math.Between(300, 500),
      ease: "Sine.InOut",
    });
  }

  // ── Ground flush with bottom of display ──
  static _renderGround(scene, groundY, baseX) {
    const w = scene.scale.width;

    // Ground slab — flush with the very bottom
    scene.add
      .rectangle(w / 2, groundY, w + 100, 40, 0x221728)
      .setDepth(-5);

    // Ground tiles on the slab
    for (let x = -12; x < w + 24; x += 24) {
      scene.add.image(x, groundY - 6, "groundTile").setDepth(-4).setAlpha(0.6);
    }

    // Grass tufts outside tower
    const grassColor = 0x2d4a2f;
    for (let x = 20; x < w; x += Phaser.Math.Between(25, 50)) {
      if (Math.abs(x - baseX) < 220) continue;
      const h = Phaser.Math.Between(4, 8);
      scene.add
        .rectangle(x, groundY - 18 - h / 2, 2, h, grassColor, 0.5)
        .setDepth(-3);
    }
  }

  // ── Floating fireflies ──
  static _renderFireflies(scene, worldTop, groundY) {
    const w = scene.scale.width;

    scene.time.addEvent({
      delay: 1200,
      loop: true,
      callback: () => {
        const x = Phaser.Math.Between(30, w - 30);
        const y = Phaser.Math.Between(worldTop + 200, groundY - 40);
        const firefly = scene.add.circle(x, y, 2, 0xd9e866, 0).setDepth(-2);

        scene.tweens.add({
          targets: firefly,
          alpha: { from: 0, to: 0.6 },
          x: x + Phaser.Math.Between(-30, 30),
          y: y + Phaser.Math.Between(-40, -10),
          duration: 2000,
          yoyo: true,
          ease: "Sine.InOut",
          onComplete: () => firefly.destroy(),
        });
      },
    });
  }

  // ── Twinkling star animations ──
  static _renderTwinklingStars(scene, worldTop, groundY) {
    const w = scene.scale.width;

    scene.time.addEvent({
      delay: 800,
      loop: true,
      callback: () => {
        const x = Phaser.Math.Between(20, w - 20);
        const y = Phaser.Math.Between(worldTop + 30, worldTop + 900);
        const color = Phaser.Math.RND.pick([0xf6efcc, 0xaab8dd, 0xddccff]);
        const star = scene.add.rectangle(x, y, 3, 3, color, 0)
          .setDepth(-19)
          .setScrollFactor(CAMERA.parallaxStars);

        scene.tweens.add({
          targets: star,
          alpha: { from: 0, to: 0.8 },
          scaleX: { from: 0.5, to: 1.2 },
          scaleY: { from: 0.5, to: 1.2 },
          duration: 600,
          yoyo: true,
          ease: "Sine.InOut",
          onComplete: () => star.destroy(),
        });
      },
    });
  }
}
