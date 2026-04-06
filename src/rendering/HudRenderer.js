// src/rendering/HudRenderer.js
// HUD: DOM overlay sobre o canvas do Phaser para consistencia visual com o site.

export class HudRenderer {
  constructor(scene, { songKey, scaleType, allowedNotes, inputMode, offScaleNote }) {
    this.scene = scene;
    this.allowedNotes = allowedNotes;
    this.inputMode = inputMode;
    this.offScaleNote = offScaleNote || null;
    this._onRestart = null;
    this._onNoteClick = null;
    this._toastTimer = null;

    const scaleLabel = scaleType === "minor" ? "Menor" : "Maior";

    // Get game container to position overlay
    this._container = document.getElementById("game-container");
    this._overlay = document.createElement("div");
    this._overlay.className = "hud-overlay";
    this._container.appendChild(this._overlay);

    // Build all HUD zones as DOM
    this._overlay.innerHTML = `
      <!-- Zone 1: Top-left — Key pill -->
      <div class="hud-zone hud-top-left">
        <div class="hud-pill">
          <span class="pill-label">Tom</span>
          <span class="pill-value">${songKey} ${scaleLabel}</span>
        </div>
      </div>

      <!-- Zone 2: Top-center — Progress -->
      <div class="hud-zone hud-top-center">
        <div class="hud-pill">
          <div class="progress-bar">
            <div class="progress-fill" id="hudProgressFill"></div>
          </div>
          <span class="progress-text" id="hudProgressText">0/18</span>
        </div>
      </div>

      <!-- Zone 3: Top-right — Restart -->
      <div class="hud-zone hud-top-right">
        <button class="hud-restart-btn" id="hudRestartBtn">REINICIAR</button>
      </div>

      <!-- Zone 4: Right — BIG next note -->
      <div class="hud-zone hud-right-note">
        <span class="next-label">PROXIMA</span>
        <div class="next-note-wrap">
          <span class="next-note" id="hudNextNote">--</span>
          <span class="next-note-glow" id="hudNextNoteGlow">--</span>
        </div>
        <div class="next-arrow"></div>
      </div>

      <!-- Zone 5: Bottom — Detection + Scale chips -->
      <div class="hud-zone hud-bottom-bar">
        ${inputMode !== "keyboard" ? `
          <div class="detected-group">
            <span class="detected-label">NOTA</span>
            <span class="detected-note" id="hudDetectedNote">--</span>
          </div>
          <div class="hud-divider"></div>
        ` : ""}
        <div class="scale-chips" id="hudScaleChips">
          ${allowedNotes.map((note, i) => {
            const label = inputMode === "keyboard" ? `${i + 1}:${note}` : note;
            return `<button class="scale-chip scale-chip-btn" data-note="${note}">${label}</button>`;
          }).join("")}
          ${inputMode === "keyboard"
            ? `<button class="scale-chip scale-chip-btn scale-chip-danger" data-note="__offscale__">0:X</button>`
            : ""}
        </div>
      </div>
    `;

    // Cache DOM refs
    this._progressFill = this._overlay.querySelector("#hudProgressFill");
    this._progressText = this._overlay.querySelector("#hudProgressText");
    this._nextNote = this._overlay.querySelector("#hudNextNote");
    this._nextNoteGlow = this._overlay.querySelector("#hudNextNoteGlow");
    this._detectedNote = this._overlay.querySelector("#hudDetectedNote");
    this._scaleChips = this._overlay.querySelectorAll(".scale-chip[data-note]");
    this._restartBtn = this._overlay.querySelector("#hudRestartBtn");

    // Restart button
    this._restartBtn.addEventListener("click", () => {
      if (this._onRestart) this._onRestart();
    });

    // Scale chip buttons — clickable note triggers
    this._overlay.querySelectorAll(".scale-chip-btn").forEach((btn) => {
      btn.addEventListener("pointerdown", () => {
        if (!this._onNoteClick) return;
        const note = btn.dataset.note === "__offscale__" ? this.offScaleNote : btn.dataset.note;
        if (note) this._onNoteClick(note);
        btn.classList.add("pressed");
        setTimeout(() => btn.classList.remove("pressed"), 120);
      });
    });

    // Toast element
    this._toast = document.createElement("div");
    this._toast.className = "hud-toast";
    this._container.appendChild(this._toast);
  }

  setRestartCallback(fn) {
    this._onRestart = fn;
  }

  setNoteClickCallback(fn) {
    this._onNoteClick = fn;
  }

  refresh(playerLevel, platformCount, nextNote, message, color = "#f6edcf") {
    const progress = Math.max(0, playerLevel + 1);
    this._progressText.textContent = `${progress}/${platformCount}`;

    const pct = (progress / platformCount) * 100;
    this._progressFill.style.width = `${pct}%`;

    const noteStr = nextNote || "★";
    const noteChanged = this._nextNote.textContent !== noteStr;
    this._nextNote.textContent = noteStr;
    this._nextNoteGlow.textContent = noteStr;

    // Trigger pop animation on note change
    if (noteChanged) {
      this._nextNote.classList.remove("note-change");
      void this._nextNote.offsetWidth;
      this._nextNote.classList.add("note-change");
    }

    // Highlight matching scale chip
    this._scaleChips.forEach((chip) => {
      if (chip.dataset.note === nextNote) {
        chip.classList.add("active");
      } else {
        chip.classList.remove("active");
      }
    });

    // Show toast
    if (message) {
      let toastType = "success";
      if (color === "#ff8080") toastType = "fall";
      else if (color === "#f3d48a") toastType = "wrong-scale";
      else if (color === "#f7d77f") toastType = "victory";
      else if (color === "#73e089") toastType = "success";
      else if (color === "#ffd88a") toastType = "wrong-scale";
      else toastType = "success";

      this._showToast(message, toastType);
    }
  }

  updateDetected(label) {
    if (this._detectedNote) {
      this._detectedNote.textContent = label;
    }
  }

  _showToast(message, type) {
    clearTimeout(this._toastTimer);
    this._toast.className = "hud-toast";
    this._toast.textContent = message;
    void this._toast.offsetWidth;
    this._toast.classList.add(type, "visible");

    this._toastTimer = setTimeout(() => {
      this._toast.classList.remove("visible");
    }, 2200);
  }

  destroy() {
    clearTimeout(this._toastTimer);
    if (this._overlay && this._overlay.parentNode) {
      this._overlay.parentNode.removeChild(this._overlay);
    }
    if (this._toast && this._toast.parentNode) {
      this._toast.parentNode.removeChild(this._toast);
    }
  }
}
