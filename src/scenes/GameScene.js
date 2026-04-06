// src/scenes/GameScene.js
// Facade/Mediator: orquestra todos os subsistemas.

import { TOWER, CAMERA } from "../config/constants.js";
import { buildPentatonic, findOffScaleNote } from "../music/scaleBuilder.js";
import { GameStateMachine, State } from "../state/GameState.js";
import { TextureFactory } from "../rendering/TextureFactory.js";
import { BackgroundRenderer } from "../rendering/BackgroundRenderer.js";
import { HudRenderer } from "../rendering/HudRenderer.js";
import { Player } from "../entities/Player.js";
import { Tower } from "../entities/Tower.js";
import { InputManager } from "../input/InputManager.js";
import { ParticleEffects } from "../rendering/ParticleEffects.js";

export class GameScene extends Phaser.Scene {
  constructor(audioInput, options = {}) {
    super("GameScene");
    this.audioInput = audioInput;
    this.options = options;
    this.comboCount = 0;
  }

  create() {
    try {
      this._initConfig();
      this._initSubsystems();
      this._initCamera();
      this._startGame();
    } catch (error) {
      this._handleFatalError(error);
    }
  }

  update(time) {
    if (this.state.isError) {
      return;
    }

    if (this.inputManager.isKeyboard) {
      this._checkMovementTimeout(time);
      this.hud.updateDetected(this.inputManager.lastKeyboardNote || "--");
      return;
    }

    const pitch = this.inputManager.update(time);
    this._updatePitchDisplay(pitch);
  }

  // --- Inicializacao ---

  _initConfig() {
    this.songKey = this.options.songKey || "A";
    this.scaleType = this.options.scaleType === "major" ? "major" : "minor";
    this.inputMode = this.options.inputMode === "keyboard" ? "keyboard" : "instrument";

    this.allowedNotes = buildPentatonic(this.songKey, this.scaleType);
    this.allowedSet = new Set(this.allowedNotes);
    this.offScaleNote = findOffScaleNote(this.allowedSet);

    this.baseX = this.scale.width * 0.5;
    this.groundY = this.scale.height;
    this.worldTop = this.groundY - TOWER.platformCount * TOWER.platformGap - 260;
    this.playerLevel = -1;

    this.onStatus =
      typeof this.options.onStatus === "function" ? this.options.onStatus : null;
  }

  _initSubsystems() {
    this.state = new GameStateMachine();

    TextureFactory.create(this);
    BackgroundRenderer.render(this, this.worldTop, this.groundY, this.baseX);

    this.tower = new Tower(this, {
      baseX: this.baseX,
      groundY: this.groundY,
      allowedNotes: this.allowedNotes,
      inputMode: this.inputMode,
    });

    this.playerStartX = this.baseX - 260;
    this.player = new Player(this, this.playerStartX, this.groundY);

    this.hud = new HudRenderer(this, {
      songKey: this.songKey,
      scaleType: this.scaleType,
      allowedNotes: this.allowedNotes,
      inputMode: this.inputMode,
      offScaleNote: this.offScaleNote,
    });

    this.inputManager = new InputManager({
      mode: this.inputMode,
      allowedNotes: this.allowedNotes,
      offScaleNote: this.offScaleNote,
      audioInput: this.audioInput,
      onNote: (note) => this._onNoteTriggered(note),
    });

    this.inputManager.activate(this);

    this.fx = new ParticleEffects(this);

    this.hud.setRestartCallback(() => this._restartGame());
    this.hud.setNoteClickCallback((note) => this._onNoteTriggered(note));
  }

  _initCamera() {
    // Bounds: top of tower to bottom of display (groundY = scale.height)
    const boundsHeight = this.groundY - this.worldTop;
    this.cameras.main.setBounds(
      0,
      this.worldTop,
      this.scale.width,
      boundsHeight
    );
    this.cameras.main.startFollow(this.player.sprite, false, CAMERA.lerpX, CAMERA.lerpY);
    this.cameras.main.setDeadzone(CAMERA.deadzoneWidth, CAMERA.deadzoneHeight);
    this.cameras.main.setRoundPixels(true);

    // Start with the camera showing the ground at the bottom of the screen
    this.cameras.main.scrollY = this.groundY - this.scale.height;
  }

