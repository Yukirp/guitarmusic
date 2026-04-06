// src/entities/Tower.js
// Entidade da torre: plataformas, destaque e reset.

import { TOWER } from "../config/constants.js";

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export class Tower {
  constructor(scene, { baseX, groundY, allowedNotes, inputMode }) {
    this.scene = scene;
    this.baseX = baseX;
    this.allowedNotes = allowedNotes;
    this.inputMode = inputMode || "instrument";
    this.platforms = [];

    this._build(baseX, groundY, allowedNotes);
    this._createGroundPlatform(baseX, groundY);
  }

  get platformCount() {
    return this.platforms.length;
  }

  getNextPlatform(playerLevel) {
    return this.platforms[playerLevel + 1] || null;
  }

  highlightNext(playerLevel) {
    this._clearPulseTween();

    const next = this.getNextPlatform(playerLevel);
    if (!next) {
      return;
    }

    // Pulsing alpha
    this._pulseTween = this.scene.tweens.add({
      targets: next.sprite,
      alpha: { from: 1, to: 0.55 },
      yoyo: true,
      repeat: -1,
      duration: 400,
      ease: "Sine.InOut",
    });

    // Gold tint pulse on the label
    this._labelTween = this.scene.tweens.add({
      targets: next.label,
      alpha: { from: 1, to: 0.6 },
      yoyo: true,
      repeat: -1,
      duration: 400,
      ease: "Sine.InOut",
    });

    // Gentle scale bounce on platform
    this._scaleTween = this.scene.tweens.add({
      targets: next.sprite,
      scaleX: { from: 1, to: 1.06 },
      scaleY: { from: 1, to: 1.06 },
      yoyo: true,
      repeat: -1,
      duration: 600,
      ease: "Sine.InOut",
    });
  }

  markCorrect(platformData) {
    this._clearPulseTween();
    platformData.sprite.setAlpha(1);
    platformData.sprite.setScale(1);
    platformData.sprite.setTint(0x69c47a);
    platformData.label.setAlpha(1);
    platformData.label.setColor("#102311");
  }

  resetAll() {
    this._clearPulseTween();
    this.platforms.forEach((platform) => {
      platform.sprite.clearTint();
      platform.sprite.setAlpha(1);
      platform.sprite.setScale(1);
      platform.label.setAlpha(1);
      platform.label.setColor("#f9e6bc");
    });
  }

  _build(baseX, groundY, allowedNotes) {
    for (let i = 0; i < TOWER.platformCount; i += 1) {
      const lane = TOWER.laneOffsets[i % TOWER.laneOffsets.length];
      const x = baseX + lane + Phaser.Math.Between(-TOWER.laneJitter, TOWER.laneJitter);
      const y = groundY - (i + 1) * TOWER.platformGap;
      const note = pickRandom(allowedNotes);

      const sprite = this.scene.add.image(x, y, "towerPlatform");
      sprite.setDepth(3);
      sprite.setData("index", i);
      sprite.setData("note", note);

      // In keyboard mode, show the key number so player knows which key to press
      const keyIndex = this.allowedNotes.indexOf(note);
      const displayText =
        this.inputMode === "keyboard" && keyIndex >= 0
          ? `${keyIndex + 1}:${note}`
          : note;

      const label = this.scene.add.text(x, y - 1, displayText, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: this.inputMode === "keyboard" ? "11px" : "13px",
        color: "#f9e6bc",
        stroke: "#2d1e3f",
        strokeThickness: 2,
      });
      label.setOrigin(0.5, 0.5);
      label.setDepth(4);

      this.platforms.push({ sprite, label, x, y, note, index: i });
    }
  }

  _createGroundPlatform(baseX, groundY) {
    // Stone floor at the very bottom — wide, part of the tower base
    this.scene.add
      .rectangle(baseX, groundY - 8, 460, 24, 0x3a254d)
      .setDepth(2)
      .setStrokeStyle(1, 0xb8923a);

    // Gold trim on top
    this.scene.add
      .rectangle(baseX, groundY - 19, 460, 2, 0xd9a441, 0.6)
      .setDepth(2.1);
  }

  _clearPulseTween() {
    if (this._pulseTween) {
      this._pulseTween.stop();
      this._pulseTween = null;
    }
    if (this._labelTween) {
      this._labelTween.stop();
      this._labelTween = null;
    }
    if (this._scaleTween) {
      this._scaleTween.stop();
      this._scaleTween = null;
    }
  }
}
