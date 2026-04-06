// src/input/InputManager.js
// Strategy Pattern: coordena o modo de input ativo.

import { KeyboardStrategy } from "./KeyboardStrategy.js";
import { InstrumentStrategy } from "./InstrumentStrategy.js";

export class InputManager {
  constructor({ mode, allowedNotes, offScaleNote, audioInput, onNote }) {
    this.mode = mode;
    this.strategy =
      mode === "keyboard"
        ? new KeyboardStrategy(allowedNotes, offScaleNote, onNote)
        : new InstrumentStrategy(audioInput, onNote);
  }

  get isKeyboard() {
    return this.mode === "keyboard";
  }

  get lastKeyboardNote() {
    return this.isKeyboard ? this.strategy.lastNote : null;
  }

  activate(scene) {
    this.strategy.activate(scene);
  }

  update(time) {
    if (!this.isKeyboard && typeof this.strategy.update === "function") {
      return this.strategy.update(time);
    }
    return null;
  }

  destroy() {
    this.strategy.destroy();
  }
}
