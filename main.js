// main.js
// Ponto de entrada: configuracao da UI e inicializacao do jogo.

import "./src/rendering/NotesBg.js";
import { AudioInput } from "./src/music/AudioInput.js";
import { GameScene } from "./src/scenes/GameScene.js";
import { GAME } from "./src/config/constants.js";

const startButton = document.getElementById("startButton");
const statusEl = document.getElementById("status");
const bgMusicInput = document.getElementById("bgMusicInput");
const songKeySelect = document.getElementById("songKey");
const scaleTypeSelect = document.getElementById("scaleType");
let insertCoinEl = document.getElementById("insert-coin");
const restartButton = document.getElementById("restartButton");

// New UI elements
const testModeBtn = document.getElementById("testMode");
const toggleHint = document.getElementById("toggleHint");
const keyChipsContainer = document.getElementById("keyChips");
const scaleChipsContainer = document.getElementById("scaleChips");
const uploadLabel = document.getElementById("uploadLabel");
const removeMusicBtn = document.getElementById("removeMusic");

let gameInstance = null;

// Template for insert-coin overlay (needed to recreate after restart clears innerHTML)
const INSERT_COIN_HTML = insertCoinEl ? insertCoinEl.outerHTML : "";

// ── Global music player (independent of game) ──
let musicAudio = null; // AudioInput instance for background music
let musicReady = false; // true when a track is decoded and ready

function isTestMode() {
  return testModeBtn.getAttribute("aria-checked") === "true";
}

function setStatus(message) {
  statusEl.textContent = message;
}

// ── Toggle switch ──
testModeBtn.addEventListener("click", () => {
  const active = !isTestMode();
  testModeBtn.setAttribute("aria-checked", String(active));
  toggleHint.textContent = active ? "Teclado" : "Microfone";
  syncStartButtonLabel();
});

function syncStartButtonLabel() {
  const svg = startButton.querySelector("svg");
  const svgHtml = svg ? svg.outerHTML : "";
  if (isTestMode()) {
    startButton.innerHTML = svgHtml + " JOGAR (TESTE)";
  } else {
    startButton.innerHTML = svgHtml + " JOGAR";
  }
}

// ── Key chips → sync hidden select ──
keyChipsContainer.addEventListener("click", (e) => {
  const chip = e.target.closest(".key-chip");
  if (!chip) return;
  keyChipsContainer.querySelectorAll(".key-chip").forEach((c) => c.classList.remove("active"));
  chip.classList.add("active");
  songKeySelect.value = chip.dataset.value;
});

// ── Scale chips → sync hidden select ──
scaleChipsContainer.addEventListener("click", (e) => {
  const chip = e.target.closest(".scale-chip");
  if (!chip) return;
  scaleChipsContainer.querySelectorAll(".scale-chip").forEach((c) => c.classList.remove("active"));
  chip.classList.add("active");
  scaleTypeSelect.value = chip.dataset.value;
});

// ── Music helper: ensure AudioInput exists ──
async function ensureMusicAudio() {
  if (musicAudio) return musicAudio;
  musicAudio = new AudioInput({ toleranceCents: 30, smoothing: 0.25 });
  await musicAudio.init({ enableMicrophone: false });
  return musicAudio;
}

function updateMusicUI(fileName) {
  if (fileName) {
    const name = fileName.length > 20 ? fileName.slice(0, 18) + "..." : fileName;
    uploadLabel.textContent = name;
    removeMusicBtn.hidden = false;
  } else {
    uploadLabel.textContent = "Adicionar musica";
    removeMusicBtn.hidden = true;
  }
}

// ── File upload: load + play immediately ──
bgMusicInput.addEventListener("change", async () => {
  const file = bgMusicInput.files?.[0];
  if (!file) {
    removeMusic();
    return;
  }

  try {
    const audio = await ensureMusicAudio();
    await audio.loadBackgroundTrack(file);
    musicReady = true;
    audio.playBackgroundTrack({ loop: true, volume: 0.45 });
    updateMusicUI(file.name);
  } catch (_error) {
    musicReady = false;
    updateMusicUI(null);
    setStatus("Nao foi possivel carregar a musica.");
  }
});

// ── Remove music ──
function removeMusic() {
  if (musicAudio) {
    musicAudio.stopBackgroundTrack();
    musicAudio.backgroundBuffer = null;
  }
  musicReady = false;
  bgMusicInput.value = "";
  updateMusicUI(null);
}

removeMusicBtn.addEventListener("click", (e) => {
  e.preventDefault();
  removeMusic();
});

