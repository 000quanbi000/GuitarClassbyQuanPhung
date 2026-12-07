import { NOTES_FLAT, NOTES_SHARP } from "@/lib/music-theory";

export type ChordCategory = "basic" | "barre" | "advanced";

export interface ChordBarre {
  fret: number;
  /** String index 0 = low E (6), 5 = high E (1) */
  fromString: number;
  toString: number;
}

export interface ChordDefinition {
  id: string;
  symbol: string;
  /** Optional enharmonic alias for search (e.g. C# <-> Db) */
  aliases?: string[];
  nameVi: string;
  category: ChordCategory;
  difficulty: 1 | 2 | 3;
  root: string;
  /** Pitch class 0..11 (C=0, C#/Db=1, ..., B=11) */
  rootPitchClass: number;
  formula: string;
  notes: string[];
  /** Fret per string from string 6 (low E) to string 1 (high E). null = muted (x), 0 = open */
  frets: [
    number | null,
    number | null,
    number | null,
    number | null,
    number | null,
    number | null,
  ];
  /** Finger number per string (1=trỏ, 2=giữa, 3=áp út, 4=út). null = open or muted */
  fingers: [
    number | null,
    number | null,
    number | null,
    number | null,
    number | null,
    number | null,
  ];
  baseFret: number;
  barre?: ChordBarre;
  tip: string;
}

export const CHORD_CATEGORIES: {
  id: ChordCategory;
  label: string;
  description: string;
}[] = [
  {
    id: "basic",
    label: "Cơ bản (Open)",
    description: "Hợp âm mở ở 3 ngăn đầu, nền tảng cho người mới tập.",
  },
  {
    id: "barre",
    label: "Chặn & Power Chord",
    description: "Đủ 12 giọng Trưởng/Thứ chặn và Power Chord cho guitar điện.",
  },
  {
    id: "advanced",
    label: "Nâng cao (7 / 9 / Sus / Jazz)",
    description: "Đủ 12 giọng Maj7, Min7, Dom7 cùng Sus, Add9, 9th, 13th, Dim7.",
  },
];

export const ROOT_FILTER_OPTIONS: {
  pitchClass: number;
  label: string;
}[] = [
  { pitchClass: 0, label: "C" },
  { pitchClass: 1, label: "C#/Db" },
  { pitchClass: 2, label: "D" },
  { pitchClass: 3, label: "Eb/D#" },
  { pitchClass: 4, label: "E" },
  { pitchClass: 5, label: "F" },
  { pitchClass: 6, label: "F#/Gb" },
  { pitchClass: 7, label: "G" },
  { pitchClass: 8, label: "Ab/G#" },
  { pitchClass: 9, label: "A" },
  { pitchClass: 10, label: "Bb/A#" },
  { pitchClass: 11, label: "B" },
];

interface RootMeta {
  pc: number;
  symbol: string;
  altSymbol?: string;
  vi: string;
  useFlat: boolean;
  /** Lowest comfortable fret on String 6 (Low E = pc 4) */
  eFret: number;
  /** Lowest comfortable fret on String 5 (A = pc 9) */
  aFret: number;
}

const ROOTS: RootMeta[] = [
  { pc: 0, symbol: "C", vi: "Đô", useFlat: false, eFret: 8, aFret: 3 },
  { pc: 1, symbol: "C#", altSymbol: "Db", vi: "Đô Thăng", useFlat: false, eFret: 9, aFret: 4 },
  { pc: 2, symbol: "D", vi: "Rê", useFlat: false, eFret: 10, aFret: 5 },
  { pc: 3, symbol: "Eb", altSymbol: "D#", vi: "Mi Giáng", useFlat: true, eFret: 11, aFret: 6 },
  { pc: 4, symbol: "E", vi: "Mi", useFlat: false, eFret: 12, aFret: 7 },
  { pc: 5, symbol: "F", vi: "Fa", useFlat: true, eFret: 1, aFret: 8 },
  { pc: 6, symbol: "F#", altSymbol: "Gb", vi: "Fa Thăng", useFlat: false, eFret: 2, aFret: 9 },
  { pc: 7, symbol: "G", vi: "Sol", useFlat: false, eFret: 3, aFret: 10 },
  { pc: 8, symbol: "Ab", altSymbol: "G#", vi: "La Giáng", useFlat: true, eFret: 4, aFret: 11 },
  { pc: 9, symbol: "A", vi: "La", useFlat: false, eFret: 5, aFret: 12 },
  { pc: 10, symbol: "Bb", altSymbol: "A#", vi: "Si Giáng", useFlat: true, eFret: 6, aFret: 1 },
  { pc: 11, symbol: "B", vi: "Si", useFlat: false, eFret: 7, aFret: 2 },
];

