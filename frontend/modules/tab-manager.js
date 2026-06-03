import { lessons } from "../lesson-data.js";

export function slugifyFileName(value) {
  return String(value || "cancion")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "cancion";
}

export const stringMidi = {
  E: 40,
  A: 45,
  D: 50,
  G: 55
};

export function transposeTab(tab, semitones) {
  return String(tab || "").split("\n").map((line) => {
    const match = line.match(/^([EADG])\|(.*)$/);
    if (!match) return line;
    return `${match[1]}|${match[2].replace(/\d+/g, (fretText) => {
      const fret = Number(fretText);
      if (!Number.isFinite(fret)) return fretText;
      return String(Math.max(0, Math.min(24, fret + semitones)));
    })}`;
  }).join("\n");
}

export function parseTabLayout(tab) {
  const lines = String(tab || "").split("\n").map((line) => {
    const match = line.match(/^([EADG])\|(.*)$/);
    return match ? { stringName: match[1], body: match[2] } : null;
  }).filter(Boolean);
  const events = [];
  for (const line of lines) {
    for (let column = 0; column < line.body.length; column += 1) {
      const char = line.body[column];
      if (/\d/.test(char)) {
        let fretText = char;
        let cursor = column + 1;
        while (/\d/.test(line.body[cursor] || "")) {
          fretText += line.body[cursor];
          cursor += 1;
        }
        const fret = Number(fretText);
        if (Number.isFinite(fret)) {
          events.push({
            stringName: line.stringName,
            column,
            width: fretText.length,
            fret,
            midi: stringMidi[line.stringName] + fret
          });
        }
        column = cursor - 1;
      } else if (char.toLowerCase() === "x") {
        events.push({
          stringName: line.stringName,
          column,
          width: 1,
          fret: null,
          ghost: true,
          midi: null
        });
      }
    }
  }
  events.sort((a, b) => a.column - b.column || stringMidi[a.stringName] - stringMidi[b.stringName]);
  return { lines, events };
}

export function clearTabNotes(body) {
  let output = "";
  for (let index = 0; index < body.length; index += 1) {
    const char = body[index];
    output += /\d/.test(char) || char.toLowerCase() === "x" ? "-" : char;
  }
  return output;
}

export function playablePositionForMidi(midi, preferredStringName = "E") {
  const stringNames = ["E", "A", "D", "G"];
  const preferredIndex = stringNames.indexOf(preferredStringName);
  const candidates = stringNames.map((stringName, index) => ({
    stringName,
    fret: midi - stringMidi[stringName],
    distance: Math.abs(index - preferredIndex)
  })).filter((candidate) => candidate.fret >= 0 && candidate.fret <= 24);
  candidates.sort((a, b) => a.distance - b.distance || a.fret - b.fret);
  return candidates[0] || null;
}

export function renderTabFromEvents(tab, events) {
  const { lines } = parseTabLayout(tab);
  const grids = new Map(lines.map((line) => [line.stringName, clearTabNotes(line.body).split("")]));
  for (const event of events) {
    const grid = grids.get(event.stringName);
    if (!grid || event.column >= grid.length || grid[event.column] === "|") continue;
    const text = event.ghost ? "x" : String(event.fret);
    for (let offset = 0; offset < text.length && event.column + offset < grid.length; offset += 1) {
      if (grid[event.column + offset] === "|") break;
      grid[event.column + offset] = text[offset];
    }
  }
  return lines.map((line) => `${line.stringName}|${(grids.get(line.stringName) || []).join("")}`).join("\n");
}

export function simplifyTabByPulse(tab) {
  const { events } = parseTabLayout(tab);
  return renderTabFromEvents(tab, events.filter((event, index) => event.ghost || index % 2 === 0));
}

export function ghostNoteTab(tab) {
  const { events } = parseTabLayout(tab);
  return renderTabFromEvents(tab, events.map((event, index) => {
    if (event.ghost || index % 4 !== 1) return event;
    return { ...event, ghost: true, fret: null, midi: null, width: 1 };
  }));
}

export function octaveRegisterTab(tab) {
  const { events } = parseTabLayout(tab);
  return renderTabFromEvents(tab, events.map((event, index) => {
    if (event.ghost || index % 3 !== 1) return event;
    const position = playablePositionForMidi(event.midi + 12, event.stringName)
      || playablePositionForMidi(event.midi - 12, event.stringName);
    return position ? { ...event, ...position, midi: stringMidi[position.stringName] + position.fret } : event;
  }));
}

export function rootFifthAnchorTab(tab) {
  const { events } = parseTabLayout(tab);
  const firstNote = events.find((event) => !event.ghost && Number.isFinite(event.midi));
  if (!firstNote) return tab;
  const root = firstNote.midi;
  const fifth = root + 7;
  return renderTabFromEvents(tab, events.map((event, index) => {
    if (event.ghost) return event;
    const targetMidi = index % 2 === 0 ? root : fifth;
    const position = playablePositionForMidi(targetMidi, event.stringName);
    return position ? { ...event, ...position, midi: stringMidi[position.stringName] + position.fret } : event;
  }));
}

export function chromaticApproachTab(tab) {
  const { events } = parseTabLayout(tab);
  return renderTabFromEvents(tab, events.map((event, index) => {
    if (event.ghost || index % 4 !== 3 || !Number.isFinite(event.fret) || event.fret <= 0) return event;
    return { ...event, fret: event.fret - 1, midi: event.midi - 1 };
  }));
}

export function rotateSegment(segment, steps) {
  if (!segment || segment.length < 2) return segment;
  const normalizedSteps = ((steps % segment.length) + segment.length) % segment.length;
  return `${segment.slice(-normalizedSteps)}${segment.slice(0, -normalizedSteps)}`;
}

export function rotateTab(tab, steps) {
  return String(tab || "").split("\n").map((line) => {
    const match = line.match(/^([EADG])\|(.*)$/);
    if (!match) return line;
    return `${match[1]}|${match[2].split("|").map((segment) => rotateSegment(segment, steps)).join("|")}`;
  }).join("\n");
}

export function getExerciseVariants(lesson, language) {
  if (!lesson?.tab?.trim()) return [];
  return [
    { label: language === "en" ? "Root-fifth anchor variation" : "Variante ancla raiz-quinta", tab: rootFifthAnchorTab(lesson.tab) },
    { label: language === "en" ? "Octave register variation" : "Variante de octavas y registro", tab: octaveRegisterTab(lesson.tab) },
    { label: language === "en" ? "Muting and ghost-note variation" : "Variante de muting y ghost notes", tab: ghostNoteTab(lesson.tab) },
    { label: language === "en" ? "Chromatic approach variation" : "Variante de aproximacion cromatica", tab: chromaticApproachTab(lesson.tab) },
    { label: language === "en" ? "Pulse simplification variation" : "Variante de pulso simplificado", tab: simplifyTabByPulse(lesson.tab) },
    { label: language === "en" ? "Variation shifted 1 subdivision" : "Variante desplazada 1 subdivision", tab: rotateTab(lesson.tab, 1) },
    { label: language === "en" ? "Variation +2 semitones" : "Variante +2 semitonos", tab: transposeTab(lesson.tab, 2) },
    { label: language === "en" ? "Variation -2 semitones" : "Variante -2 semitonos", tab: transposeTab(lesson.tab, -2) }
  ];
}
