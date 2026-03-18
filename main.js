// main.js

import { AudioInput } from "./audio.js";
import { GameScene } from "./gameScene.js";

const startButton = document.getElementById("startButton");
const statusEl = document.getElementById("status");

let gameInstance = null;

function getSelectedMode() {
  const checked = document.querySelector("input[name='mode']:checked");
  return checked ? checked.value : "perception";
}

startButton.addEventListener("click", async () => {
  if (gameInstance) {
    return;
  }

  startButton.disabled = true;
  statusEl.textContent = "Solicitando acesso ao microfone...";

  const audioInput = new AudioInput();

  try {
    await audioInput.init();
  } catch (error) {
    startButton.disabled = false;
    statusEl.textContent = "Microfone não disponível ou acesso negado.";
    return;
  }

  statusEl.textContent = "Microfone pronto. Toque uma nota para pular!";
  startButton.style.display = "none";

  const mode = getSelectedMode();
  const useTranspose = document.getElementById("useTranspose").checked;
  const useVariant = document.getElementById("useVariant").checked;

  const config = {
    type: Phaser.AUTO,
    parent: "game-container",
    backgroundColor: "#b8e0ff",
    physics: {
      default: "arcade",
      arcade: {
        gravity: { y: 980 },
        debug: false,
      },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 960,
      height: 540,
    },
    scene: [
      new GameScene(audioInput, {
        mode,
        perceptionOptions: {
          useTranspose,
          useVariant,
        },
      }),
    ],
  };

  gameInstance = new Phaser.Game(config);
});
