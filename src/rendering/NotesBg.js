// Falling SVG musical notes + instruments background
const NOTE_SVGS = [
  // Quarter note (semínima)
  `<svg viewBox="0 0 24 40" width="24" height="40"><ellipse cx="8" cy="34" rx="7" ry="5" /><rect x="14" y="4" width="2.5" height="30" rx="1" /></svg>`,
  // Eighth note (colcheia)
  `<svg viewBox="0 0 28 40" width="28" height="40"><ellipse cx="8" cy="34" rx="7" ry="5" /><rect x="14" y="4" width="2.5" height="30" rx="1" /><path d="M16.5 4 Q24 10 20 18" stroke="currentColor" stroke-width="2.5" fill="none" /></svg>`,
  // Double eighth (colcheia dupla)
  `<svg viewBox="0 0 36 40" width="36" height="40"><ellipse cx="8" cy="34" rx="7" ry="5" /><ellipse cx="26" cy="34" rx="7" ry="5" /><rect x="14" y="4" width="2.5" height="30" rx="1" /><rect x="22" y="8" width="2.5" height="26" rx="1" /><rect x="14" y="4" width="12" height="2.5" rx="1" /></svg>`,
  // Treble clef (clave de sol simplificada)
  `<svg viewBox="0 0 24 44" width="24" height="44"><path d="M12 2 C6 8 4 16 8 22 C12 28 16 24 14 18 C12 12 8 14 10 20 C12 26 18 30 16 38 C14 42 10 42 10 38" stroke="currentColor" stroke-width="2.2" fill="none" /></svg>`,
];

