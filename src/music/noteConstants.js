// src/music/noteConstants.js
// Constantes musicais compartilhadas entre modulos.

export const NOTE_NAMES = [
  "C", "C#", "D", "D#", "E", "F",
  "F#", "G", "G#", "A", "A#", "B",
];

export const NOTE_INDEX = NOTE_NAMES.reduce((acc, note, index) => {
  acc[note] = index;
  return acc;
}, {});

export const PENTATONIC_INTERVALS = {
  minor: [0, 3, 5, 7, 10],
  major: [0, 2, 4, 7, 9],
};
