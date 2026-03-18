// pitchDetection.js
// Autocorrelation-based pitch detection and note conversion.
//
// How it works (high-level):
// 1) We take a short slice of the microphone waveform (time domain buffer).
// 2) Autocorrelation compares the buffer with time-shifted versions of itself.
//    A repeating waveform lines up best at a shift equal to its period.
// 3) The shift with the strongest correlation is converted to frequency:
//    frequency = sampleRate / period.
// 4) We map frequency to the nearest MIDI note, then to a note name.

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

export function autoCorrelate(buffer, sampleRate) {
  const size = buffer.length;
  let rms = 0;

  for (let i = 0; i < size; i += 1) {
    const val = buffer[i];
    rms += val * val;
  }

  rms = Math.sqrt(rms / size);
  if (rms < 0.01) {
    return null; // Too quiet to trust.
  }

  const maxSamples = Math.floor(size / 2);
  const correlations = new Array(maxSamples);
  let bestOffset = -1;
  let bestCorrelation = 0;
  let lastCorrelation = 1;
  let foundGoodCorrelation = false;

  for (let offset = 0; offset < maxSamples; offset += 1) {
    let correlation = 0;

    for (let i = 0; i < maxSamples; i += 1) {
      correlation += Math.abs(buffer[i] - buffer[i + offset]);
    }

    correlation = 1 - correlation / maxSamples;
    correlations[offset] = correlation;

    if (correlation > 0.9 && correlation > lastCorrelation) {
      foundGoodCorrelation = true;
      if (correlation > bestCorrelation) {
        bestCorrelation = correlation;
        bestOffset = offset;
      }
    } else if (foundGoodCorrelation && correlation < lastCorrelation) {
      break; // Passed the peak.
    }

    lastCorrelation = correlation;
  }

  if (bestOffset > 0) {
    const prev = correlations[bestOffset - 1] || 0;
    const next = correlations[bestOffset + 1] || 0;
    const denom = 2 * (2 * correlations[bestOffset] - next - prev) || 1;
    const shift = (next - prev) / denom;
    const frequency = sampleRate / (bestOffset + shift);

    return {
      frequency,
      rms,
      confidence: bestCorrelation,
    };
  }

  return null;
}

export function frequencyToNoteInfo(frequency) {
  const midi = 69 + 12 * Math.log2(frequency / 440);
  const rounded = Math.round(midi);
  const noteIndex = ((rounded % 12) + 12) % 12;
  const note = NOTE_NAMES[noteIndex];
  const octave = Math.floor(rounded / 12) - 1;
  const cents = Math.round((midi - rounded) * 100);

  return {
    frequency,
    midi: rounded,
    note,
    octave,
    name: `${note}${octave}`,
    cents,
  };
}