// ── Coin play button → triggers start ──
function bindCoinPlayBtn() {
  const btn = document.getElementById("coinPlayBtn");
  if (btn) btn.addEventListener("click", () => startButton.click());
}
bindCoinPlayBtn();

// ── Restart button ──
restartButton.addEventListener("click", () => {
  window.dispatchEvent(new Event("pentatonic-restart"));
});

// ── Start game ──
startButton.addEventListener("click", async () => {
  if (gameInstance) {
    return;
  }

  if (typeof window.Phaser === "undefined") {
    setStatus("Erro: Phaser nao carregou. Recarregue a pagina.");
    return;
  }

  const useKeyboard = isTestMode();

  startButton.disabled = true;
  setStatus(
    useKeyboard
      ? "Iniciando modo teste..."
      : "Solicitando acesso ao microfone..."
  );

  // Reuse global musicAudio if it exists, otherwise create a new AudioInput
  const audioInput = musicAudio || new AudioInput({
    toleranceCents: 30,
    smoothing: 0.25,
  });

  if (!audioInput.audioContext) {
    try {
      await audioInput.init({ enableMicrophone: !useKeyboard });
    } catch (_error) {
      startButton.disabled = false;
      setStatus(
        useKeyboard
          ? "Falha ao iniciar audio do navegador."
          : "Microfone indisponivel ou acesso negado."
      );
      return;
    }
  } else if (!useKeyboard && !audioInput.analyser) {
    // musicAudio exists but mic not yet enabled — init mic
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      audioInput.microphoneStream = stream;
      audioInput.analyser = audioInput.audioContext.createAnalyser();
      audioInput.analyser.fftSize = audioInput.fftSize;
      audioInput.buffer = new Float32Array(audioInput.analyser.fftSize);
      const source = audioInput.audioContext.createMediaStreamSource(stream);
      source.connect(audioInput.analyser);
    } catch (_error) {
      startButton.disabled = false;
      setStatus("Microfone indisponivel ou acesso negado.");
      return;
    }
  }

  // Keep musicAudio in sync
  if (!musicAudio) musicAudio = audioInput;

  // Restart music from the beginning when game starts
  if (musicReady) {
    audioInput.playBackgroundTrack({ loop: true, volume: 0.45 });
  }

  const bgFile = bgMusicInput.files?.[0];
  const songKey = songKeySelect.value;
  const scaleType = scaleTypeSelect.value;

  const config = {
    type: Phaser.AUTO,
    parent: "game-container",
    backgroundColor: GAME.backgroundColor,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME.width,
      height: GAME.height,
    },
    scene: [
      new GameScene(audioInput, {
        songKey,
        scaleType,
        inputMode: useKeyboard ? "keyboard" : "instrument",
        backgroundTrackName: musicReady && bgFile ? bgFile.name : "",
        onStatus: setStatus,
        musicManagedExternally: true,
      }),
    ],
  };

  const readyMessage = useKeyboard
    ? "Modo teste ativo. Use 1-5 para notas e 0 para forcar queda."
    : "Microfone ativo. Toque as notas para subir.";

  try {
    if (insertCoinEl) insertCoinEl.classList.add("hidden");
    gameInstance = new Phaser.Game(config);
  } catch (error) {
    startButton.disabled = false;
    const message =
      error && error.message ? error.message : "erro desconhecido";
    setStatus(`Falha ao iniciar o jogo: ${message}`);
    return;
  }

  setStatus(readyMessage);
  startButton.style.display = "none";
  restartButton.hidden = false;
});

// ── Restart handler (full restart, keeps config) ──
window.addEventListener("pentatonic-restart", () => {
  if (gameInstance) {
    gameInstance.destroy(true);
    gameInstance = null;
  }

  // Clear the game container (Phaser leaves canvas behind)
  const container = document.getElementById("game-container");
  container.innerHTML = "";

  // Recreate insert-coin overlay (innerHTML="" destroyed it)
  container.insertAdjacentHTML("beforeend", INSERT_COIN_HTML);
  insertCoinEl = document.getElementById("insert-coin");
  bindCoinPlayBtn();

  // Remove any leftover HUD toast
  document.querySelectorAll(".hud-toast").forEach((el) => el.remove());

  // Restore start button, hide restart
  startButton.style.display = "";
  startButton.disabled = false;
  restartButton.hidden = true;
  syncStartButtonLabel();
  setStatus("Configuracoes mantidas. Clique em jogar para reiniciar.");
});
