"use client";

import React, { useMemo, useRef, useState } from "react";
import { Volume2, Eye, EyeOff, RotateCcw } from "lucide-react";
import {
  FretNoteInfo,
  NOTES_FLAT,
  NOTES_SHARP,
  SCALES,
  TUNINGS,
  Tuning,
  getFretNote,
  getScalePitchClasses,
  noteNameToPitchClass,
} from "@/lib/music-theory";
import { GuitarTone, guitarAudio } from "@/lib/guitar-audio";
import { ChordDefinition } from "@/data/chords";

interface Fretboard24Props {
  tone: GuitarTone;
  activeChord: ChordDefinition | null;
  onClearChord: () => void;
}

const SINGLE_DOT_FRETS = new Set([3, 5, 7, 9, 15, 17, 19, 21]);
const DOUBLE_DOT_FRETS = new Set([12, 24]);
const FRET_COUNT = 24;

// String order top-to-bottom: String 1 (index 5, high E) down to String 6 (index 0, low E)
const DISPLAY_STRING_INDICES = [5, 4, 3, 2, 1, 0];

export function Fretboard24({
  tone,
  activeChord,
  onClearChord,
}: Fretboard24Props) {
  const [tuningId, setTuningId] = useState<string>("standard");
  const [useFlats, setUseFlats] = useState<boolean>(false);
  const [useSolfege, setUseSolfege] = useState<boolean>(false);
  const [labelMode, setLabelMode] = useState<"all" | "highlighted" | "hidden">(
    "all"
  );
  const [highlightNote, setHighlightNote] = useState<number | null>(null);
  const [scaleRoot, setScaleRoot] = useState<number>(0); // C
  const [scaleId, setScaleId] = useState<string>("none");

  const [lastPlayed, setLastPlayed] = useState<FretNoteInfo | null>(null);
  const [ringingKey, setRingingKey] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const scrollToFretZone = (ratio: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    el.scrollTo({ left: maxScroll * ratio, behavior: "smooth" });
  };

  const tuning: Tuning = useMemo(
    () => TUNINGS.find((t) => t.id === tuningId) ?? TUNINGS[0],
    [tuningId]
  );

  const scalePitchClasses = useMemo(
    () => getScalePitchClasses(scaleRoot, scaleId),
    [scaleRoot, scaleId]
  );

  const chordRootPitchClass = useMemo(
    () => (activeChord ? noteNameToPitchClass(activeChord.root) : null),
    [activeChord]
  );

  const noteChoices = useFlats ? NOTES_FLAT : NOTES_SHARP;

  const handleFretClick = (info: FretNoteInfo) => {
    guitarAudio.playNote(info.frequency, tone);
    setLastPlayed(info);
    const key = `${info.stringIndex}-${info.fret}`;
    setRingingKey(key);
    window.setTimeout(() => {
      setRingingKey((prev) => (prev === key ? null : prev));
    }, 420);
  };

  const handlePlayActiveChord = (
    mode: "strum-down" | "strum-up" | "arpeggio"
  ) => {
    if (!activeChord) return;
    const freqs: number[] = [];
    // Low E (0) to High E (5)
    activeChord.frets.forEach((fret, stringIndex) => {
      if (fret !== null) {
        const info = getFretNote(stringIndex, fret, tuning, useFlats);
        freqs.push(info.frequency);
      }
    });
    guitarAudio.playChord(freqs, tone, mode);
  };

  const resetOverlays = () => {
    setHighlightNote(null);
    setScaleId("none");
    onClearChord();
  };

  return (
    <section className="rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-5 sm:p-6 shadow-xs">
      {/* Top Header & Active Note Readout */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between pb-5 border-b border-[#EAE0D0]">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#2C251E]">
            Cần đàn ảo 24 phím
          </h2>
          <p className="text-sm text-[#74675A] mt-0.5">
            Chạm vào bất kỳ ngăn nào để nghe tiếng nốt guitar điện và xem vị trí nốt trên cần đàn.
          </p>
        </div>

        {/* Last played note indicator */}
        <div className="flex items-center gap-3 rounded-xl border border-[#E4D9C7] bg-[#F5EFE4] px-4 py-2.5 min-w-[240px]">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B5653B]/15 text-[#9C522B]">
            <Volume2 className="h-4 w-4" />
          </div>
          {lastPlayed ? (
            <div className="leading-tight">
              <div className="flex items-baseline gap-2">
                <span className="text-base font-bold text-[#2C251E]">
                  {lastPlayed.fullNote}
                </span>
                <span className="text-sm font-medium text-[#9C522B]">
                  ({lastPlayed.solfege})
                </span>
              </div>
              <div className="text-xs text-[#74675A] mt-0.5">
                Dây {lastPlayed.stringNumber} · Ngăn {lastPlayed.fret} ·{" "}
                {lastPlayed.frequency.toFixed(1)} Hz
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#74675A]">
              Chưa chọn nốt nào — hãy bấm thử một phím trên cần đàn.
            </div>
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {/* Tuning */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-[#74675A]">
            Lên dây:
          </label>
          <select
            value={tuningId}
            onChange={(e) => setTuningId(e.target.value)}
            className="rounded-lg border border-[#DDD0BC] bg-[#F7F2E8] px-2.5 py-1.5 text-xs font-medium text-[#2C251E] focus:outline-none focus:border-[#B5653B]"
          >
            {TUNINGS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.label})
              </option>
            ))}
          </select>
        </div>

        {/* Display mode */}
        <div className="flex items-center rounded-lg border border-[#DDD0BC] bg-[#F7F2E8] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setLabelMode("all")}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition ${
              labelMode === "all"
                ? "bg-[#FCF9F3] text-[#2C251E] shadow-2xs"
                : "text-[#74675A] hover:text-[#2C251E]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Hiện tất cả
          </button>
          <button
            type="button"
            onClick={() => setLabelMode("highlighted")}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              labelMode === "highlighted"
                ? "bg-[#FCF9F3] text-[#2C251E] shadow-2xs"
                : "text-[#74675A] hover:text-[#2C251E]"
            }`}
          >
            Chỉ nốt chọn
          </button>
          <button
            type="button"
            onClick={() => setLabelMode("hidden")}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition ${
              labelMode === "hidden"
                ? "bg-[#FCF9F3] text-[#2C251E] shadow-2xs"
                : "text-[#74675A] hover:text-[#2C251E]"
            }`}
          >
            <EyeOff className="h-3.5 w-3.5" />
            Ẩn (tự tập)
          </button>
        </div>

        {/* Solfege & Accidental toggles */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setUseSolfege((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              useSolfege
                ? "border-[#B5653B] bg-[#B5653B]/10 text-[#9C522B]"
                : "border-[#DDD0BC] bg-[#F7F2E8] text-[#5D5146] hover:border-[#C5B59C]"
            }`}
          >
            {useSolfege ? "Đô Rê Mi" : "C D E"}
          </button>
          <button
            type="button"
            onClick={() => setUseFlats((v) => !v)}
            className="rounded-lg border border-[#DDD0BC] bg-[#F7F2E8] px-2.5 py-1.5 text-xs font-medium text-[#5D5146] hover:border-[#C5B59C] transition"
            title="Chuyển dấu hóa thăng (#) / giáng (b)"
          >
            {useFlats ? "Dấu giáng (b)" : "Dấu thăng (#)"}
          </button>
        </div>

        {/* Scale selector */}
        <div className="flex items-center gap-1.5">
          <label className="text-xs font-medium text-[#74675A]">Âm giai:</label>
          <select
            value={scaleRoot}
            onChange={(e) => setScaleRoot(Number(e.target.value))}
            className="rounded-lg border border-[#DDD0BC] bg-[#F7F2E8] px-2 py-1.5 text-xs font-medium text-[#2C251E] focus:outline-none focus:border-[#B5653B]"
          >
            {noteChoices.map((n, idx) => (
              <option key={n} value={idx}>
                {n}
              </option>
            ))}
          </select>
          <select
            value={scaleId}
            onChange={(e) => {
              setScaleId(e.target.value);
              if (e.target.value !== "none") {
                onClearChord();
                setHighlightNote(null);
              }
            }}
            className="rounded-lg border border-[#DDD0BC] bg-[#F7F2E8] px-2.5 py-1.5 text-xs font-medium text-[#2C251E] focus:outline-none focus:border-[#B5653B]"
          >
            {SCALES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {(highlightNote !== null || scaleId !== "none" || activeChord) && (
          <button
            type="button"
            onClick={resetOverlays}
            className="ml-auto flex items-center gap-1 rounded-lg border border-[#DDD0BC] bg-[#F7F2E8] px-2.5 py-1.5 text-xs font-medium text-[#6E6256] hover:text-[#2C251E] transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Xóa đánh dấu
          </button>
        )}
      </div>

      {/* Quick Note Finder Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-medium text-[#74675A] mr-1">
          Tìm nhanh 1 nốt:
        </span>
        {noteChoices.map((note, idx) => {
          const isSelected = highlightNote === idx;
          return (
            <button
              key={note}
              type="button"
              onClick={() => {
                onClearChord();
                setScaleId("none");
                setHighlightNote(isSelected ? null : idx);
              }}
              className={`min-w-[34px] rounded-md px-2 py-1 text-xs font-semibold transition ${
                isSelected
                  ? "bg-[#B5653B] text-[#FCF9F3] shadow-2xs"
                  : "bg-[#EFE7D8] text-[#4A3F35] hover:bg-[#E4D7C1]"
              }`}
            >
              {note}
            </button>
          );
        })}
      </div>

      {/* Active Chord Banner when a chord is mapped onto the fretboard */}
      {activeChord && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFC9AE] bg-[#F4E9D8] px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-[#B5653B] px-2.5 py-1 text-sm font-bold text-[#FCF9F3]">
              {activeChord.symbol}
            </span>
            <div className="text-xs sm:text-sm text-[#2C251E]">
              <span className="font-semibold">{activeChord.nameVi}</span>
              <span className="text-[#74675A] ml-2">
                (Nốt: {activeChord.notes.join(" · ")})
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handlePlayActiveChord("strum-down")}
              className="rounded-lg bg-[#2C251E] px-3 py-1.5 text-xs font-medium text-[#FCF9F3] hover:bg-[#41372D] transition"
            >
              Quạt xuống ↓
            </button>
            <button
              type="button"
              onClick={() => handlePlayActiveChord("arpeggio")}
              className="rounded-lg border border-[#CBB99F] bg-[#FCF9F3] px-3 py-1.5 text-xs font-medium text-[#2C251E] hover:bg-[#EFE7D8] transition"
            >
              Rải dây
            </button>
          </div>
        </div>
      )}

      {/* Quick Fret Range Jump for Mobile / Narrow Screens */}
      <div className="mt-4 flex items-center justify-between gap-2 lg:hidden">
        <span className="text-[11px] font-medium text-[#74675A]">
          Trượt nhanh vùng ngăn:
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollToFretZone(0)}
            className="rounded-lg border border-[#D8CBB6] bg-[#F6EFE2] px-2.5 py-1 text-[11px] font-semibold text-[#2C251E]"
          >
            Ngăn 0–7
          </button>
          <button
            type="button"
            onClick={() => scrollToFretZone(0.45)}
            className="rounded-lg border border-[#D8CBB6] bg-[#F6EFE2] px-2.5 py-1 text-[11px] font-semibold text-[#2C251E]"
          >
            Ngăn 8–15
          </button>
          <button
            type="button"
            onClick={() => scrollToFretZone(1)}
            className="rounded-lg border border-[#D8CBB6] bg-[#F6EFE2] px-2.5 py-1 text-[11px] font-semibold text-[#2C251E]"
          >
            Ngăn 16–24
          </button>
        </div>
      </div>

      {/* 24-Fret Interactive Fretboard */}
      <div
        ref={scrollRef}
        className="mt-3 lg:mt-5 overflow-x-auto touch-pan-x pb-3"
      >
        <div className="min-w-[1180px] select-none">
          {/* Fret Numbers Header */}
          <div className="flex items-center mb-1.5">
            <div className="w-[54px] shrink-0 text-center text-[11px] font-semibold text-[#74675A]">
              Buông
            </div>
            <div className="flex flex-1">
              {Array.from({ length: FRET_COUNT }, (_, idx) => {
                const fretNum = idx + 1;
                const isMarked =
                  SINGLE_DOT_FRETS.has(fretNum) ||
                  DOUBLE_DOT_FRETS.has(fretNum);
                return (
                  <div
                    key={fretNum}
                    className={`flex-1 text-center text-[11px] ${
                      isMarked
                        ? "font-bold text-[#9C522B]"
                        : "font-medium text-[#8C7E70]"
                    }`}
                  >
                    {fretNum}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Neck Body */}
          <div className="relative rounded-xl border-2 border-[#3C2C22] bg-[#46352A] shadow-inner overflow-hidden">
            {/* Fretboard Inlay Dots (Background Layer) */}
            <div className="pointer-events-none absolute inset-0 flex">
              <div className="w-[54px] shrink-0 bg-[#36281F] border-r-4 border-[#E8DEC8]" />
              <div className="flex flex-1">
                {Array.from({ length: FRET_COUNT }, (_, idx) => {
                  const fretNum = idx + 1;
                  const isSingle = SINGLE_DOT_FRETS.has(fretNum);
                  const isDouble = DOUBLE_DOT_FRETS.has(fretNum);
                  return (
                    <div
                      key={fretNum}
                      className="relative flex-1 border-r border-[#B8A68C]/55 flex flex-col items-center justify-center"
                    >
                      {isSingle && (
                        <span className="h-3 w-3 rounded-full bg-[#EFE6D5]/75 shadow-xs" />
                      )}
                      {isDouble && (
                        <div className="flex flex-col gap-12">
                          <span className="h-3 w-3 rounded-full bg-[#EFE6D5]/80 shadow-xs" />
                          <span className="h-3 w-3 rounded-full bg-[#EFE6D5]/80 shadow-xs" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Strings & Interactive Fret Cells */}
            <div className="relative z-10 flex flex-col">
              {DISPLAY_STRING_INDICES.map((stringIndex) => {
                const stringNumber = 6 - stringIndex; // 1 (thinnest) to 6 (thickest)
                const stringThickness =
                  stringNumber === 1
                    ? "h-[1.5px]"
                    : stringNumber === 2
                      ? "h-[2px]"
                      : stringNumber === 3
                        ? "h-[2.5px]"
                        : stringNumber === 4
                          ? "h-[3px]"
                          : stringNumber === 5
                            ? "h-[3.5px]"
                            : "h-[4px]";

                const chordFretForString = activeChord
                  ? activeChord.frets[stringIndex]
                  : undefined;
                const chordFingerForString = activeChord
                  ? activeChord.fingers[stringIndex]
                  : undefined;

                return (
                  <div
                    key={stringIndex}
                    className="relative flex items-center h-10"
                  >
                    {/* String visual line */}
                    <div
                      className={`pointer-events-none absolute left-0 right-0 ${stringThickness} bg-gradient-to-b from-[#EDE6D8] to-[#9E9382] opacity-85`}
                    />

                    {/* Open String (Fret 0) */}
                    {(() => {
                      const openInfo = getFretNote(
                        stringIndex,
                        0,
                        tuning,
                        useFlats
                      );
                      const cellKey = `${stringIndex}-0`;
                      const isRinging = ringingKey === cellKey;
                      const isChordMuted =
                        activeChord !== null && chordFretForString === null;
                      const isChordOpen =
                        activeChord !== null && chordFretForString === 0;
                      const isNoteMatch =
                        highlightNote !== null &&
                        openInfo.pitchClass === highlightNote;
                      const isScaleMatch = scalePitchClasses.has(
                        openInfo.pitchClass
                      );
                      const isScaleRoot =
                        scaleId !== "none" && openInfo.pitchClass === scaleRoot;

                      const labelText = useSolfege
                        ? openInfo.solfege
                        : openInfo.noteName;

                      return (
                        <button
                          type="button"
                          onClick={() => handleFretClick(openInfo)}
                          title={`Dây ${stringNumber} buông — ${openInfo.fullNote} (${openInfo.solfege})`}
                          className="relative z-10 flex w-[54px] shrink-0 h-full items-center justify-center group focus:outline-none"
                        >
                          {isChordMuted ? (
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2C211A] text-xs font-bold text-[#C89A82] border border-[#7A5B47]">
                              ×
                            </span>
                          ) : (
                            <span
                              className={`flex h-7 min-w-[28px] px-1 items-center justify-center rounded-full text-[11px] font-bold transition-transform ${
                                isRinging
                                  ? "scale-125 bg-[#E08A4E] text-[#1F1812] ring-4 ring-[#E08A4E]/40"
                                  : isChordOpen
                                    ? openInfo.pitchClass ===
                                      chordRootPitchClass
                                      ? "bg-[#B5653B] text-[#FCF9F3] ring-2 ring-[#F6E6D0]"
                                      : "bg-[#EFE6D5] text-[#2C251E] ring-2 ring-[#B5653B]"
                                    : isNoteMatch || isScaleRoot
                                      ? "bg-[#B5653B] text-[#FCF9F3]"
                                      : isScaleMatch
                                        ? "bg-[#DFC9AE] text-[#2C251E]"
                                        : "bg-[#2E221A]/90 text-[#E9DFCF] border border-[#7E6957] group-hover:bg-[#B5653B] group-hover:text-[#FCF9F3]"
                              }`}
                            >
                              {labelText}
                            </span>
                          )}
                        </button>
                      );
                    })()}

                    {/* Frets 1..24 */}
                    <div className="flex flex-1 h-full">
                      {Array.from({ length: FRET_COUNT }, (_, idx) => {
                        const fret = idx + 1;
                        const info = getFretNote(
                          stringIndex,
                          fret,
                          tuning,
                          useFlats
                        );
                        const cellKey = `${stringIndex}-${fret}`;
                        const isRinging = ringingKey === cellKey;

                        const isChordDot =
                          activeChord !== null && chordFretForString === fret;
                        const isChordRoot =
                          isChordDot &&
                          info.pitchClass === chordRootPitchClass;
                        const isNoteMatch =
                          highlightNote !== null &&
                          info.pitchClass === highlightNote;
                        const isScaleMatch = scalePitchClasses.has(
                          info.pitchClass
                        );
                        const isScaleRoot =
                          scaleId !== "none" && info.pitchClass === scaleRoot;

                        const isHighlighted =
                          isChordDot || isNoteMatch || isScaleMatch;

                        const shouldShowBadge =
                          isRinging ||
                          isHighlighted ||
                          labelMode === "all";

                        const labelText = isChordDot && chordFingerForString
                          ? `${useSolfege ? info.solfege : info.noteName}`
                          : useSolfege
                            ? info.solfege
                            : info.noteName;

                        return (
                          <button
                            key={fret}
                            type="button"
                            onClick={() => handleFretClick(info)}
                            title={`Dây ${stringNumber}, Ngăn ${fret} — ${info.fullNote} (${info.solfege})`}
                            className="relative flex-1 h-full flex items-center justify-center group touch-manipulation focus:outline-none"
                          >
                            <span
                              className={`flex h-6 min-w-[24px] px-1 items-center justify-center rounded-full text-[10px] font-bold transition-all ${
                                isRinging
                                  ? "scale-125 bg-[#E08A4E] text-[#1F1812] ring-4 ring-[#E08A4E]/40 opacity-100"
                                  : isChordRoot || isNoteMatch || isScaleRoot
                                    ? "bg-[#B5653B] text-[#FCF9F3] ring-2 ring-[#F6E6D0] shadow-xs opacity-100"
                                    : isChordDot
                                      ? "bg-[#F6EFE2] text-[#2C251E] ring-2 ring-[#B5653B] shadow-xs opacity-100"
                                      : isScaleMatch
                                        ? "bg-[#E4D3BA] text-[#2C251E] shadow-xs opacity-100"
                                        : shouldShowBadge
                                          ? "bg-[#31241B]/85 text-[#E8DECE] border border-[#6E5949]/70 opacity-85 group-hover:opacity-100 group-hover:bg-[#B5653B] group-hover:text-[#FCF9F3] group-hover:scale-110"
                                          : "bg-[#B5653B] text-[#FCF9F3] opacity-0 group-hover:opacity-100 group-hover:scale-110"
                              }`}
                            >
                              {labelMode === "hidden" &&
                              !isRinging &&
                              !isChordDot
                                ? "•"
                                : labelText}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subtle legend */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7A6D60]">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#B5653B]" />
                Nốt chủ âm (Root) / Nốt đang tìm
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#F6EFE2] border border-[#B5653B]" />
                Các nốt trong hợp âm / âm giai
              </span>
            </div>
            <span>Kéo ngang để xem đủ 24 ngăn · Dây 1 (Mi cao) ở trên cùng</span>
          </div>
        </div>
      </div>
    </section>
  );
}