function buildNotes(rootPc: number, intervals: number[], useFlat: boolean): string[] {
  const table = useFlat ? NOTES_FLAT : NOTES_SHARP;
  return intervals.map((iv) => table[(rootPc + iv) % 12]);
}

function makeAliases(meta: RootMeta, suffix: string): string[] | undefined {
  if (!meta.altSymbol) return undefined;
  return [`${meta.altSymbol}${suffix}`];
}

// 1. Hand-crafted open chords (Basic)
const OPEN_BASIC_CHORDS: ChordDefinition[] = [
  {
    id: "c-major-open",
    symbol: "C",
    nameVi: "Đô Trưởng",
    category: "basic",
    difficulty: 1,
    root: "C",
    rootPitchClass: 0,
    formula: "1 - 3 - 5",
    notes: ["C", "E", "G"],
    frets: [null, 3, 2, 0, 1, 0],
    fingers: [null, 3, 2, null, 1, null],
    baseFret: 1,
    tip: "Tránh gảy dây 6 (Mi trầm). Cong tròn đầu ngón tay để dây 1 và dây 3 vang rõ.",
  },
  {
    id: "g-major-open",
    symbol: "G",
    nameVi: "Sol Trưởng",
    category: "basic",
    difficulty: 1,
    root: "G",
    rootPitchClass: 7,
    formula: "1 - 3 - 5",
    notes: ["G", "B", "D"],
    frets: [3, 2, 0, 0, 0, 3],
    fingers: [2, 1, null, null, null, 3],
    baseFret: 1,
    tip: "Gảy đủ 6 dây. Bạn cũng có thể bấm thêm ngăn 3 dây 2 bằng ngón áp út (G kiểu Rock).",
  },
  {
    id: "d-major-open",
    symbol: "D",
    nameVi: "Rê Trưởng",
    category: "basic",
    difficulty: 1,
    root: "D",
    rootPitchClass: 2,
    formula: "1 - 3 - 5",
    notes: ["D", "F#", "A"],
    frets: [null, null, 0, 2, 3, 2],
    fingers: [null, null, null, 1, 3, 2],
    baseFret: 1,
    tip: "Chỉ gảy từ dây 4 trở xuống. Dựng đứng đầu ngón áp út để không chạm dây 1.",
  },
  {
    id: "a-major-open",
    symbol: "A",
    nameVi: "La Trưởng",
    category: "basic",
    difficulty: 1,
    root: "A",
    rootPitchClass: 9,
    formula: "1 - 3 - 5",
    notes: ["A", "C#", "E"],
    frets: [null, 0, 2, 2, 2, 0],
    fingers: [null, null, 1, 2, 3, null],
    baseFret: 1,
    tip: "Xếp gọn 3 ngón sát nhau trong ngăn 2. Gảy từ dây 5 (La buông).",
  },
  {
    id: "e-major-open",
    symbol: "E",
    nameVi: "Mi Trưởng",
    category: "basic",
    difficulty: 1,
    root: "E",
    rootPitchClass: 4,
    formula: "1 - 3 - 5",
    notes: ["E", "G#", "B"],
    frets: [0, 2, 2, 1, 0, 0],
    fingers: [null, 2, 3, 1, null, null],
    baseFret: 1,
    tip: "Hợp âm nền tảng để suy ra toàn bộ hợp âm chặn (E-shape) dọc cần đàn.",
  },
  {
    id: "a-minor-open",
    symbol: "Am",
    nameVi: "La Thứ",
    category: "basic",
    difficulty: 1,
    root: "A",
    rootPitchClass: 9,
    formula: "1 - b3 - 5",
    notes: ["A", "C", "E"],
    frets: [null, 0, 2, 2, 1, 0],
    fingers: [null, null, 2, 3, 1, null],
    baseFret: 1,
    tip: "Thế bấm giống hệt E Trưởng nhưng dịch xuống 1 dây. Rất dễ chuyển qua lại với C.",
  },
  {
    id: "e-minor-open",
    symbol: "Em",
    nameVi: "Mi Thứ",
    category: "basic",
    difficulty: 1,
    root: "E",
    rootPitchClass: 4,
    formula: "1 - b3 - 5",
    notes: ["E", "G", "B"],
    frets: [0, 2, 2, 0, 0, 0],
    fingers: [null, 2, 3, null, null, null],
    baseFret: 1,
    tip: "Hợp âm dễ bấm nhất trên guitar, chỉ cần 2 ngón tay và gảy đủ 6 dây.",
  },
  {
    id: "d-minor-open",
    symbol: "Dm",
    nameVi: "Rê Thứ",
    category: "basic",
    difficulty: 1,
    root: "D",
    rootPitchClass: 2,
    formula: "1 - b3 - 5",
    notes: ["D", "F", "A"],
    frets: [null, null, 0, 2, 3, 1],
    fingers: [null, null, null, 2, 3, 1],
    baseFret: 1,
    tip: "Gảy từ dây 4 trở xuống. Ngón trỏ bấm sát thanh sắt ngăn 1 để không bị rè tiếng.",
  },
  {
    id: "c7-open",
    symbol: "C7",
    nameVi: "Đô Bảy",
    category: "basic",
    difficulty: 1,
    root: "C",
    rootPitchClass: 0,
    formula: "1 - 3 - 5 - b7",
    notes: ["C", "E", "G", "Bb"],
    frets: [null, 3, 2, 3, 1, 0],
    fingers: [null, 3, 2, 4, 1, null],
    baseFret: 1,
    tip: "Từ thế C Trưởng đặt thêm ngón út vào ngăn 3 dây 3 (nốt Bb) — màu Blues rất rõ.",
  },
  {
    id: "g7-open",
    symbol: "G7",
    nameVi: "Sol Bảy",
    category: "basic",
    difficulty: 1,
    root: "G",
    rootPitchClass: 7,
    formula: "1 - 3 - 5 - b7",
    notes: ["G", "B", "D", "F"],
    frets: [3, 2, 0, 0, 0, 1],
    fingers: [3, 2, null, null, null, 1],
    baseFret: 1,
    tip: "Tạo cảm giác hút mạnh về hợp âm C Trưởng.",
  },
  {
    id: "d7-open",
    symbol: "D7",
    nameVi: "Rê Bảy",
    category: "basic",
    difficulty: 1,
    root: "D",
    rootPitchClass: 2,
    formula: "1 - 3 - 5 - b7",
    notes: ["D", "F#", "A", "C"],
    frets: [null, null, 0, 2, 1, 2],
    fingers: [null, null, null, 2, 1, 3],
    baseFret: 1,
    tip: "Hình tam giác ngược so với D Trưởng, rất hay dùng trong Blues và Folk.",
  },
  {
    id: "a7-open",
    symbol: "A7",
    nameVi: "La Bảy",
    category: "basic",
    difficulty: 1,
    root: "A",
    rootPitchClass: 9,
    formula: "1 - 3 - 5 - b7",
    notes: ["A", "C#", "E", "G"],
    frets: [null, 0, 2, 0, 2, 0],
    fingers: [null, null, 2, null, 3, null],
    baseFret: 1,
    tip: "Cực kỳ thông dụng trong vòng 12-bar Blues tone A và E.",
  },
  {
    id: "e7-open",
    symbol: "E7",
    nameVi: "Mi Bảy",
    category: "basic",
    difficulty: 1,
    root: "E",
    rootPitchClass: 4,
    formula: "1 - 3 - 5 - b7",
    notes: ["E", "G#", "B", "D"],
    frets: [0, 2, 0, 1, 0, 0],
    fingers: [null, 2, null, 1, null, null],
    baseFret: 1,
    tip: "Chỉ cần nhấc ngón áp út khỏi thế E Trưởng là có ngay E7.",
  },
  {
    id: "am7-open",
    symbol: "Am7",
    nameVi: "La Thứ Bảy",
    category: "basic",
    difficulty: 1,
    root: "A",
    rootPitchClass: 9,
    formula: "1 - b3 - 5 - b7",
    notes: ["A", "C", "E", "G"],
    frets: [null, 0, 2, 0, 1, 0],
    fingers: [null, null, 2, null, 1, null],
    baseFret: 1,
    tip: "Nhấc ngón áp út khỏi thế Am để mở dây 3 (nốt G). Âm thanh nhẹ nhàng, hiện đại.",
  },
  {
    id: "em7-open",
    symbol: "Em7",
    nameVi: "Mi Thứ Bảy",
    category: "basic",
    difficulty: 1,
    root: "E",
    rootPitchClass: 4,
    formula: "1 - b3 - 5 - b7",
    notes: ["E", "G", "B", "D"],
    frets: [0, 2, 0, 0, 0, 0],
    fingers: [null, 2, null, null, null, null],
    baseFret: 1,
    tip: "Chỉ cần đúng 1 ngón tay bấm ngăn 2 dây 5!",
  },
  {
    id: "dm7-open",
    symbol: "Dm7",
    nameVi: "Rê Thứ Bảy",
    category: "basic",
    difficulty: 1,
    root: "D",
    rootPitchClass: 2,
    formula: "1 - b3 - 5 - b7",
    notes: ["D", "F", "A", "C"],
    frets: [null, null, 0, 2, 1, 1],
    fingers: [null, null, null, 2, 1, 1],
    baseFret: 1,
    barre: { fret: 1, fromString: 4, toString: 5 },
    tip: "Dùng ngón trỏ nằm đè nhẹ cùng lúc 2 dây 1 và 2 ở ngăn 1.",
  },
  {
    id: "fmaj7-open",
    symbol: "Fmaj7",
    nameVi: "Fa Trưởng Bảy (Mở)",
    category: "basic",
    difficulty: 1,
    root: "F",
    rootPitchClass: 5,
    formula: "1 - 3 - 5 - 7",
    notes: ["F", "A", "C", "E"],
    frets: [null, null, 3, 2, 1, 0],
    fingers: [null, null, 3, 2, 1, null],
    baseFret: 1,
    tip: "Lựa chọn thay thế rất hay cho hợp âm F chặn khi mới tập, tiếng rất bay và ấm.",
  },
];

