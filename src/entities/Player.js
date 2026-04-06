// src/entities/Player.js
// Entidade do jogador: sprite, sombra e animacoes de movimento.

export class Player {
  constructor(scene, x, groundY) {
    this.scene = scene;
    this.groundY = groundY;

    this.sprite = scene.add.sprite(x, groundY - 20, "hero");
    this.sprite.setOrigin(0.5, 1);
    this.sprite.setDepth(10);

    this.shadow = scene.add.ellipse(x, groundY - 14, 38, 10, 0x000000, 0.25);
    this.shadow.setDepth(1);
  }

  get x() {
    return this.sprite.x;
  }

  get y() {
    return this.sprite.y;
  }

  jumpTo(platformData, onComplete) {
    const jumpTopY = Math.min(this.sprite.y, platformData.y - 80);
    const syncShadow = () => {
      this.shadow.x = this.sprite.x;
    };

    if (!this.scene.tweens || typeof this.scene.tweens.add !== "function") {
      this.sprite.setPosition(platformData.x, platformData.y - 12);
      syncShadow();
      onComplete();
      return;
    }

    this.scene.tweens.add({
      targets: this.sprite,
      x: platformData.x,
      y: jumpTopY,
      duration: 210,
      ease: "Sine.Out",
      onUpdate: syncShadow,
      onComplete: () => {
        this.scene.tweens.add({
          targets: this.sprite,
          x: platformData.x,
          y: platformData.y - 12,
          duration: 240,
          ease: "Sine.In",
          onUpdate: syncShadow,
          onComplete: onComplete,
          onStop: () => onComplete({ interrupted: true }),
        });
      },
      onStop: () => onComplete({ interrupted: true }),
    });
  }

  fallTo(baseX, onComplete) {
    const targetY = this.groundY - 20;
    const hasDistance =
      Math.abs(this.sprite.x - baseX) > 1 ||
      Math.abs(this.sprite.y - targetY) > 1;

    if (!hasDistance) {
      this.scene.time.delayedCall(180, onComplete);
      return;
    }

    const dropDuration = 580;

    // Tumble rotation during fall
    this.scene.tweens.add({
      targets: this.sprite,
      angle: { from: 0, to: Phaser.Math.Between(-25, 25) },
      duration: dropDuration * 0.7,
      ease: "Quad.In",
    });

    this.scene.tweens.add({
      targets: this.sprite,
      x: baseX,
      y: targetY,
      duration: dropDuration,
      ease: "Quad.In",
      onUpdate: () => {
        this.shadow.x = this.sprite.x;
        // Shadow shrinks as player falls higher
        const progress = (this.sprite.y - this.groundY + 8) / (targetY - this.groundY + 8);
        this.shadow.setScale(Math.max(0.3, 1 - (1 - progress) * 0.5));
      },
      onComplete: () => {
        // Reset rotation with a bounce
        this.scene.tweens.add({
          targets: this.sprite,
          angle: 0,
          duration: 150,
          ease: "Back.Out",
        });
        this.shadow.setScale(1);
        onComplete();
      },
    });
  }

  shake() {
    const origX = this.sprite.x;

    // Rapid shake with increasing intensity
    this.scene.tweens.add({
      targets: this.sprite,
      x: origX + 8,
      duration: 50,
      yoyo: true,
      repeat: 3,
      ease: "Sine.InOut",
      onComplete: () => {
        this.sprite.x = origX;
      },
    });

    // Brief red flash
    this.sprite.setTint(0xff6666);
    this.scene.time.delayedCall(200, () => {
      this.sprite.clearTint();
    });
  }

  victoryBounce() {
    // Gold tint cycling
    const colors = [0xd9a441, 0xf7d77f, 0xe8c050, 0xffffff];
    let colorIndex = 0;

    this.scene.tweens.add({
      targets: this.sprite,
      y: this.sprite.y - 24,
      yoyo: true,
      repeat: 7,
      duration: 200,
      ease: "Sine.InOut",
      onUpdate: () => {
        this.shadow.x = this.sprite.x;
      },
      onYoyo: () => {
        colorIndex = (colorIndex + 1) % colors.length;
        this.sprite.setTint(colors[colorIndex]);
      },
      onRepeat: () => {
        colorIndex = (colorIndex + 1) % colors.length;
        this.sprite.setTint(colors[colorIndex]);
      },
      onComplete: () => {
        this.sprite.setTint(0xd9a441);
      },
    });

    // Pulsing scale
    this.scene.tweens.add({
      targets: this.sprite,
      scaleX: { from: 1, to: 1.3 },
      scaleY: { from: 1, to: 1.3 },
      yoyo: true,
      repeat: 3,
      duration: 300,
      ease: "Sine.InOut",
    });
  }

  setTint(color) {
    this.sprite.setTint(color);
  }

  clearTint() {
    this.sprite.clearTint();
  }
}
