// src/config/constants.js
// Configuracoes centrais do jogo.

export const GAME = {
  width: 960,
  height: 540,
  backgroundColor: "#100b19",
};

export const TOWER = {
  platformCount: 18,
  platformGap: 118,
  laneOffsets: [-190, -60, 70, 200],
  laneJitter: 14,
};

export const PLAYER = {
  spriteWidth: 28,
  spriteHeight: 34,
  shadowWidth: 38,
  shadowHeight: 12,
};

export const PITCH = {
  noteCooldownMs: 240,
  differentNoteCooldownMs: 110,
  minConfidence: 0.9,
  minRms: 0.01,
};

export const CAMERA = {
  lerpX: 0.08,
  lerpY: 0.08,
  deadzoneWidth: 220,
  deadzoneHeight: 120,
  parallaxMoon: 0.25,
  parallaxStars: 0.15,
};
