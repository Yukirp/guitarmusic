// src/rendering/ParticleEffects.js
// Sistema de particulas e efeitos visuais especiais.

export class ParticleEffects {
  constructor(scene) {
    this.scene = scene;
    this._createTextures();
  }

  _createTextures() {
    const g = this.scene.add.graphics();

    // Spark (small bright dot)
    g.fillStyle(0xffffff, 1);
    g.fillCircle(4, 4, 4);
    g.generateTexture("fx_spark", 8, 8);
    g.clear();

    // Gold particle
    g.fillStyle(0xd9a441, 1);
    g.fillCircle(3, 3, 3);
    g.generateTexture("fx_gold", 6, 6);
    g.clear();

    // Star particle
    g.fillStyle(0xf7d77f, 1);
    g.fillRect(2, 0, 2, 6);
    g.fillRect(0, 2, 6, 2);
    g.generateTexture("fx_star", 6, 6);
    g.clear();

    // Ring particle (hollow circle)
    g.lineStyle(2, 0xd9a441, 1);
    g.strokeCircle(8, 8, 7);
    g.generateTexture("fx_ring", 16, 16);
    g.clear();

    // Confetti rectangle
    g.fillStyle(0xff6b6b, 1);
    g.fillRect(0, 0, 8, 4);
    g.generateTexture("fx_confetti_red", 8, 4);
    g.clear();

    g.fillStyle(0x6bffb8, 1);
    g.fillRect(0, 0, 8, 4);
    g.generateTexture("fx_confetti_green", 8, 4);
    g.clear();

    g.fillStyle(0xd9a441, 1);
    g.fillRect(0, 0, 8, 4);
    g.generateTexture("fx_confetti_gold", 8, 4);
    g.clear();

    g.fillStyle(0x7b6bff, 1);
    g.fillRect(0, 0, 8, 4);
    g.generateTexture("fx_confetti_purple", 8, 4);
    g.clear();

    // Dust puff
    g.fillStyle(0xb8a882, 1);
    g.fillCircle(5, 5, 5);
    g.generateTexture("fx_dust", 10, 10);
    g.clear();

    // Shockwave ring (larger)
    g.lineStyle(3, 0xd9a441, 0.8);
    g.strokeCircle(16, 16, 14);
    g.generateTexture("fx_shockwave", 32, 32);
    g.clear();

    g.destroy();
  }

  // ── Landing burst when player lands on platform ──
  landingBurst(x, y) {
    const scene = this.scene;

    // Dust puffs
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const dist = Phaser.Math.Between(12, 30);
      const dust = scene.add.image(x, y, "fx_dust").setDepth(15).setAlpha(0.7).setScale(0.4);
      scene.tweens.add({
        targets: dust,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * (dist * 0.4) - Phaser.Math.Between(5, 15),
        alpha: 0,
        scaleX: 0.8,
        scaleY: 0.6,
        duration: 350,
        ease: "Quad.Out",
        onComplete: () => dust.destroy(),
      });
    }

    // Gold sparks upward
    for (let i = 0; i < 6; i++) {
      const spark = scene.add.image(x + Phaser.Math.Between(-20, 20), y, "fx_gold")
        .setDepth(16).setAlpha(1).setScale(0.5);
      scene.tweens.add({
        targets: spark,
        y: y - Phaser.Math.Between(30, 70),
        x: spark.x + Phaser.Math.Between(-15, 15),
        alpha: 0,
        scale: 0.1,
        duration: Phaser.Math.Between(300, 500),
        ease: "Quad.Out",
        onComplete: () => spark.destroy(),
      });
    }

