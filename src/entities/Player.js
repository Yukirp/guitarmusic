// src/entities/Player.js
// Entidade do jogador: sprite, sombra e animacoes de movimento.

export class Player {
  constructor(scene, x, groundY) {
    this.scene = scene;
    this.groundY = groundY;

    this.sprite = scene.add.sprite(x, groundY - 8, "hero");
    this.sprite.setOrigin(0.5, 1);
    this.sprite.setDepth(10);

    this.shadow = scene.add.ellipse(x, groundY + 6, 38, 12, 0x000000, 0.3);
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
    const targetY = this.groundY - 8;
    const hasDistance =
      Math.abs(this.sprite.x - baseX) > 1 ||
      Math.abs(this.sprite.y - targetY) > 1;

    if (!hasDistance) {
      this.scene.time.delayedCall(180, onComplete);
      return;
    }

    const dropDuration = 520;

    this.scene.tweens.add({
      targets: this.sprite,
      x: baseX,
      y: targetY,
      duration: dropDuration,
      ease: "Quad.In",
      onUpdate: () => {
        this.shadow.x = this.sprite.x;
      },
      onComplete: onComplete,
    });
  }

  shake() {
    this.scene.tweens.add({
      targets: this.sprite,
      x: this.sprite.x + Phaser.Math.Between(-6, 6),
      duration: 80,
      yoyo: true,
      repeat: 1,
      ease: "Sine.InOut",
      onComplete: () => {
        this.sprite.x = Math.round(this.sprite.x);
      },
    });
  }

  victoryBounce() {
    this.scene.tweens.add({
      targets: this.sprite,
      y: this.sprite.y - 18,
      yoyo: true,
      repeat: 5,
      duration: 180,
      ease: "Sine.InOut",
      onUpdate: () => {
        this.shadow.x = this.sprite.x;
      },
    });
  }

  setTint(color) {
    this.sprite.setTint(color);
  }

  clearTint() {
    this.sprite.clearTint();
  }
}
