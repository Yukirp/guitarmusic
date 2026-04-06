// src/input/InstrumentStrategy.js
// Strategy Pattern: input via instrumento/microfone (modo real).

import { PITCH } from "../config/constants.js";

export class InstrumentStrategy {
  constructor(audioInput, onNote) {
    this.audioInput = audioInput;
    this.onNote = onNote;
    this.lastTriggeredTime = -9999;
    this.lastTriggeredNote = null;
  }

  activate(_scene) {
    // Nenhuma configuracao adicional necessaria.
  }

  destroy() {
    // Nada para limpar.
  }

  update(time) {
    const pitch = this.audioInput.getPitchInfo();

    if (!this._shouldTrigger(time, pitch)) {
      return pitch;
    }

    this.lastTriggeredTime = time;
    this.lastTriggeredNote = pitch.note;
    this.onNote(pitch.note);

    return pitch;
  }

  _shouldTrigger(time, pitch) {
    if (!pitch || !pitch.inTune) {
      return false;
    }

    if (pitch.confidence < PITCH.minConfidence || pitch.rms < PITCH.minRms) {
      return false;
    }

    const sameNote = pitch.note === this.lastTriggeredNote;
    const elapsed = time - this.lastTriggeredTime;

    if (sameNote && elapsed < PITCH.noteCooldownMs) {
      return false;
    }

    if (!sameNote && elapsed < PITCH.differentNoteCooldownMs) {
      return false;
    }

    return true;
  }
}
