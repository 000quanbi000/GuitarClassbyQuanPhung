"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Music2,
  Zap,
  Radio,
  BookOpen,
  Guitar,
  FileMusic,
  Users,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { CHORDS, ChordDefinition } from "@/data/chords";
import { TUNINGS, getFretNote } from "@/lib/music-theory";
import { GuitarTone, guitarAudio } from "@/lib/guitar-audio";
import type { PublicUserDTO } from "@/lib/user-store";
import { Fretboard24 } from "@/components/Fretboard24";
import { ChordLibrary } from "@/components/ChordLibrary";
import { CurriculumSection } from "@/components/CurriculumSection";
import { AlphaTabStudio } from "@/components/AlphaTabStudio";
import { UserManagementSection } from "@/components/UserManagementSection";

type ActiveTab = "practice" | "curriculum" | "alphatab" | "users";

interface GuitarStudioClientProps {
  currentUser: PublicUserDTO;
}

export function GuitarStudioClient({ currentUser }: GuitarStudioClientProps) {
  const router = useRouter();
  const isTeacher = currentUser.role === "teacher";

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

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Minimalist Warm Beige Header */}
      <header className="sticky top-0 z-30 border-b border-[#E4D9C7] bg-[#F6F1E7]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2C251E] text-[#F6F1E7] shadow-2xs">
              <Music2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold tracking-tight text-[#2C251E]">
                Guitar Điện Studio
              </h1>
              <div className="flex items-center gap-1.5 text-[11px] text-[#74675A]">
                <span className="font-medium text-[#2C251E]">
                  {currentUser.name}
                </span>
                <span>·</span>
                <span
                  className={`inline-flex items-center gap-0.5 font-semibold ${
                    isTeacher ? "text-[#9C522B]" : "text-[#6E6256]"
                  }`}
                >
                  {isTeacher && <ShieldCheck className="h-3 w-3" />}
                  {isTeacher ? "Giáo viên" : "Học viên"}
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation Tabs (hidden on mobile; mobile uses bottom tab bar) */}
          <nav className="hidden md:flex flex-wrap items-center rounded-xl border border-[#DDD0BC] bg-[#EDE4D5] p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("practice")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                activeTab === "practice"
                  ? "bg-[#FCF9F3] text-[#2C251E] shadow-2xs"
                  : "text-[#6E6256] hover:text-[#2C251E]"
              }`}
            >
              <Guitar className="h-3.5 w-3.5 text-[#B5653B]" />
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
              <BookOpen className="h-3.5 w-3.5 text-[#B5653B]" />
              Giáo trình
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
              <FileMusic className="h-3.5 w-3.5 text-[#B5653B]" />
              Tab Guitar Pro
            </button>
            {isTeacher && (
              <button
                type="button"
                onClick={() => setActiveTab("users")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                  activeTab === "users"
                    ? "bg-[#FCF9F3] text-[#2C251E] shadow-2xs"
                    : "text-[#6E6256] hover:text-[#2C251E]"
                }`}
              >
                <Users className="h-3.5 w-3.5 text-[#B5653B]" />
                Học viên
              </button>
            )}
          </nav>

          {/* Right: Amp Tone Switcher + Logout */}
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-xl border border-[#DDD0BC] bg-[#EDE4D5] p-1 text-xs">
              <button
                type="button"
                onClick={() => setTone("clean")}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition ${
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
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition ${
                  tone === "overdrive"
                    ? "bg-[#FCF9F3] text-[#2C251E] shadow-2xs"
                    : "text-[#6E6256] hover:text-[#2C251E]"
                }`}
              >
                <Zap className="h-3.5 w-3.5 text-[#B5653B]" />
                OD
              </button>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Đăng xuất"
              className="flex items-center gap-1 rounded-xl border border-[#DDD0BC] bg-[#FCF9F3] px-2.5 py-1.5 text-xs font-semibold text-[#5D5146] hover:border-[#B5653B] hover:text-[#2C251E] transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content (extra bottom padding on mobile for bottom nav bar) */}
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-3.5 py-5 pb-24 sm:px-6 md:py-8 md:pb-8">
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
            isTeacher={isTeacher}
            onJumpToChord={handleJumpToChordFromLesson}
          />
        ) : activeTab === "alphatab" ? (
          <AlphaTabStudio />
        ) : isTeacher ? (
          <UserManagementSection currentUserId={currentUser.id} />
        ) : null}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#E0D4C0] bg-[#FCF9F3]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(44,37,30,0.06)]"
      >
        <div
          className={`grid ${isTeacher ? "grid-cols-4" : "grid-cols-3"} h-16 max-w-lg mx-auto`}
        >
          <button
            type="button"
            onClick={() => {
              setActiveTab("practice");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold touch-manipulation transition ${
              activeTab === "practice" ? "text-[#B5653B]" : "text-[#7A6D60]"
            }`}
          >
            <Guitar className="h-5 w-5" />
            Phòng tập
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("curriculum");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold touch-manipulation transition ${
              activeTab === "curriculum" ? "text-[#B5653B]" : "text-[#7A6D60]"
            }`}
          >
            <BookOpen className="h-5 w-5" />
            Giáo trình
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("alphatab");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold touch-manipulation transition ${
              activeTab === "alphatab" ? "text-[#B5653B]" : "text-[#7A6D60]"
            }`}
          >
            <FileMusic className="h-5 w-5" />
            Tab GP
          </button>

          {isTeacher && (
            <button
              type="button"
              onClick={() => {
                setActiveTab("users");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold touch-manipulation transition ${
                activeTab === "users" ? "text-[#B5653B]" : "text-[#7A6D60]"
              }`}
            >
              <Users className="h-5 w-5" />
              Học viên
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