    // Shockwave ring
    const ring = scene.add.image(x, y, "fx_shockwave").setDepth(14).setAlpha(0.6).setScale(0.3);
    scene.tweens.add({
      targets: ring,
      scale: 2.5,
      alpha: 0,
      duration: 400,
      ease: "Quad.Out",
      onComplete: () => ring.destroy(),
    });
  }

  // ── Sparkle trail during jump ──
  jumpTrail(sprite, duration) {
    const scene = this.scene;
    const interval = 40;
    let elapsed = 0;

    const timer = scene.time.addEvent({
      delay: interval,
      repeat: Math.floor(duration / interval),
      callback: () => {
        elapsed += interval;
        const spark = scene.add.image(
          sprite.x + Phaser.Math.Between(-6, 6),
          sprite.y + Phaser.Math.Between(5, 20),
          "fx_star"
        ).setDepth(9).setAlpha(0.8).setScale(0.6);

        scene.tweens.add({
          targets: spark,
          alpha: 0,
          scale: 0.1,
          y: spark.y + Phaser.Math.Between(10, 25),
          duration: 280,
          ease: "Quad.Out",
          onComplete: () => spark.destroy(),
        });
      },
    });

    return timer;
  }

  // ── Wrong note: red flash particles ──
  wrongNoteBurst(x, y) {
    const scene = this.scene;

    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const dist = Phaser.Math.Between(20, 50);
      const spark = scene.add.image(x, y, "fx_spark").setDepth(16).setTint(0xe05555).setAlpha(0.9).setScale(0.5);
      scene.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.05,
        duration: 400,
        ease: "Quad.Out",
        onComplete: () => spark.destroy(),
      });
    }

    // Red shockwave
    const ring = scene.add.image(x, y, "fx_shockwave").setDepth(14).setTint(0xe05555).setAlpha(0.5).setScale(0.2);
    scene.tweens.add({
      targets: ring,
      scale: 3,
      alpha: 0,
      duration: 500,
      ease: "Quad.Out",
      onComplete: () => ring.destroy(),
    });
  }

  // ── Fall trail: red particles raining down ──
  fallTrail(sprite, duration) {
    const scene = this.scene;
    const interval = 50;

    const timer = scene.time.addEvent({
      delay: interval,
      repeat: Math.floor(duration / interval),
      callback: () => {
        const spark = scene.add.image(
          sprite.x + Phaser.Math.Between(-10, 10),
          sprite.y - Phaser.Math.Between(5, 15),
          "fx_spark"
        ).setDepth(9).setTint(0xe05555).setAlpha(0.6).setScale(0.4);

        scene.tweens.add({
          targets: spark,
          alpha: 0,
          scale: 0.05,
          y: spark.y - Phaser.Math.Between(15, 35),
          duration: 300,
          ease: "Quad.Out",
          onComplete: () => spark.destroy(),
        });
      },
    });

    return timer;
  }

  // ── Victory explosion: confetti + gold burst ──
  victoryExplosion(x, y) {
    const scene = this.scene;
    const confettiTextures = ["fx_confetti_red", "fx_confetti_green", "fx_confetti_gold", "fx_confetti_purple"];

    // Massive confetti burst
    for (let i = 0; i < 40; i++) {
      const tex = confettiTextures[i % confettiTextures.length];
      const confetti = scene.add.image(x, y, tex).setDepth(20).setAlpha(1).setScale(0.8);
      const angle = Math.random() * Math.PI * 2;
      const dist = Phaser.Math.Between(60, 220);
      const rotSpeed = Phaser.Math.Between(-360, 360);

      scene.tweens.add({
        targets: confetti,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist + Phaser.Math.Between(40, 120),
        alpha: 0,
        angle: rotSpeed,
        scaleX: { from: 0.8, to: Phaser.Math.FloatBetween(0.2, 0.6) },
        scaleY: { from: 0.8, to: Phaser.Math.FloatBetween(0.1, 0.4) },
        duration: Phaser.Math.Between(1200, 2200),
        ease: "Quad.Out",
        onComplete: () => confetti.destroy(),
      });
    }

    // Gold star burst
    for (let i = 0; i < 15; i++) {
      const star = scene.add.image(x, y, "fx_star").setDepth(21).setAlpha(1).setScale(1);
      const angle = (i / 15) * Math.PI * 2;
      const dist = Phaser.Math.Between(40, 140);
      scene.tweens.add({
        targets: star,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - Phaser.Math.Between(20, 60),
        alpha: 0,
        scale: 0.1,
        duration: Phaser.Math.Between(600, 1000),
        ease: "Quad.Out",
        onComplete: () => star.destroy(),
      });
    }

    // Multiple shockwave rings (staggered)
    for (let i = 0; i < 3; i++) {
      scene.time.delayedCall(i * 200, () => {
        const ring = scene.add.image(x, y, "fx_shockwave").setDepth(19).setAlpha(0.5).setScale(0.3);
        scene.tweens.add({
          targets: ring,
          scale: 4 + i,
          alpha: 0,
          duration: 600,
          ease: "Quad.Out",
          onComplete: () => ring.destroy(),
        });
      });
    }

    // Continuous sparkle rain for 3 seconds
    scene.time.addEvent({
      delay: 80,
      repeat: 35,
      callback: () => {
        const sx = x + Phaser.Math.Between(-180, 180);
        const sy = y - Phaser.Math.Between(50, 200);
        const tex = confettiTextures[Phaser.Math.Between(0, 3)];
        const c = scene.add.image(sx, sy, tex).setDepth(20).setAlpha(0.8).setScale(0.6);
        scene.tweens.add({
          targets: c,
          y: sy + Phaser.Math.Between(100, 250),
          alpha: 0,
          angle: Phaser.Math.Between(-180, 180),
          duration: Phaser.Math.Between(800, 1400),
          ease: "Quad.In",
          onComplete: () => c.destroy(),
        });
      },
    });
  }

  // ── Screen flash overlay ──
  screenFlash(color = 0xffffff, alpha = 0.3, duration = 200) {
    const scene = this.scene;
    const flash = scene.add.rectangle(
      scene.scale.width / 2,
      scene.scale.height / 2,
      scene.scale.width + 100,
      scene.scale.height + 100,
      color,
      alpha
    ).setDepth(50).setScrollFactor(0);

    scene.tweens.add({
      targets: flash,
      alpha: 0,
      duration,
      ease: "Quad.Out",
      onComplete: () => flash.destroy(),
    });
  }

  // ── Combo streak glow around player ──
  comboGlow(sprite, comboCount) {
    const scene = this.scene;
    const intensity = Math.min(comboCount, 10);
    const ringCount = Math.min(1 + Math.floor(intensity / 3), 3);

    for (let i = 0; i < ringCount; i++) {
      scene.time.delayedCall(i * 80, () => {
        const ring = scene.add.image(sprite.x, sprite.y - 12, "fx_ring")
          .setDepth(11).setAlpha(0.4 + intensity * 0.05).setScale(0.5);
        scene.tweens.add({
          targets: ring,
          scale: 1.5 + i * 0.5,
          alpha: 0,
          duration: 500,
          ease: "Quad.Out",
          onComplete: () => ring.destroy(),
        });
      });
    }
  }

  // ── Platform glow pulse when marked correct ──
  platformCelebrate(x, y) {
    const scene = this.scene;

    // Expanding gold ring
    const ring = scene.add.image(x, y, "fx_ring").setDepth(5).setAlpha(0.6).setScale(0.5);
    scene.tweens.add({
      targets: ring,
      scale: 3,
      alpha: 0,
      duration: 500,
      ease: "Quad.Out",
      onComplete: () => ring.destroy(),
    });

    // Small stars popping out
    for (let i = 0; i < 4; i++) {
      const star = scene.add.image(
        x + Phaser.Math.Between(-40, 40),
        y + Phaser.Math.Between(-8, 8),
        "fx_star"
      ).setDepth(6).setAlpha(0.9).setScale(0.5);

      scene.tweens.add({
        targets: star,
        y: star.y - Phaser.Math.Between(20, 45),
        alpha: 0,
        scale: 0.1,
        duration: Phaser.Math.Between(300, 500),
        ease: "Quad.Out",
        onComplete: () => star.destroy(),
      });
    }
  }

  // ── Twinkling ambient stars in background (subtle magic feel) ──
  ambientTwinkle(worldTop, groundY) {
    const scene = this.scene;

    scene.time.addEvent({
      delay: 600,
      loop: true,
      callback: () => {
        const x = Phaser.Math.Between(40, scene.scale.width - 40);
        const y = Phaser.Math.Between(worldTop + 50, groundY - 100);
        const twinkle = scene.add.image(x, y, "fx_star")
          .setDepth(-17).setAlpha(0).setScale(0.3)
          .setScrollFactor(0.15);

        scene.tweens.add({
          targets: twinkle,
          alpha: { from: 0, to: 0.7 },
          scale: { from: 0.2, to: 0.5 },
          duration: 500,
          yoyo: true,
          ease: "Sine.InOut",
          onComplete: () => twinkle.destroy(),
        });
      },
    });
  }
}