// 2. Complete Barre Major, Barre Minor & Power Chords across all 12 keys
function buildBarreAndPowerChords(): ChordDefinition[] {
  const list: ChordDefinition[] = [];

  // Open-key majors already covered in basic: C, D, E, G, A -> add barre for F, F#, G#, Ab, Bb, B, C#, Eb (plus G/A/C barre options)
  const majorBarreRoots = [1, 3, 5, 6, 8, 10, 11]; // C#, Eb, F, F#, Ab, Bb, B
  for (const pc of majorBarreRoots) {
    const meta = ROOTS[pc];
    const useAShape = meta.aFret <= meta.eFret && meta.aFret <= 6;
    const f = useAShape ? meta.aFret : meta.eFret;
    list.push({
      id: `${meta.symbol.toLowerCase()}-major-barre`,
      symbol: meta.symbol,
      aliases: makeAliases(meta, ""),
      nameVi: `${meta.vi} Trưởng (Chặn ngăn ${f})`,
      category: "barre",
      difficulty: 2,
      root: meta.symbol,
      rootPitchClass: meta.pc,
      formula: "1 - 3 - 5",
      notes: buildNotes(meta.pc, [0, 4, 7], meta.useFlat),
      frets: useAShape ? [null, f, f + 2, f + 2, f + 2, f] : [f, f + 2, f + 2, f + 1, f, f],
      fingers: useAShape ? [null, 1, 2, 3, 4, 1] : [1, 3, 4, 2, 1, 1],
      baseFret: f,
      barre: { fret: f, fromString: useAShape ? 1 : 0, toString: 5 },
      tip: useAShape
        ? `Thế A-shape chặn ngăn ${f}: đầu ngón trỏ chạm nhẹ dây 6 để tắt tiếng, có thể dùng ngón áp út chặn 3 dây 4-3-2.`
        : `Thế E-shape chặn ngăn ${f}: dùng cạnh ngoài ngón trỏ ép sát thanh sắt ngăn ${f} để tiếng vang đều.`,
    });
  }

  // Minor barre chords for ALL remaining keys (Cm, C#m, Ebm, Fm, F#m, Gm, G#m/Abm, Bbm, Bm)
  // Open minors already covered: Am, Dm, Em
  const minorBarreRoots = [0, 1, 3, 5, 6, 7, 8, 10, 11];
  for (const pc of minorBarreRoots) {
    const meta = ROOTS[pc];
    const useAShape = meta.aFret <= meta.eFret && meta.aFret <= 6;
    const f = useAShape ? meta.aFret : meta.eFret;
    list.push({
      id: `${meta.symbol.toLowerCase()}m-barre`,
      symbol: `${meta.symbol}m`,
      aliases: makeAliases(meta, "m"),
      nameVi: `${meta.vi} Thứ (Chặn ngăn ${f})`,
      category: "barre",
      difficulty: 2,
      root: meta.symbol,
      rootPitchClass: meta.pc,
      formula: "1 - b3 - 5",
      notes: buildNotes(meta.pc, [0, 3, 7], meta.useFlat),
      frets: useAShape ? [null, f, f + 2, f + 2, f + 1, f] : [f, f + 2, f + 2, f, f, f],
      fingers: useAShape ? [null, 1, 3, 4, 2, 1] : [1, 3, 4, 1, 1, 1],
      baseFret: f,
      barre: { fret: f, fromString: useAShape ? 1 : 0, toString: 5 },
      tip: useAShape
        ? `Thế Am-shape chặn ngăn ${f}: giữ ngón giữa bấm rõ dây 2 ngăn ${f + 1} (bậc 3 thứ) và tắt dây 6.`
        : `Thế Em-shape chặn ngăn ${f}: rất dễ di chuyển dọc cần đàn guitar điện, nhớ ép chắc dây 3 ở ngăn ${f}.`,
    });
  }

  // Power Chords (5) for ALL 12 keys
  for (const meta of ROOTS) {
    if (meta.pc === 4) {
      // Open E5
      list.push({
        id: "e5-power",
        symbol: "E5",
        nameVi: "Mi Power Chord (Mở)",
        category: "barre",
        difficulty: 1,
        root: "E",
        rootPitchClass: 4,
        formula: "1 - 5 - 8",
        notes: ["E", "B", "E"],
        frets: [0, 2, 2, null, null, null],
        fingers: [null, 1, 2, null, null, null],
        baseFret: 1,
        tip: "Bật Overdrive và thử kỹ thuật Palm Mute (chặn cầu ngựa) cho chất Rock/Metal cực lực!",
      });
      continue;
    }
    if (meta.pc === 9) {
      // Open A5
      list.push({
        id: "a5-power",
        symbol: "A5",
        nameVi: "La Power Chord (Mở)",
        category: "barre",
        difficulty: 1,
        root: "A",
        rootPitchClass: 9,
        formula: "1 - 5 - 8",
        notes: ["A", "E", "A"],
        frets: [null, 0, 2, 2, null, null],
        fingers: [null, null, 1, 2, null, null],
        baseFret: 1,
        tip: "Gảy gọn 3 dây 5-4-3, tắt dây 6 bằng ngón cái hoặc ngón trỏ.",
      });
      continue;
    }

    const useAShape = meta.aFret <= meta.eFret && meta.aFret <= 6;
    const f = useAShape ? meta.aFret : meta.eFret;
    list.push({
      id: `${meta.symbol.toLowerCase()}5-power`,
      symbol: `${meta.symbol}5`,
      aliases: makeAliases(meta, "5"),
      nameVi: `${meta.vi} Power Chord (Ngăn ${f})`,
      category: "barre",
      difficulty: 1,
      root: meta.symbol,
      rootPitchClass: meta.pc,
      formula: "1 - 5 - 8",
      notes: buildNotes(meta.pc, [0, 7], meta.useFlat),
      frets: useAShape ? [null, f, f + 2, f + 2, null, null] : [f, f + 2, f + 2, null, null, null],
      fingers: useAShape ? [null, 1, 3, 4, null, null] : [1, 3, 4, null, null, null],
      baseFret: f,
      tip: `Power chord không có bậc 3 nên đánh được cho cả giọng Trưởng và Thứ. Nằm nhẹ ngón trỏ để mute các dây thừa.`,
    });
  }

  return list;
}

