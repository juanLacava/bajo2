// ASCII bass tab → AlphaTex converter.
// Strings in AlphaTex are numbered high→low: 1=G, 2=D, 3=A, 4=E.

const STRING_TO_NUMBER = { G: 1, D: 2, A: 3, E: 4 };
const STRINGS = ["G", "D", "A", "E"];

// Durations expressible in AlphaTex as power-of-2 (with optional dot), in sixteenths.
const DURATIONS = [
  { sixteenths: 1, code: 16, dotted: false },
  { sixteenths: 2, code: 8, dotted: false },
  { sixteenths: 3, code: 8, dotted: true },
  { sixteenths: 4, code: 4, dotted: false },
  { sixteenths: 6, code: 4, dotted: true },
  { sixteenths: 8, code: 2, dotted: false },
  { sixteenths: 12, code: 2, dotted: true },
  { sixteenths: 16, code: 1, dotted: false }
];

function splitGreedy(sixteenths) {
  const parts = [];
  let remaining = Math.max(1, Math.round(sixteenths));
  while (remaining > 0) {
    let pick = DURATIONS[0];
    for (const entry of DURATIONS) {
      if (entry.sixteenths <= remaining) pick = entry;
    }
    parts.push(pick);
    remaining -= pick.sixteenths;
  }
  return parts;
}

function parseStringBars(asciiTab) {
  const bodies = {};
  for (const line of String(asciiTab || "").split("\n")) {
    const match = line.match(/^([EADG])\|(.*)$/);
    if (match) bodies[match[1]] = match[2];
  }
  const bars = {};
  for (const stringName of STRINGS) {
    const body = bodies[stringName] || "";
    bars[stringName] = body.split("|").filter((segment) => segment.length > 0);
  }
  const barCount = Math.max(0, ...STRINGS.map((s) => bars[s].length));
  return { bars, barCount };
}

const ARTICULATION_MAP = { h: "h", p: "p", "/": "sl", "\\": "sl" };

function collectBarEvents(bars, barIndex) {
  const barLen = Math.max(...STRINGS.map((s) => (bars[s][barIndex] || "").length), 1);
  const events = [];
  let col = 0;
  const pendingArticulation = {};
  while (col < barLen) {
    const notes = [];
    let advance = 1;
    for (const stringName of STRINGS) {
      const body = bars[stringName][barIndex] || "";
      const ch = body[col];
      if (ch && /\d/.test(ch)) {
        let fretText = ch;
        let next = col + 1;
        while (next < body.length && /\d/.test(body[next])) {
          fretText += body[next];
          next += 1;
        }
        const articulation = pendingArticulation[stringName];
        pendingArticulation[stringName] = null;
        const isGhost = /^x$/i.test(ch);
        notes.push({ string: STRING_TO_NUMBER[stringName], fret: Number(fretText), articulation, ghost: isGhost });
        advance = Math.max(advance, fretText.length);
      } else if (ch && ARTICULATION_MAP[ch]) {
        pendingArticulation[stringName] = ARTICULATION_MAP[ch];
      } else if (ch && /^x$/i.test(ch)) {
        notes.push({ string: STRING_TO_NUMBER[stringName], fret: 0, ghost: true });
      }
    }
    if (notes.length) {
      events.push({ col, notes });
      col += advance;
    } else {
      col += 1;
    }
  }

  for (let i = 0; i < events.length; i += 1) {
    const next = i + 1 < events.length ? events[i + 1].col : barLen;
    events[i].chars = next - events[i].col;
  }
  if (!events.length) {
    events.push({ col: 0, notes: [], chars: barLen, rest: true });
  } else if (events[0].col > 0) {
    events.unshift({ col: 0, notes: [], chars: events[0].col, rest: true });
  }
  return { events, barLen };
}

function noteEffects(note) {
  const fx = [];
  if (note.articulation === "h") fx.push("{h}");
  else if (note.articulation === "p") fx.push("{h}"); // alphatex uses {h} for hammer/pull
  else if (note.articulation === "sl") fx.push("{sl}");
  if (note.ghost) fx.push("{g}");
  return fx.join("");
}

function formatNote(notes) {
  if (notes.length === 1) return `${notes[0].fret}.${notes[0].string}${noteEffects(notes[0])}`;
  return `(${notes.map((n) => `${n.fret}.${n.string}${noteEffects(n)}`).join(" ")})`;
}

function formatTiedContinuation(notes) {
  if (!notes.length) return "r";
  if (notes.length === 1) return `-.${notes[0].string}`;
  return `(${notes.map((n) => `-.${n.string}`).join(" ")})`;
}

function escapeTitle(value) {
  return String(value || "Ejercicio").replace(/"/g, "'");
}

export function asciiTabToAlphaTex(asciiTab, { tempo = 80, title = "Ejercicio" } = {}) {
  const { bars, barCount } = parseStringBars(asciiTab);
  const texBars = [];
  let lastDurationCode = null;

  for (let barIndex = 0; barIndex < barCount; barIndex += 1) {
    const { events, barLen } = collectBarEvents(bars, barIndex);
    const sixteenthsPerChar = 16 / Math.max(1, barLen);
    const tokens = [];

    for (const event of events) {
      const sixteenths = Math.max(1, Math.round(event.chars * sixteenthsPerChar));
      const parts = splitGreedy(sixteenths);
      const hasNotes = event.notes && event.notes.length > 0;
      parts.forEach((part, index) => {
        const durToken = part.code !== lastDurationCode ? `:${part.code} ` : "";
        lastDurationCode = part.code;
        const dot = part.dotted ? "{d}" : "";
        if (index === 0 && hasNotes) {
          tokens.push(`${durToken}${formatNote(event.notes)}${dot}`);
        } else if (hasNotes) {
          tokens.push(`${durToken}${formatTiedContinuation(event.notes)}${dot}`);
        } else {
          tokens.push(`${durToken}r${dot}`);
        }
      });
    }
    texBars.push(tokens.join(" "));
  }

  const body = texBars.length ? `${texBars.join(" | ")} |` : ":4 r r r r |";
  return [
    `\\title "${escapeTitle(title)}"`,
    `\\tempo ${tempo}`,
    `\\tuning(G2 D2 A1 E1)`,
    `\\instrument(33)`,
    `\\ts(4 4)`,
    `\\clef(F4)`,
    `.`,
    body
  ].join("\n");
}
