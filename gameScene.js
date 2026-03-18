// gameScene.js

const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

const TRANSPOSE_OFFSETS = [-7, -5, -3, -2, 2, 3, 5, 7];
const VARIANT_OFFSETS = [-5, -3, -2, 2, 3, 5];
const NOTE_RANGE = { min: 52, max: 76 };

function midiToNoteName(midi) {
  const index = ((midi % 12) + 12) % 12;
  return NOTE_NAMES[index];
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function normalizeNotes(notes) {
  const min = Math.min(...notes);
  const max = Math.max(...notes);
  let shift = 0;

  if (max > NOTE_RANGE.max) {
    shift = -12;
  }
  if (min < NOTE_RANGE.min) {
    shift = 12;
  }

  return notes.map((note) => note + shift);
}

export class GameScene extends Phaser.Scene {
  constructor(audioInput, options = {}) {
    super("GameScene");
    this.audioInput = audioInput;
    this.options = options;
  }

  create() {
    this.mode = this.options.mode === "scale" ? "scale" : "perception";
    this.perceptionOptions = {
      useTranspose:
        this.options.perceptionOptions?.useTranspose ?? true,
      useVariant: this.options.perceptionOptions?.useVariant ?? true,
    };

    this.allowedNotes = ["A", "C", "D", "E", "G"];
    this.bpm = 80;
    this.beatInterval = 60000 / this.bpm;
    this.timingWindow = 250; // ms
    this.platformSpeed = 260; // px/sec
    this.groundY = 380;
    this.monkeyX = 620;

    this.score = 0;
    this.combo = 0;
    this.isJumping = false;
    this.isResetting = false;
    this.awaitingRoundEnd = false;

    this.phraseLibrary = [
      {
        name: "Ode à Alegria",
        intervals: [0, 0, 1, 3, 3, 1, 0, -2],
      },
      {
        name: "Brilha Brilha Estrelinha",
        intervals: [0, 0, 7, 7, 9, 9, 7],
      },
      {
        name: "Mary Had a Little Lamb",
        intervals: [0, -2, -4, -2, 0, 0, 0],
      },
      {
        name: "Frère Jacques",
        intervals: [0, 2, 4, 0, 0, 2, 4, 0],
      },
      {
        name: "Hot Cross Buns",
        intervals: [0, -2, -4, 0, -2, -4],
      },
    ];

    this.roots = [57, 60, 62, 64, 67];

    this.createTextures();
    this.createBackground();

    this.platforms = this.add.group();
    this.monkey = this.physics.add.sprite(this.monkeyX, this.groundY, "monkey");
    this.monkey.setOrigin(0.5, 1);
    this.monkey.body.setAllowGravity(true);
    this.monkey.body.setSize(40, 40, true);

    this.createUI();

    if (this.mode === "perception") {
      this.startNewRound();
    } else {
      this.nextBeatTime = this.time.now + this.beatInterval;
    }
  }

  createTextures() {
    const graphics = this.add.graphics();

    graphics.fillStyle(0x6b4226, 1);
    graphics.fillRoundedRect(0, 0, 80, 18, 6);
    graphics.generateTexture("platform", 80, 18);

    graphics.clear();
    graphics.fillStyle(0x8d5524, 1);
    graphics.fillCircle(26, 26, 24);
    graphics.fillStyle(0x000000, 1);
    graphics.fillCircle(18, 20, 3);
    graphics.fillCircle(32, 20, 3);
    graphics.fillStyle(0xffffff, 1);
    graphics.fillCircle(18, 20, 1);
    graphics.fillCircle(32, 20, 1);
    graphics.fillStyle(0x5a3e2b, 1);
    graphics.fillCircle(26, 34, 8);
    graphics.generateTexture("monkey", 52, 52);

    graphics.destroy();
  }

  createBackground() {
    const ground = this.add.rectangle(
      this.scale.width / 2,
      this.groundY + 30,
      this.scale.width,
      120,
      0xf0c27b
    );
    ground.setDepth(-2);

    const vine = this.add.rectangle(100, 120, 140, 10, 0x2f855a);
    vine.setAngle(-8);
    vine.setDepth(-2);

    const vine2 = this.add.rectangle(820, 140, 160, 10, 0x2f855a);
    vine2.setAngle(12);
    vine2.setDepth(-2);
  }

  createUI() {
    const baseStyle = {
      fontFamily: "Bungee, sans-serif",
      fontSize: "15px",
      color: "#1f2933",
    };

    const modeLabel = this.mode === "perception" ? "Percepção" : "Escalas";
    this.modeText = this.add.text(20, 18, `Tema: ${modeLabel}`, baseStyle);
    this.phaseText = this.add.text(20, 40, "Fase: --", baseStyle);
    this.detectedText = this.add.text(20, 62, "Detectado: --", baseStyle);
    this.expectedText = this.add.text(20, 84, "Esperado: --", baseStyle);
    this.allowedText = this.add.text(20, 106, "", baseStyle);

    this.scoreText = this.add.text(20, 130, "Pontuação: 0", baseStyle);
    this.comboText = this.add.text(20, 152, "Combo: 0", baseStyle);
    this.bpmText = this.add.text(20, 174, `BPM: ${this.bpm}`, baseStyle);

    this.feedbackText = this.add.text(
      this.scale.width / 2,
      80,
      "Pronto",
      {
        fontFamily: "Bungee, sans-serif",
        fontSize: "28px",
        color: "#2f855a",
      }
    );
    this.feedbackText.setOrigin(0.5, 0.5);

    this.sequenceText = this.add.text(
      this.scale.width / 2,
      122,
      "",
      {
        fontFamily: "Nunito, sans-serif",
        fontSize: "16px",
        color: "#1f2933",
      }
    );
    this.sequenceText.setOrigin(0.5, 0.5);

    this.playedVsExpectedText = this.add.text(
      this.scale.width / 2,
      150,
      "Tocado: -- | Esperado: --",
      {
        fontFamily: "Nunito, sans-serif",
        fontSize: "14px",
        color: "#1f2933",
      }
    );
    this.playedVsExpectedText.setOrigin(0.5, 0.5);
  }

  spawnPlatform(spawnTime, noteName, noteMidi = null) {
    const sprite = this.add.sprite(-80, this.groundY + 12, "platform");
    sprite.setData("note", noteName);
    sprite.setData("noteMidi", noteMidi);

    const hitTime =
      spawnTime + ((this.monkeyX - sprite.x) / this.platformSpeed) * 1000;

    sprite.setData("hitTime", hitTime);
    sprite.setData("resolved", false);

    this.platforms.add(sprite);
  }

  getActivePlatform() {
    let active = null;
    let earliest = Number.POSITIVE_INFINITY;

    this.platforms.getChildren().forEach((platform) => {
      if (platform.getData("resolved")) {
        return;
      }

      const hitTime = platform.getData("hitTime");
      if (hitTime < earliest) {
        earliest = hitTime;
        active = platform;
      }
    });

    return active;
  }

  isAllowed(note) {
    return this.allowedNotes.includes(note);
  }

  jump() {
    if (this.isJumping) {
      return;
    }

    this.isJumping = true;
    this.monkey.body.setVelocityY(-420);
  }

  handleSuccess(platform, diff, pitch) {
    platform.setData("resolved", true);
    platform.setTint(0x6bcb77);

    const timing = Math.abs(diff) <= 100 ? "Perfeito" : "Bom";
    const points = timing === "Perfeito" ? 150 : 100;

    this.score += points;
    this.combo += 1;

    this.feedbackText.setText(timing);
    this.feedbackText.setColor(timing === "Perfeito" ? "#1b9cfc" : "#2ed573");
    this.playedVsExpectedText.setText(
      `Tocado: ${pitch.note} | Esperado: ${platform.getData("note")}`
    );

    this.jump();
  }

  handleMiss(platform, pitch) {
    platform.setData("resolved", true);
    platform.setTint(0xff6b6b);

    const played = pitch && pitch.note ? pitch.note : "--";
    this.feedbackText.setText("Errou");
    this.feedbackText.setColor("#ff6b6b");
    this.playedVsExpectedText.setText(
      `Tocado: ${played} | Esperado: ${platform.getData("note")}`
    );

    this.fail();
  }

  fail() {
    if (this.isResetting) {
      return;
    }

    this.isResetting = true;
    this.combo = 0;
    this.score = 0;

    this.monkey.setTint(0xffc2c2);
    this.monkey.body.setVelocityY(600);

    this.time.delayedCall(800, () => {
      this.resetLevel();
    });
  }

  resetMonkey() {
    this.monkey.clearTint();
    this.monkey.setPosition(this.monkeyX, this.groundY);
    this.monkey.body.setVelocity(0, 0);
  }

  resetLevel() {
    this.platforms.clear(true, true);
    this.resetMonkey();
    this.isResetting = false;
    this.awaitingRoundEnd = false;

    this.feedbackText.setText("Pronto");
    this.feedbackText.setColor("#2f855a");
    this.playedVsExpectedText.setText("Tocado: -- | Esperado: --");

    if (this.mode === "perception") {
      this.startNewRound();
    } else {
      this.nextBeatTime = this.time.now + this.beatInterval;
    }
  }

  startNewRound() {
    this.platforms.clear(true, true);
    this.resetMonkey();

    this.currentChallenge = this.generateChallenge();
    this.phase = "listen";
    this.listenIndex = 0;
    this.listenNextTime = this.time.now + this.beatInterval * 0.6;
    this.responseIndex = 0;
    this.responseNotes = [];
    this.awaitingRoundEnd = false;

    const similarityLabel =
      this.currentChallenge.similarity === "transpose"
        ? "Transposição"
        : "Trecho parecido";
    const baseNames = this.currentChallenge.baseNotes.map(midiToNoteName).join(" ");

    this.phaseText.setText("Fase: Ouça");
    this.allowedText.setText(
      `Frase: ${this.currentChallenge.name} | ${similarityLabel}`
    );
    this.sequenceText.setText(`Ouça: ${baseNames}`);
    this.feedbackText.setText("Ouça o motivo");
    this.feedbackText.setColor("#2f855a");
  }

  beginResponsePhase(time) {
    this.phase = "play";
    this.responseNotes = [...this.currentChallenge.targetNotes];
    this.responseIndex = 0;
    this.nextBeatTime = time + this.beatInterval;
    this.awaitingRoundEnd = false;

    const targetNames = this.responseNotes.map(midiToNoteName);
    if (targetNames.length > 0) {
      targetNames[targetNames.length - 1] = "?";
    }

    this.phaseText.setText("Fase: Toque");
    this.sequenceText.setText(`Complete: ${targetNames.join(" ")}`);
    this.feedbackText.setText("Sua vez!");
    this.feedbackText.setColor("#1b9cfc");
  }

  generateChallenge() {
    const phrase = pickRandom(this.phraseLibrary);
    const root = pickRandom(this.roots);
    const baseNotes = normalizeNotes(phrase.intervals.map((i) => root + i));

    let similarityOptions = [];
    if (this.perceptionOptions.useTranspose) {
      similarityOptions.push("transpose");
    }
    if (this.perceptionOptions.useVariant) {
      similarityOptions.push("variant");
    }
    if (similarityOptions.length === 0) {
      similarityOptions = ["transpose"];
    }

    const similarity = pickRandom(similarityOptions);
    let targetRoot = root;
    let targetIntervals = [...phrase.intervals];

    if (similarity === "transpose") {
      targetRoot = root + pickRandom(TRANSPOSE_OFFSETS);
    } else if (similarity === "variant") {
      const changeIndex = Math.max(1, targetIntervals.length - 1);
      targetIntervals[changeIndex] += pickRandom(VARIANT_OFFSETS);
    }

    const targetNotes = normalizeNotes(
      targetIntervals.map((i) => targetRoot + i)
    );

    return {
      name: phrase.name,
      baseNotes,
      targetNotes,
      similarity,
    };
  }

  updatePlatforms(delta) {
    this.platforms.getChildren().forEach((platform) => {
      platform.x += (this.platformSpeed * delta) / 1000;
      if (platform.x > this.scale.width + 120) {
        platform.destroy();
      }
    });
  }

  updateMonkey() {
    if (this.monkey.y >= this.groundY) {
      this.monkey.y = this.groundY;
      this.monkey.body.setVelocityY(0);
      this.isJumping = false;
    }
  }

  updatePitchUI() {
    const pitch = this.audioInput.getPitchInfo();

    if (pitch) {
      const tunedLabel = pitch.inTune ? "" : " (fora)";
      this.detectedText.setText(
        `Detectado: ${pitch.name} ${pitch.cents}c${tunedLabel}`
      );
    } else {
      this.detectedText.setText("Detectado: --");
    }

    return pitch;
  }

  updateScoreUI() {
    this.scoreText.setText(`Pontuação: ${this.score}`);
    this.comboText.setText(`Combo: ${this.combo}`);
  }

  allPlatformsResolved() {
    const platforms = this.platforms.getChildren();
    if (platforms.length === 0) {
      return true;
    }

    return platforms.every((platform) => platform.getData("resolved"));
  }

  updateScaleMode(time, pitch) {
    this.phaseText.setText("Fase: Jogo");
    this.allowedText.setText(`Escala: ${this.allowedNotes.join(" ")}`);

    if (this.isResetting) {
      return;
    }

    if (time >= this.nextBeatTime) {
      const note = pickRandom(this.allowedNotes);
      this.spawnPlatform(time, note);
      this.nextBeatTime += this.beatInterval;
    }

    const active = this.getActivePlatform();
    this.expectedText.setText(
      active ? `Esperado: ${active.getData("note")}` : "Esperado: --"
    );

    if (this.isResetting || !active) {
      return;
    }

    const hitTime = active.getData("hitTime");
    const diff = time - hitTime;

    if (pitch && pitch.inTune && Math.abs(diff) <= this.timingWindow) {
      if (this.isAllowed(pitch.note) && pitch.note === active.getData("note")) {
        this.handleSuccess(active, diff, pitch);
      } else {
        this.handleMiss(active, pitch);
      }
    }

    if (!active.getData("resolved") && diff > this.timingWindow) {
      this.handleMiss(active, pitch);
    }
  }

  updatePerceptionMode(time) {
    if (this.isResetting) {
      return;
    }

    if (this.phase === "listen") {
      this.expectedText.setText("Esperado: --");

      if (time >= this.listenNextTime) {
        const note = this.currentChallenge.baseNotes[this.listenIndex];
        if (note !== undefined) {
          this.audioInput.playNote(note, 320);
        }

        this.listenIndex += 1;
        this.listenNextTime += this.beatInterval;

        if (this.listenIndex >= this.currentChallenge.baseNotes.length) {
          this.beginResponsePhase(time);
        }
      }

      return;
    }

    if (this.phase === "play") {
      if (
        time >= this.nextBeatTime &&
        this.responseIndex < this.responseNotes.length
      ) {
        const noteMidi = this.responseNotes[this.responseIndex];
        const noteName = midiToNoteName(noteMidi);
        this.spawnPlatform(time, noteName, noteMidi);
        this.responseIndex += 1;
        this.nextBeatTime += this.beatInterval;

        if (this.responseIndex >= this.responseNotes.length) {
          this.awaitingRoundEnd = true;
        }
      }
    }
  }

  evaluateActivePlatform(time, pitch) {
    const active = this.getActivePlatform();
    this.expectedText.setText(
      active ? `Esperado: ${active.getData("note")}` : "Esperado: --"
    );

    if (this.isResetting || !active) {
      return;
    }

    const hitTime = active.getData("hitTime");
    const diff = time - hitTime;

    if (pitch && pitch.inTune && Math.abs(diff) <= this.timingWindow) {
      if (pitch.note === active.getData("note")) {
        this.handleSuccess(active, diff, pitch);
      } else {
        this.handleMiss(active, pitch);
      }
    }

    if (!active.getData("resolved") && diff > this.timingWindow) {
      this.handleMiss(active, pitch);
    }
  }

  checkRoundCompletion(time) {
    if (!this.awaitingRoundEnd || this.isResetting) {
      return;
    }

    if (this.allPlatformsResolved()) {
      this.awaitingRoundEnd = false;
      this.feedbackText.setText("Sequência completa!");
      this.feedbackText.setColor("#2f855a");

      this.time.delayedCall(700, () => {
        if (!this.isResetting) {
          this.startNewRound();
        }
      });
    }
  }

  update(time, delta) {
    this.updatePlatforms(delta);
    this.updateMonkey();

    const pitch = this.updatePitchUI();
    this.updateScoreUI();

    if (this.mode === "perception") {
      this.updatePerceptionMode(time);
      this.evaluateActivePlatform(time, pitch);
      this.checkRoundCompletion(time);
      return;
    }

    this.updateScaleMode(time, pitch);
  }
}