  _startGame() {
    // Music is managed by main.js — don't play/stop here
    if (!this.options.musicManagedExternally) {
      this.audioInput.playBackgroundTrack({ loop: true, volume: 0.45 });
    }

    this.tower.highlightNext(this.playerLevel);
    this._refreshHud("Toque a nota da proxima plataforma");

    if (this.onStatus) {
      const scaleLabel = this.scaleType === "minor" ? "menor" : "maior";
      this.onStatus(
        `Musica: ${this.options.backgroundTrackName || "faixa local"} | Pentatonica ${this.songKey} ${scaleLabel}`
      );
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (!this.options.musicManagedExternally) {
        this.audioInput.stopBackgroundTrack();
      }
      this.inputManager.destroy();
      this.hud.destroy();
    });
  }

  // --- Logica do jogo ---

  _onNoteTriggered(note) {
    if (!this.state.canAcceptInput) {
      return;
    }

    const next = this.tower.getNextPlatform(this.playerLevel);
    if (!next) {
      return;
    }

    if (!this.allowedSet.has(note)) {
      this._onWrongScaleNote(note);
      return;
    }

    if (note === next.note) {
      this._onCorrectNote(next);
      return;
    }

    this._onScaleNoteButWrong(note, next);
  }

  _onCorrectNote(platformData) {
    this.state.transitionTo(State.MOVING);
    this.tower.markCorrect(platformData);
    this.comboCount++;

    // Jump trail sparkles
    const trailTimer = this.fx.jumpTrail(this.player.sprite, 420);

    // Combo glow
    this.fx.comboGlow(this.player.sprite, this.comboCount);

    // Screen flash (green, subtle)
    this.fx.screenFlash(0x5dd97a, 0.12, 180);

    this.player.jumpTo(platformData, (result) => {
      if (trailTimer) trailTimer.destroy();

      if (result && result.interrupted) {
        this.state.reset();
        this._refreshHud("Pulo interrompido.", "#ffd88a");
        return;
      }

      this.playerLevel = platformData.index;

      // Landing burst + platform celebrate
      this.fx.landingBurst(platformData.x, platformData.y);
      this.fx.platformCelebrate(platformData.x, platformData.y);

      if (this.playerLevel >= this.tower.platformCount - 1) {
        this._onVictory();
        return;
      }

      this.state.transitionTo(State.IDLE);
      const comboLabel = this.comboCount >= 3 ? ` COMBO x${this.comboCount}!` : "";
      this._refreshHud(`Acerto! Subiu.${comboLabel}`, "#73e089");
      this.tower.highlightNext(this.playerLevel);
    });
  }

  _onScaleNoteButWrong(note, next) {
    this.comboCount = 0;
    this._refreshHud(
      `Nota ${note} na escala, mas esperava ${next.note}`,
      "#f3d48a"
    );
    this.player.shake();

    // Subtle warning flash
    this.fx.screenFlash(0xf3d48a, 0.08, 150);
  }

  _onWrongScaleNote(note) {
    this.comboCount = 0;
    this.state.transitionTo(State.FALLING);
    this.player.setTint(0xd65a5a);

    // Red explosion at player position
    this.fx.wrongNoteBurst(this.player.x, this.player.y - 12);
    this.fx.screenFlash(0xe05555, 0.25, 300);

    // Stronger camera shake
    this.cameras.main.shake(320, 0.015);
    this._refreshHud(`Nota ${note} fora da pentatonica. Caiu!`, "#ff8080");

    // Fall trail
    const fallTimer = this.fx.fallTrail(this.player.sprite, 520);

    this.player.fallTo(this.playerStartX, () => {
      if (fallTimer) fallTimer.destroy();
      this.player.clearTint();
      this.playerLevel = -1;
      this.state.transitionTo(State.IDLE);
      this.tower.resetAll();

      // Landing dust on ground
      this.fx.landingBurst(this.playerStartX, this.groundY);

      this._refreshHud("Retornou ao inicio.", "#f6edcf");
      this.tower.highlightNext(this.playerLevel);
    });
  }

  _onVictory() {
    this.state.transitionTo(State.VICTORY);
    this._refreshHud("Rei da torre!", "#f7d77f");

    // Massive victory effects
    this.fx.victoryExplosion(this.player.x, this.player.y - 20);
    this.fx.screenFlash(0xd9a441, 0.35, 500);
    this.cameras.main.shake(400, 0.01);

    this.player.victoryBounce();

    if (this.onStatus) {
      this.onStatus("Vitoria! Voce chegou ao topo.");
    }
  }

  _restartGame() {
    // Full restart: destroy game, return to config screen
    if (this.onStatus) {
      this.onStatus("Reiniciando...");
    }
    // Emit custom event so main.js can handle full restart
    window.dispatchEvent(new CustomEvent("pentatonic-restart"));
  }

  // --- Helpers ---

  _refreshHud(message, color) {
    const next = this.tower.getNextPlatform(this.playerLevel);
    this.hud.refresh(
      this.playerLevel,
      this.tower.platformCount,
      next ? next.note : null,
      message,
      color
    );
  }

  _updatePitchDisplay(pitch) {
    if (!pitch) {
      this.hud.updateDetected("--");
      return;
    }

    const suffix = pitch.inTune ? "" : " ~";
    this.hud.updateDetected(`${pitch.name} (${pitch.cents}c)${suffix}`);
  }

  _checkMovementTimeout(time) {
    if (this.state.isMovementStuck(time)) {
      this.state.reset();
      this._refreshHud("Destravado.", "#ffd88a");
    }
  }

  _handleFatalError(error) {
    this.state = this.state || new GameStateMachine();
    this.state.transitionTo(State.ERROR);

    const message = error && error.message ? error.message : "erro desconhecido";

    if (typeof this.options.onStatus === "function") {
      this.options.onStatus(`Erro ao criar cena: ${message}`);
    }

    this.cameras.main.setBackgroundColor("#2a1010");
    this.add
      .text(
        this.scale.width / 2,
        this.scale.height / 2,
        `Erro ao iniciar cena:\n${message}`,
        {
          fontFamily: "monospace",
          fontSize: "18px",
          color: "#ffd7d7",
          align: "center",
        }
      )
      .setOrigin(0.5, 0.5);
  }
}
