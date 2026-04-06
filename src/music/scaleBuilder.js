// src/music/scaleBuilder.js
// Construcao de escalas pentatonicas.

import { NOTE_NAMES, NOTE_INDEX, PENTATONIC_INTERVALS } from "./noteConstants.js";

export function buildPentatonic(root, scaleType) {
  const rootIndex = NOTE_INDEX[root] ?? NOTE_INDEX.A;
  const intervals = PENTATONIC_INTERVALS[scaleType] || PENTATONIC_INTERVALS.minor;

  return intervals.map((interval) => NOTE_NAMES[(rootIndex + interval) % 12]);
}

export function findOffScaleNote(allowedSet) {
  return NOTE_NAMES.find((note) => !allowedSet.has(note)) || "C#";
}
