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

    this._pulseTween = this.scene.tweens.add({
      targets: next.sprite,
      alpha: { from: 1, to: 0.62 },
      yoyo: true,
      repeat: -1,
      duration: 300,
      ease: "Sine.InOut",
    });
  }

  markCorrect(platformData) {
    platformData.sprite.setAlpha(1);
    platformData.sprite.setTint(0x69c47a);
    platformData.label.setColor("#102311");
    this._clearPulseTween();
  }

  resetAll() {
    this.platforms.forEach((platform) => {
      platform.sprite.clearTint();
      platform.sprite.setAlpha(1);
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
        fontFamily: "Press Start 2P",
        fontSize: this.inputMode === "keyboard" ? "10px" : "12px",
        color: "#f9e6bc",
      });
      label.setOrigin(0.5, 0.5);
      label.setDepth(4);

      this.platforms.push({ sprite, label, x, y, note, index: i });
    }
  }

  _createGroundPlatform(baseX, groundY) {
    this.scene.add
      .rectangle(baseX, groundY + 6, 220, 28, 0x7a5b2d)
      .setDepth(2)
      .setStrokeStyle(2, 0xd3b36b);
  }

  _clearPulseTween() {
    if (this._pulseTween) {
      this._pulseTween.stop();
      this._pulseTween = null;
    }
  }
}
