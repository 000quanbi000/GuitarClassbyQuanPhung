export const NOTES_SHARP = [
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
] as const;

export const NOTES_FLAT = [
  "C",
  "Db",
  "D",
  "Eb",
  "E",
  "F",
  "Gb",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
] as const;

export const SOLFEGE_MAP: Record<string, string> = {
  C: "Đô",
  "C#": "Đô#",
  Db: "Rêb",
  D: "Rê",
  "D#": "Rê#",
  Eb: "Mib",
  E: "Mi",
  F: "Fa",
  "F#": "Fa#",
  Gb: "Solb",
  G: "Sol",
  "G#": "Sol#",
  Ab: "Lab",
  A: "La",
  "A#": "La#",
  Bb: "Sib",
  B: "Si",
};

export interface Tuning {
  id: string;
  name: string;
  label: string;
  /** MIDI numbers from string 6 (lowest pitch) to string 1 (highest pitch) */
  midi: [number, number, number, number, number, number];
}

export const TUNINGS: Tuning[] = [
  {
    id: "standard",
    name: "Standard (Chuẩn)",
    label: "E A D G B E",
    midi: [40, 45, 50, 55, 59, 64], // E2, A2, D3, G3, B3, E4
  },
  {
    id: "drop-d",
    name: "Drop D (Rock/Metal)",
    label: "D A D G B E",
    midi: [38, 45, 50, 55, 59, 64],
  },
  {
    id: "eb-standard",
    name: "Eb Standard (-1/2 cung)",
    label: "Eb Ab Db Gb Bb Eb",
    midi: [39, 44, 49, 54, 58, 63],
  },
];

export interface FretNoteInfo {
  stringNumber: number; // 6 (low E) to 1 (high E)
  stringIndex: number; // 0 (low E) to 5 (high E)
  fret: number; // 0..24
  midi: number;
  pitchClass: number; // 0..11 (C=0)
  noteName: string; // e.g. "C#" or "Db"
  octave: number; // e.g. 3
  fullNote: string; // e.g. "C#3"
  solfege: string; // e.g. "Đô#"
  frequency: number;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function getNoteName(pitchClass: number, useFlats = false): string {
  const idx = ((pitchClass % 12) + 12) % 12;
  return useFlats ? NOTES_FLAT[idx] : NOTES_SHARP[idx];
}

export function getFretNote(
  stringIndex: number,
  fret: number,
  tuning: Tuning = TUNINGS[0],
  useFlats = false
): FretNoteInfo {
  const midi = tuning.midi[stringIndex] + fret;
  const pitchClass = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  const noteName = getNoteName(pitchClass, useFlats);
  return {
    stringNumber: 6 - stringIndex,
    stringIndex,
    fret,
    midi,
    pitchClass,
    noteName,
    octave,
    fullNote: `${noteName}${octave}`,
    solfege: SOLFEGE_MAP[noteName] ?? noteName,
    frequency: midiToFrequency(midi),
  };
}

export interface ScaleDefinition {
  id: string;
  name: string;
  intervals: number[];
}

export const SCALES: ScaleDefinition[] = [
  { id: "none", name: "Không chọn âm giai", intervals: [] },
  { id: "major", name: "Trưởng (Major)", intervals: [0, 2, 4, 5, 7, 9, 11] },
  {
    id: "natural-minor",
    name: "Thứ tự nhiên (Natural Minor)",
    intervals: [0, 2, 3, 5, 7, 8, 10],
  },
  {
    id: "minor-pentatonic",
    name: "Ngũ cung thứ (Minor Pentatonic)",
    intervals: [0, 3, 5, 7, 10],
  },
  {
    id: "major-pentatonic",
    name: "Ngũ cung trưởng (Major Pentatonic)",
    intervals: [0, 2, 4, 7, 9],
  },
  {
    id: "blues",
    name: "Blues Scale",
    intervals: [0, 3, 5, 6, 7, 10],
  },
];

export function getScalePitchClasses(
  rootPitchClass: number,
  scaleId: string
): Set<number> {
  const scale = SCALES.find((s) => s.id === scaleId);
  if (!scale || scale.intervals.length === 0) return new Set();
  return new Set(scale.intervals.map((iv) => (rootPitchClass + iv) % 12));
}

export function noteNameToPitchClass(note: string): number {
  const sharpIdx = NOTES_SHARP.indexOf(note as (typeof NOTES_SHARP)[number]);
  if (sharpIdx !== -1) return sharpIdx;
  const flatIdx = NOTES_FLAT.indexOf(note as (typeof NOTES_FLAT)[number]);
  return flatIdx !== -1 ? flatIdx : 0;
}