// 3. Complete Advanced Chords: all 12 keys of Maj7, Min7, remaining Dom7 + Jazz/Funk/Sus/Add9/Dim7
function buildAdvancedChords(): ChordDefinition[] {
  const list: ChordDefinition[] = [];

  // Maj7 across all 12 keys (Fmaj7 open already in basic, still add movable voicings for all others)
  for (const meta of ROOTS) {
    if (meta.pc === 5) continue; // Fmaj7 already in basic
    const useAShape = meta.aFret <= meta.eFret && meta.aFret <= 7;
    const f = useAShape ? meta.aFret : meta.eFret;
    list.push({
      id: `${meta.symbol.toLowerCase()}maj7`,
      symbol: `${meta.symbol}maj7`,
      aliases: makeAliases(meta, "maj7"),
      nameVi: `${meta.vi} Trưởng Bảy`,
      category: "advanced",
      difficulty: 2,
      root: meta.symbol,
      rootPitchClass: meta.pc,
      formula: "1 - 3 - 5 - 7",
      notes: buildNotes(meta.pc, [0, 4, 7, 11], meta.useFlat),
      frets: useAShape
        ? [null, f, f + 2, f + 1, f + 2, f]
        : [f, null, f + 1, f + 1, f, null],
      fingers: useAShape
        ? [null, 1, 3, 2, 4, 1]
        : [1, null, 3, 4, 2, null],
      baseFret: f,
      barre: useAShape ? { fret: f, fromString: 1, toString: 5 } : undefined,
      tip: useAShape
        ? `Thế Maj7 A-shape ở ngăn ${f}: màu âm mơ màng, rất hợp Ballad, Lo-fi và City Pop trên guitar điện Clean.`
        : `Thế Jazz Shell ở ngăn ${f}: bỏ dây 5 và dây 1 giúp tiếng gọn gàng, sạch sẽ khi đánh đệm cùng ban nhạc.`,
    });
  }

  // Min7 across all remaining keys (Am7, Dm7, Em7 already in basic)
  const min7Skip = new Set([2, 4, 9]);
  for (const meta of ROOTS) {
    if (min7Skip.has(meta.pc)) continue;
    const useAShape = meta.aFret <= meta.eFret && meta.aFret <= 7;
    const f = useAShape ? meta.aFret : meta.eFret;
    list.push({
      id: `${meta.symbol.toLowerCase()}m7`,
      symbol: `${meta.symbol}m7`,
      aliases: makeAliases(meta, "m7"),
      nameVi: `${meta.vi} Thứ Bảy`,
      category: "advanced",
      difficulty: 2,
      root: meta.symbol,
      rootPitchClass: meta.pc,
      formula: "1 - b3 - 5 - b7",
      notes: buildNotes(meta.pc, [0, 3, 7, 10], meta.useFlat),
      frets: useAShape
        ? [null, f, f + 2, f, f + 1, f]
        : [f, f + 2, f, f, f, f],
      fingers: useAShape
        ? [null, 1, 3, 1, 2, 1]
        : [1, 3, 1, 1, 1, 1],
      baseFret: f,
      barre: { fret: f, fromString: useAShape ? 1 : 0, toString: 5 },
      tip: `Hợp âm chủ lực trong Funk, R&B và Pop hiện đại — thử đánh rải hoặc quạt nhấp nhả (funky strumming) ở ngăn ${f}.`,
    });
  }

  // Dominant 7 for remaining keys (C7, D7, E7, G7, A7 already in basic)
  const dom7Skip = new Set([0, 2, 4, 7, 9]);
  for (const meta of ROOTS) {
    if (dom7Skip.has(meta.pc)) continue;
    const useAShape = meta.aFret <= meta.eFret && meta.aFret <= 7;
    const f = useAShape ? meta.aFret : meta.eFret;
    list.push({
      id: `${meta.symbol.toLowerCase()}7-barre`,
      symbol: `${meta.symbol}7`,
      aliases: makeAliases(meta, "7"),
      nameVi: `${meta.vi} Bảy (Chặn ngăn ${f})`,
      category: "advanced",
      difficulty: 2,
      root: meta.symbol,
      rootPitchClass: meta.pc,
      formula: "1 - 3 - 5 - b7",
      notes: buildNotes(meta.pc, [0, 4, 7, 10], meta.useFlat),
      frets: useAShape
        ? [null, f, f + 2, f, f + 2, f]
        : [f, f + 2, f, f + 1, f, f],
      fingers: useAShape
        ? [null, 1, 3, 1, 4, 1]
        : [1, 3, 1, 2, 1, 1],
      baseFret: f,
      barre: { fret: f, fromString: useAShape ? 1 : 0, toString: 5 },
      tip: `Thế hợp âm 7 di động ở ngăn ${f}, tạo độ căng Blues/Jazz đặc trưng.`,
    });
  }

  // Curated Signature Electric Guitar Color Chords (9th, 13th, Hendrix, Sus, Add9, Dim7, m7b5)
  const signatureChords: ChordDefinition[] = [
    {
      id: "cadd9",
      symbol: "Cadd9",
      nameVi: "Đô Thêm Chín",
      category: "advanced",
      difficulty: 1,
      root: "C",
      rootPitchClass: 0,
      formula: "1 - 3 - 5 - 9",
      notes: ["C", "E", "G", "D"],
      frets: [null, 3, 2, 0, 3, 3],
      fingers: [null, 2, 1, null, 3, 4],
      baseFret: 1,
      tip: "Chuyển cực mượt từ G Trưởng sang Cadd9 bằng cách giữ nguyên ngón áp út và ngón út.",
    },
    {
      id: "dsus2",
      symbol: "Dsus2",
      nameVi: "Rê Treo Hai",
      category: "advanced",
      difficulty: 1,
      root: "D",
      rootPitchClass: 2,
      formula: "1 - 2 - 5",
      notes: ["D", "E", "A"],
      frets: [null, null, 0, 2, 3, 0],
      fingers: [null, null, null, 1, 3, null],
      baseFret: 1,
      tip: "Tạo cảm giác mở, thoáng và hiện đại. Hay kết hợp luân phiên D → Dsus2 → Dsus4.",
    },
    {
      id: "dsus4",
      symbol: "Dsus4",
      nameVi: "Rê Treo Bốn",
      category: "advanced",
      difficulty: 1,
      root: "D",
      rootPitchClass: 2,
      formula: "1 - 4 - 5",
      notes: ["D", "G", "A"],
      frets: [null, null, 0, 2, 3, 3],
      fingers: [null, null, null, 1, 3, 4],
      baseFret: 1,
      tip: "Thêm ngón út vào ngăn 3 dây 1 từ thế D Trưởng, sau đó giải quyết về D Trưởng.",
    },
    {
      id: "asus2",
      symbol: "Asus2",
      nameVi: "La Treo Hai",
      category: "advanced",
      difficulty: 1,
      root: "A",
      rootPitchClass: 9,
      formula: "1 - 2 - 5",
      notes: ["A", "B", "E"],
      frets: [null, 0, 2, 2, 0, 0],
      fingers: [null, null, 1, 2, null, null],
      baseFret: 1,
      tip: "Chỉ cần 2 ngón, tiếng cực kỳ vang và sáng cho các đoạn intro Clean.",
    },
    {
      id: "asus4",
      symbol: "Asus4",
      nameVi: "La Treo Bốn",
      category: "advanced",
      difficulty: 1,
      root: "A",
      rootPitchClass: 9,
      formula: "1 - 4 - 5",
      notes: ["A", "D", "E"],
      frets: [null, 0, 2, 2, 3, 0],
      fingers: [null, null, 1, 2, 3, null],
      baseFret: 1,
      tip: "Đặt ngón áp út ở ngăn 3 dây 2 rồi nhả về A hoặc Am để tạo điểm nhấn giai điệu.",
    },
    {
      id: "esus4",
      symbol: "Esus4",
      nameVi: "Mi Treo Bốn",
      category: "advanced",
      difficulty: 1,
      root: "E",
      rootPitchClass: 4,
      formula: "1 - 4 - 5",
      notes: ["E", "A", "B"],
      frets: [0, 2, 2, 2, 0, 0],
      fingers: [null, 2, 3, 4, null, null],
      baseFret: 1,
      tip: "Hay dùng ở cuối đoạn điệp khúc trước khi giải quyết về E Trưởng.",
    },
    {
      id: "dm9",
      symbol: "Dm9",
      nameVi: "Rê Thứ Chín",
      category: "advanced",
      difficulty: 3,
      root: "D",
      rootPitchClass: 2,
      formula: "1 - b3 - b7 - 9",
      notes: ["D", "F", "C", "E"],
      frets: [null, 5, 3, 5, 5, null],
      fingers: [null, 2, 1, 3, 4, null],
      baseFret: 3,
      tip: "Hợp âm 'đặc sản' của Neo-Soul, R&B và Funk. Thử nghe ở chế độ rải dây.",
    },
    {
      id: "cm9",
      symbol: "Cm9",
      nameVi: "Đô Thứ Chín",
      category: "advanced",
      difficulty: 3,
      root: "C",
      rootPitchClass: 0,
      formula: "1 - b3 - b7 - 9",
      notes: ["C", "Eb", "Bb", "D"],
      frets: [null, 3, 1, 3, 3, null],
      fingers: [null, 2, 1, 3, 4, null],
      baseFret: 1,
      tip: "Cùng thế bấm với Dm9 nhưng kéo xuống 2 ngăn! Cực mượt cho đệm hát R&B.",
    },
    {
      id: "am9",
      symbol: "Am9",
      nameVi: "La Thứ Chín",
      category: "advanced",
      difficulty: 3,
      root: "A",
      rootPitchClass: 9,
      formula: "1 - b3 - 5 - b7 - 9",
      notes: ["A", "C", "E", "G", "B"],
      frets: [5, null, 5, 5, 5, 7],
      fingers: [1, null, 2, 2, 2, 4],
      baseFret: 5,
      tip: "Thế bấm rộng và sang trọng trên ngăn 5–7. Dây 5 được tắt bởi ngón trỏ.",
    },
    {
      id: "e7-sharp9",
      symbol: "E7#9",
      nameVi: "Hợp âm Hendrix (Mi 7 tăng 9)",
      category: "advanced",
      difficulty: 3,
      root: "E",
      rootPitchClass: 4,
      formula: "1 - 3 - b7 - #9",
      notes: ["E", "G#", "D", "G"],
      frets: [null, 7, 6, 7, 8, null],
      fingers: [null, 2, 1, 3, 4, null],
      baseFret: 6,
      tip: "Hợp âm huyền thoại trong 'Purple Haze' của Jimi Hendrix! Nghe cực 'cháy' ở chế độ Overdrive.",
    },
    {
      id: "g13",
      symbol: "G13",
      nameVi: "Sol Mười Ba (Jazz/Blues)",
      category: "advanced",
      difficulty: 3,
      root: "G",
      rootPitchClass: 7,
      formula: "1 - 3 - b7 - 13",
      notes: ["G", "B", "F", "E"],
      frets: [3, null, 3, 4, 5, null],
      fingers: [1, null, 2, 3, 4, null],
      baseFret: 3,
      tip: "Thay thế tuyệt vời cho G7 thông thường để làm câu đệm Blues/Jazz nghe chuyên nghiệp hơn.",
    },
    {
      id: "bm7b5",
      symbol: "Bm7b5",
      nameVi: "Si Bán Giảm (Half-Diminished)",
      category: "advanced",
      difficulty: 3,
      root: "B",
      rootPitchClass: 11,
      formula: "1 - b3 - b5 - b7",
      notes: ["B", "D", "F", "A"],
      frets: [null, 2, 3, 2, 3, null],
      fingers: [null, 1, 3, 2, 4, null],
      baseFret: 1,
      tip: "Thường đứng ở bậc II trong vòng hòa âm thứ (ví dụ: Bm7b5 → E7 → Am).",
    },
    {
      id: "cdim7",
      symbol: "Cdim7",
      nameVi: "Đô Giảm Bảy (Diminished 7)",
      category: "advanced",
      difficulty: 3,
      root: "C",
      rootPitchClass: 0,
      formula: "1 - b3 - b5 - bb7",
      notes: ["C", "Eb", "Gb", "A"],
      frets: [null, 3, 4, 2, 4, null],
      fingers: [null, 2, 3, 1, 4, null],
      baseFret: 1,
      tip: "Hợp âm đối xứng (cách nhau 3 ngăn đều ra cùng 4 nốt), dùng làm hợp âm lướt nối cực hay.",
    },
  ];

  return [...signatureChords, ...list];
}

export const CHORDS: ChordDefinition[] = [
  ...OPEN_BASIC_CHORDS,
  ...buildBarreAndPowerChords(),
  ...buildAdvancedChords(),
];
