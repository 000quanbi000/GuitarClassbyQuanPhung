"use client";

import React, { useState } from "react";
import { Music2, Zap, Radio, BookOpen, Guitar, FileMusic } from "lucide-react";
import { CHORDS, ChordDefinition } from "@/data/chords";
import { TUNINGS, getFretNote } from "@/lib/music-theory";
import { GuitarTone, guitarAudio } from "@/lib/guitar-audio";
import { Fretboard24 } from "@/components/Fretboard24";
import { ChordLibrary } from "@/components/ChordLibrary";
import { CurriculumSection } from "@/components/CurriculumSection";
import { AlphaTabStudio } from "@/components/AlphaTabStudio";

type ActiveTab = "practice" | "curriculum" | "alphatab";

export function GuitarStudioClient() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("practice");
  const [tone, setTone] = useState<GuitarTone>("clean");
  const [selectedChord, setSelectedChord] = useState<ChordDefinition>(CHORDS[0]);
  const [fretboardChord, setFretboardChord] = useState<ChordDefinition | null>(
    null
  );

  const handleSelectChord = (
    chord: ChordDefinition,
    showOnFretboard: boolean
  ) => {
    setSelectedChord(chord);
    if (showOnFretboard) {
      setFretboardChord(chord);
    }
  };

  const handleJumpToChordFromLesson = (chord: ChordDefinition) => {
    setSelectedChord(chord);
    setFretboardChord(chord);
    setActiveTab("practice");
    const freqs: number[] = [];
    chord.frets.forEach((fret, stringIndex) => {
      if (fret !== null) {
        freqs.push(getFretNote(stringIndex, fret, TUNINGS[0]).frequency);
      }
    });
    guitarAudio.playChord(freqs, tone, "strum-down");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Minimalist Warm Beige Header */}
      <header className="sticky top-0 z-30 border-b border-[#E4D9C7] bg-[#F6F1E7]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2C251E] text-[#F6F1E7] shadow-2xs">
              <Music2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#2C251E]">
                Guitar Điện Studio
              </h1>
              <p className="text-xs text-[#74675A]">
                Cần đàn 24 phím · Hợp âm 12 giọng · Giáo trình &amp; VexFlow
              </p>
            </div>
          </div>

          {/* Main Navigation Tabs */}
          <nav className="flex flex-wrap items-center rounded-xl border border-[#DDD0BC] bg-[#EDE4D5] p-1 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => setActiveTab("practice")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                activeTab === "practice"
                  ? "bg-[#FCF9F3] text-[#2C251E] shadow-2xs"
                  : "text-[#6E6256] hover:text-[#2C251E]"
              }`}
            >
              <Guitar className="h-4 w-4 text-[#B5653B]" />
              Phòng tập
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                activeTab === "curriculum"
                  ? "bg-[#FCF9F3] text-[#2C251E] shadow-2xs"
                  : "text-[#6E6256] hover:text-[#2C251E]"
              }`}
            >
              <BookOpen className="h-4 w-4 text-[#B5653B]" />
              Giáo trình &amp; VexFlow
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("alphatab")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                activeTab === "alphatab"
                  ? "bg-[#FCF9F3] text-[#2C251E] shadow-2xs"
                  : "text-[#6E6256] hover:text-[#2C251E]"
              }`}
            >
              <FileMusic className="h-4 w-4 text-[#B5653B]" />
              Tab Guitar Pro
            </button>
          </nav>

          {/* Electric Guitar Amp Tone Switcher */}
          <div className="flex items-center gap-2">
            <span className="hidden md:inline text-xs font-medium text-[#74675A]">
              Âm sắc:
            </span>
            <div className="flex items-center rounded-xl border border-[#DDD0BC] bg-[#EDE4D5] p-1 text-xs">
              <button
                type="button"
                onClick={() => setTone("clean")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${
                  tone === "clean"
                    ? "bg-[#FCF9F3] text-[#2C251E] shadow-2xs"
                    : "text-[#6E6256] hover:text-[#2C251E]"
                }`}
              >
                <Radio className="h-3.5 w-3.5 text-[#B5653B]" />
                Clean
              </button>
              <button
                type="button"
                onClick={() => setTone("overdrive")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${
                  tone === "overdrive"
                    ? "bg-[#FCF9F3] text-[#2C251E] shadow-2xs"
                    : "text-[#6E6256] hover:text-[#2C251E]"
                }`}
              >
                <Zap className="h-3.5 w-3.5 text-[#B5653B]" />
                Overdrive
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === "practice" ? (
          <>
            <Fretboard24
              tone={tone}
              activeChord={fretboardChord}
              onClearChord={() => setFretboardChord(null)}
            />
            <ChordLibrary
              tone={tone}
              selectedChord={selectedChord}
              onSelectChord={handleSelectChord}
            />
          </>
        ) : activeTab === "curriculum" ? (
          <CurriculumSection
            tone={tone}
            onJumpToChord={handleJumpToChordFromLesson}
          />
        ) : (
          <AlphaTabStudio />
        )}

        {/* Compact Roadmap Footer Card */}
        <section className="rounded-2xl border border-[#E4D9C7] bg-[#EFE7D8]/70 px-5 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#74675A]">
              Lộ trình phát triển
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-[#2C251E] px-3 py-1 font-medium text-[#FCF9F3]">
                Phiên 1: Cần đàn 24 phím &amp; Hợp âm ✓
              </span>
              <span className="rounded-full bg-[#2C251E] px-3 py-1 font-medium text-[#FCF9F3]">
                Phiên 2: Giáo trình (Neon DB) &amp; VexFlow ✓
              </span>
              <span className="rounded-full bg-[#B5653B] px-3 py-1 font-medium text-[#FCF9F3]">
                Phiên 3: Tab Guitar Pro (alphaTab) &amp; Đồng bộ YouTube ✓
              </span>
              <span className="rounded-full border border-[#D8CBB6] bg-[#FCF9F3] px-3 py-1 text-[#6E6256]">
                Phiên 4: Luyện tai &amp; Backing Track AI
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
