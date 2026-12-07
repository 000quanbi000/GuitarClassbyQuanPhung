"use client";

import React, { useMemo, useState } from "react";
import { Search, Volume2, ArrowUpRight, Sparkles } from "lucide-react";
import {
  CHORDS,
  CHORD_CATEGORIES,
  ChordCategory,
  ChordDefinition,
  ROOT_FILTER_OPTIONS,
} from "@/data/chords";
import { TUNINGS, getFretNote } from "@/lib/music-theory";
import { GuitarTone, guitarAudio } from "@/lib/guitar-audio";
import { ChordDiagram } from "@/components/ChordDiagram";

interface ChordLibraryProps {
  tone: GuitarTone;
  selectedChord: ChordDefinition;
  onSelectChord: (chord: ChordDefinition, showOnFretboard: boolean) => void;
}

const DIFFICULTY_LABELS: Record<1 | 2 | 3, string> = {
  1: "Cơ bản",
  2: "Trung cấp",
  3: "Nâng cao",
};

export function ChordLibrary({
  tone,
  selectedChord,
  onSelectChord,
}: ChordLibraryProps) {
  const [activeCategory, setActiveCategory] = useState<ChordCategory | "all">(
    "all"
  );
  const [rootFilter, setRootFilter] = useState<number | null>(null);
  const [query, setQuery] = useState("");

  const filteredChords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHORDS.filter((c) => {
      // When user searches by text, search across all categories automatically
      const matchCat =
        q !== "" || activeCategory === "all" || c.category === activeCategory;
      const matchRoot =
        rootFilter === null || c.rootPitchClass === rootFilter;
      const matchQuery =
        q === "" ||
        c.symbol.toLowerCase().includes(q) ||
        (c.aliases?.some((a) => a.toLowerCase().includes(q)) ?? false) ||
        c.nameVi.toLowerCase().includes(q) ||
        c.notes.some((n) => n.toLowerCase() === q);
      return matchCat && matchRoot && matchQuery;
    });
  }, [activeCategory, rootFilter, query]);

  const playChordAudio = (
    chord: ChordDefinition,
    mode: "strum-down" | "strum-up" | "arpeggio"
  ) => {
    const freqs: number[] = [];
    chord.frets.forEach((fret, stringIndex) => {
      if (fret !== null) {
        freqs.push(getFretNote(stringIndex, fret, TUNINGS[0]).frequency);
      }
    });
    guitarAudio.playChord(freqs, tone, mode);
  };

  const handleCardClick = (chord: ChordDefinition) => {
    onSelectChord(chord, true);
    playChordAudio(chord, "strum-down");
  };

  const activeRootPc = rootFilter ?? selectedChord.rootPitchClass;
  const rootColorChords = useMemo(() => {
    return CHORDS.filter((c) => c.rootPitchClass === activeRootPc);
  }, [activeRootPc]);

  const activeRootLabel =
    ROOT_FILTER_OPTIONS.find((r) => r.pitchClass === activeRootPc)?.label ??
    selectedChord.root;

  return (
    <section className="rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-5 sm:p-6 shadow-xs">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between pb-5 border-b border-[#EAE0D0]">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#2C251E]">
            Thư viện thế bấm hợp âm
          </h2>
          <p className="text-sm text-[#74675A] mt-0.5">
            Từ hợp âm mở cơ bản, hợp âm chặn & Power Chord đến hợp âm màu Jazz / Neo-Soul.
          </p>
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7E70]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm hợp âm (vd: Am, F, E5, maj7)..."
            className="w-full rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] pl-9 pr-3 py-2 text-sm text-[#2C251E] placeholder:text-[#9A8C7D] focus:border-[#B5653B] focus:outline-none"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition ${
            activeCategory === "all"
              ? "bg-[#2C251E] text-[#FCF9F3]"
              : "bg-[#EFE7D8] text-[#564A3F] hover:bg-[#E4D7C1]"
          }`}
        >
          Tất cả ({CHORDS.length})
        </button>
        {CHORD_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition ${
              activeCategory === cat.id
                ? "bg-[#2C251E] text-[#FCF9F3]"
                : "bg-[#EFE7D8] text-[#564A3F] hover:bg-[#E4D7C1]"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Root Note Filter + Instant Color Chord Options */}
      <div className="mt-3 rounded-xl border border-[#E6DCCB] bg-[#F6EFE2] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-[#5D5146] mr-1">
            1. Chọn nốt gốc (Root):
          </span>
          <button
            type="button"
            onClick={() => setRootFilter(null)}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              rootFilter === null
                ? "bg-[#2C251E] text-[#FCF9F3]"
                : "bg-[#FCF9F3] text-[#4A3F35] border border-[#DDD0BC] hover:bg-[#EFE7D8]"
            }`}
          >
            Tất cả
          </button>
          {ROOT_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.pitchClass}
              type="button"
              onClick={() => {
                const next = rootFilter === opt.pitchClass ? null : opt.pitchClass;
                setRootFilter(next);
                if (next !== null) {
                  const first = CHORDS.find((c) => c.rootPitchClass === next);
                  if (first) handleCardClick(first);
                }
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                activeRootPc === opt.pitchClass
                  ? "bg-[#B5653B] text-[#FCF9F3] shadow-2xs"
                  : "bg-[#FCF9F3] text-[#4A3F35] border border-[#DDD0BC] hover:bg-[#EFE7D8]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Instant Color / Quality Pills for the Active Root */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E4D8C5]">
          <span className="text-xs font-semibold text-[#9C522B] mr-1">
            2. Hợp âm màu của {activeRootLabel}:
          </span>
          {rootColorChords.map((chord) => {
            const isSelected = selectedChord.id === chord.id;
            return (
              <button
                key={chord.id}
                type="button"
                onClick={() => handleCardClick(chord)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  isSelected
                    ? "bg-[#2C251E] text-[#FCF9F3] ring-2 ring-[#B5653B]/40"
                    : "bg-[#FCF9F3] text-[#2C251E] border border-[#D8CBB6] hover:border-[#B5653B] hover:bg-[#EFE7D8]"
                }`}
              >
                {chord.symbol}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Layout: Chord Grid + Detailed Inspector */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Chord Cards (shown below detail panel on mobile for instant viewing) */}
        <div className="order-last lg:order-first lg:col-span-7">
          {filteredChords.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDD0BC] bg-[#F7F2E8] p-8 text-center text-sm text-[#74675A]">
              Không tìm thấy hợp âm phù hợp với &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="max-h-[580px] overflow-y-auto pr-1.5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredChords.map((chord) => {
                const isSelected = selectedChord.id === chord.id;
                const activeRootPc = rootFilter ?? selectedChord.rootPitchClass;
  const rootColorChords = useMemo(() => {
    return CHORDS.filter((c) => c.rootPitchClass === activeRootPc);
  }, [activeRootPc]);

  const activeRootLabel =
    ROOT_FILTER_OPTIONS.find((r) => r.pitchClass === activeRootPc)?.label ??
    selectedChord.root;

  return (
                  <button
                    key={chord.id}
                    type="button"
                    onClick={() => handleCardClick(chord)}
                    className={`flex flex-col items-center rounded-xl border p-2.5 text-left transition ${
                      isSelected
                        ? "border-[#B5653B] bg-[#F6EBDC] ring-2 ring-[#B5653B]/20"
                        : "border-[#E6DCCB] bg-[#FAF6EE] hover:border-[#CBB99F] hover:bg-[#F5EFE4]"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between px-1 mb-1">
                      <span className="text-sm font-bold text-[#2C251E]">
                        {chord.symbol}
                      </span>
                      <span className="text-[10px] text-[#8C7E70]">
                        {chord.baseFret > 1 ? `Ngăn ${chord.baseFret}` : "Mở"}
                      </span>
                    </div>
                    <ChordDiagram chord={chord} size="sm" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Selected Chord Detail Panel (shown first on mobile!) */}
        <div className="order-first lg:order-last lg:col-span-5">
          <div className="sticky top-6 rounded-2xl border border-[#E2D6C3] bg-[#F6EFE2] p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-bold text-[#2C251E]">
                    {selectedChord.symbol}
                  </h3>
                  <span className="rounded-full bg-[#E6D9C5] px-2.5 py-0.5 text-[11px] font-medium text-[#5D4E40]">
                    {DIFFICULTY_LABELS[selectedChord.difficulty]}
                  </span>
                </div>
                <p className="text-sm text-[#6E6256] mt-0.5">
                  {selectedChord.nameVi}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectChord(selectedChord, true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="flex items-center gap-1 rounded-lg border border-[#D4C4AC] bg-[#FCF9F3] px-2.5 py-1.5 text-xs font-medium text-[#2C251E] hover:border-[#B5653B] transition"
                title="Hiển thị thế bấm này trên cần đàn 24 phím phía trên"
              >
                Lên cần đàn
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Large Diagram */}
            <div className="my-4 flex justify-center rounded-xl border border-[#E6DCCB] bg-[#FCF9F3] py-3">
              <ChordDiagram chord={selectedChord} size="lg" />
            </div>

            {/* Play Controls */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => playChordAudio(selectedChord, "strum-down")}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#B5653B] px-3 py-2 text-xs font-semibold text-[#FCF9F3] hover:bg-[#9C522B] transition"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Quạt ↓
              </button>
              <button
                type="button"
                onClick={() => playChordAudio(selectedChord, "strum-up")}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D4C4AC] bg-[#FCF9F3] px-3 py-2 text-xs font-semibold text-[#2C251E] hover:bg-[#EFE7D8] transition"
              >
                Quạt ↑
              </button>
              <button
                type="button"
                onClick={() => playChordAudio(selectedChord, "arpeggio")}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D4C4AC] bg-[#FCF9F3] px-3 py-2 text-xs font-semibold text-[#2C251E] hover:bg-[#EFE7D8] transition"
              >
                Rải dây
              </button>
            </div>

            {/* Theory Info */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#FCF9F3] border border-[#E6DCCB] p-3">
                <div className="text-[#8A7C6E]">Công thức bậc</div>
                <div className="mt-0.5 font-semibold text-[#2C251E]">
                  {selectedChord.formula}
                </div>
              </div>
              <div className="rounded-xl bg-[#FCF9F3] border border-[#E6DCCB] p-3">
                <div className="text-[#8A7C6E]">Cấu tạo nốt</div>
                <div className="mt-0.5 font-semibold text-[#2C251E]">
                  {selectedChord.notes.join(" – ")}
                </div>
              </div>
            </div>

            {/* Teacher Tip */}
            <div className="mt-3 rounded-xl border border-[#E4D5BE] bg-[#FCF9F3] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9C522B]">
                <Sparkles className="h-3.5 w-3.5" />
                Gợi ý tập bấm
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#564A3F]">
                {selectedChord.tip}
              </p>
            </div>

            <div className="mt-3 text-[11px] text-[#8A7C6E] text-center">
              Số trong chấm tròn là ngón tay bấm: 1 (trỏ) · 2 (giữa) · 3 (áp út) · 4 (út) · Chấm màu cam là nốt chủ âm.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