const INSTRUMENT_SVGS = [
  // Guitarra elétrica (Stratocaster style)
  `<svg viewBox="0 0 32 80" width="32" height="80">
    <rect x="14.5" y="2" width="3" height="50" rx="1.5" fill="currentColor"/>
    <rect x="12" y="2" width="2" height="8" rx="1" fill="currentColor" opacity="0.6"/>
    <rect x="18" y="2" width="2" height="8" rx="1" fill="currentColor" opacity="0.6"/>
    <rect x="12" y="4" width="8" height="1.5" rx="0.5" fill="currentColor" opacity="0.5"/>
    <path d="M8 52 Q6 54 5 58 Q4 63 6 67 Q8 70 10 72 L12 74 Q14 76 16 76 Q18 76 20 74 L22 72 Q24 70 26 67 Q28 63 27 58 Q26 54 24 52 Q20 48 16 48 Q12 48 8 52Z" fill="currentColor"/>
    <circle cx="12" cy="62" r="1.2" fill="currentColor" opacity="0.3"/>
    <circle cx="16" cy="62" r="1.2" fill="currentColor" opacity="0.3"/>
    <circle cx="20" cy="62" r="1.2" fill="currentColor" opacity="0.3"/>
    <line x1="14" y1="10" x2="14" y2="60" stroke="currentColor" stroke-width="0.3" opacity="0.4"/>
    <line x1="16" y1="10" x2="16" y2="60" stroke="currentColor" stroke-width="0.3" opacity="0.4"/>
    <line x1="18" y1="10" x2="18" y2="60" stroke="currentColor" stroke-width="0.3" opacity="0.4"/>
  </svg>`,

  // Violão (acoustic guitar)
  `<svg viewBox="0 0 34 82" width="34" height="82">
    <rect x="15.5" y="2" width="3" height="46" rx="1.5" fill="currentColor"/>
    <rect x="13" y="2" width="2" height="7" rx="1" fill="currentColor" opacity="0.6"/>
    <rect x="19" y="2" width="2" height="7" rx="1" fill="currentColor" opacity="0.6"/>
    <rect x="13" y="4" width="8" height="1.5" rx="0.5" fill="currentColor" opacity="0.5"/>
    <ellipse cx="17" cy="56" rx="10" ry="7" fill="currentColor"/>
    <ellipse cx="17" cy="69" rx="13" ry="10" fill="currentColor"/>
    <circle cx="17" cy="67" r="4" fill="currentColor" opacity="0.25"/>
    <line x1="15" y1="10" x2="15" y2="65" stroke="currentColor" stroke-width="0.3" opacity="0.4"/>
    <line x1="17" y1="10" x2="17" y2="65" stroke="currentColor" stroke-width="0.3" opacity="0.4"/>
    <line x1="19" y1="10" x2="19" y2="65" stroke="currentColor" stroke-width="0.3" opacity="0.4"/>
  </svg>`,

  // Baixo (bass guitar)
  `<svg viewBox="0 0 30 90" width="30" height="90">
    <rect x="13.5" y="2" width="3" height="58" rx="1.5" fill="currentColor"/>
    <rect x="11" y="2" width="2.5" height="9" rx="1" fill="currentColor" opacity="0.6"/>
    <rect x="16.5" y="2" width="2.5" height="9" rx="1" fill="currentColor" opacity="0.6"/>
    <rect x="11" y="4" width="8" height="1.5" rx="0.5" fill="currentColor" opacity="0.5"/>
    <path d="M7 60 Q4 64 4 70 Q4 76 7 80 Q10 84 15 84 Q20 84 23 80 Q26 76 26 70 Q26 64 23 60 Q20 56 15 56 Q10 56 7 60Z" fill="currentColor"/>
    <circle cx="11" cy="70" r="1.5" fill="currentColor" opacity="0.3"/>
    <circle cx="19" cy="70" r="1.5" fill="currentColor" opacity="0.3"/>
    <line x1="14" y1="12" x2="14" y2="68" stroke="currentColor" stroke-width="0.4" opacity="0.4"/>
    <line x1="16" y1="12" x2="16" y2="68" stroke="currentColor" stroke-width="0.4" opacity="0.4"/>
  </svg>`,

  // Guitarra V (Flying V style)
  `<svg viewBox="0 0 36 82" width="36" height="82">
    <rect x="16" y="2" width="3" height="44" rx="1.5" fill="currentColor"/>
    <rect x="14" y="2" width="2" height="7" rx="1" fill="currentColor" opacity="0.6"/>
    <rect x="19" y="2" width="2" height="7" rx="1" fill="currentColor" opacity="0.6"/>
    <path d="M17.5 44 L4 78 Q3 80 5 80 L14 80 Q16 80 17 78 L17.5 72 L18 78 Q19 80 21 80 L30 80 Q32 80 31 78 L17.5 44Z" fill="currentColor"/>
    <circle cx="12" cy="68" r="1" fill="currentColor" opacity="0.3"/>
    <circle cx="23" cy="68" r="1" fill="currentColor" opacity="0.3"/>
    <line x1="16" y1="10" x2="16" y2="64" stroke="currentColor" stroke-width="0.3" opacity="0.4"/>
    <line x1="18" y1="10" x2="18" y2="64" stroke="currentColor" stroke-width="0.3" opacity="0.4"/>
  </svg>`,

  // Guitarra Les Paul style
  `<svg viewBox="0 0 32 80" width="32" height="80">
    <rect x="14" y="2" width="3" height="46" rx="1.5" fill="currentColor"/>
    <rect x="12" y="2" width="2" height="8" rx="1" fill="currentColor" opacity="0.6"/>
    <rect x="17" y="2" width="2" height="8" rx="1" fill="currentColor" opacity="0.6"/>
    <rect x="12" y="4" width="7" height="1.5" rx="0.5" fill="currentColor" opacity="0.5"/>
    <ellipse cx="16" cy="58" rx="12" ry="9" fill="currentColor"/>
    <ellipse cx="16" cy="68" rx="14" ry="10" fill="currentColor"/>
    <circle cx="11" cy="60" r="1.2" fill="currentColor" opacity="0.3"/>
    <circle cx="21" cy="60" r="1.2" fill="currentColor" opacity="0.3"/>
    <circle cx="11" cy="68" r="1.2" fill="currentColor" opacity="0.3"/>
    <circle cx="21" cy="68" r="1.2" fill="currentColor" opacity="0.3"/>
    <line x1="14" y1="10" x2="14" y2="66" stroke="currentColor" stroke-width="0.3" opacity="0.4"/>
    <line x1="16" y1="10" x2="16" y2="66" stroke="currentColor" stroke-width="0.3" opacity="0.4"/>
    <line x1="18" y1="10" x2="18" y2="66" stroke="currentColor" stroke-width="0.3" opacity="0.4"/>
  </svg>`,
];

const ALL_ITEMS = [
  ...NOTE_SVGS.map((svg) => ({ svg, type: "note" })),
  ...INSTRUMENT_SVGS.map((svg) => ({ svg, type: "instrument" })),
];

const ITEM_COUNT = 40;
const container = document.getElementById("notes-bg");

if (container) {
  for (let i = 0; i < ITEM_COUNT; i++) {
    const item = ALL_ITEMS[Math.floor(Math.random() * ALL_ITEMS.length)];
    const el = document.createElement("span");
    el.className = item.type === "instrument" ? "note instrument" : "note";
    el.innerHTML = item.svg;

    const left = Math.random() * 100;
    const scale = 0.3 + Math.random() * 2.2;
    const fallDuration = 6 + Math.random() * 30;
    const pulseDuration = 1.5 + Math.random() * 5;
    const delay = Math.random() * fallDuration;

    el.style.left = `${left}%`;
    el.style.setProperty("--item-scale", scale);
    el.style.animationDuration = `${fallDuration}s, ${pulseDuration}s`;
    el.style.animationDelay = `-${delay}s, -${Math.random() * pulseDuration}s`;

    container.appendChild(el);
  }
}

export {};
