// src/input/KeyboardStrategy.js
// Strategy Pattern: input via teclado (modo teste).

export class KeyboardStrategy {
  constructor(allowedNotes, offScaleNote, onNote) {
    this.allowedNotes = allowedNotes;
    this.offScaleNote = offScaleNote;
    this.onNote = onNote;
    this.lastNote = null;
    this._handler = null;
  }

  activate() {
    this._handler = (event) => {
      const note = this._resolveNote(event);
      if (!note || event.repeat) {
        return;
      }

      event.preventDefault();
      this.lastNote = note;
      this.onNote(note);
    };

    document.addEventListener("keydown", this._handler);
  }

  destroy() {
    if (this._handler) {
      document.removeEventListener("keydown", this._handler);
      this._handler = null;
    }
  }

  _resolveNote(event) {
    const byCode = {
      Digit1: this.allowedNotes[0],
      Digit2: this.allowedNotes[1],
      Digit3: this.allowedNotes[2],
      Digit4: this.allowedNotes[3],
      Digit5: this.allowedNotes[4],
      Digit0: this.offScaleNote,
      Numpad1: this.allowedNotes[0],
      Numpad2: this.allowedNotes[1],
      Numpad3: this.allowedNotes[2],
      Numpad4: this.allowedNotes[3],
      Numpad5: this.allowedNotes[4],
      Numpad0: this.offScaleNote,
    };

    if (byCode[event.code]) {
      return byCode[event.code];
    }

    const byKey = {
      "1": this.allowedNotes[0],
      "2": this.allowedNotes[1],
      "3": this.allowedNotes[2],
      "4": this.allowedNotes[3],
      "5": this.allowedNotes[4],
      "0": this.offScaleNote,
    };

    return byKey[event.key] || null;
  }

}
