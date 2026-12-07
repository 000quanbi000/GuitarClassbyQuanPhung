"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import {
  Accidental,
  Beam,
  Formatter,
  Renderer,
  Stave,
  StaveConnector,
  StaveNote,
  TabNote,
  TabStave,
  Voice,
} from "vexflow";
import type { VexFlowExampleData } from "@/db/schema";
import { TUNINGS, getFretNote, NOTES_SHARP } from "@/lib/music-theory";
import { GuitarTone, guitarAudio } from "@/lib/guitar-audio";

interface ParsedEvent {
  positions: { str: number; fret: number }[];
  duration: "w" | "h" | "q" | "8";
}

const DURATION_BEATS: Record<ParsedEvent["duration"], number> = {
  w: 4,
  h: 2,
  q: 1,
  "8": 0.5,
};

/**
 * Parses teacher-friendly notation:
 *   Single note: `6/5:8` (string 6, fret 5, eighth note)
 *   Chord:       `(6/0 5/2 4/2):q` (quarter note power chord)
 */
export function parseTabNotation(input: string): ParsedEvent[] {
  const events: ParsedEvent[] = [];
  const regex = /\(([^)]+)\)(?::(w|h|q|8))?|(\d+\/\d+)(?::(w|h|q|8))?/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match[1]) {
      const dur = (match[2] as ParsedEvent["duration"]) || "q";
      const parts = match[1].trim().split(/\s+/);
      const positions: { str: number; fret: number }[] = [];
      for (const p of parts) {
        const [sStr, fStr] = p.split("/");
        const str = Number(sStr);
        const fret = Number(fStr);
        if (str >= 1 && str <= 6 && fret >= 0 && fret <= 24) {
          positions.push({ str, fret });
        }
      }
      if (positions.length > 0) {
        events.push({ positions, duration: dur });
      }
    } else if (match[3]) {
      const dur = (match[4] as ParsedEvent["duration"]) || "q";
      const [sStr, fStr] = match[3].split("/");
      const str = Number(sStr);
      const fret = Number(fStr);
      if (str >= 1 && str <= 6 && fret >= 0 && fret <= 24) {
        events.push({ positions: [{ str, fret }], duration: dur });
      }
    }
  }

  return events;
}

function midiToVexKey(midi: number): { key: string; hasSharp: boolean } {
  // Standard guitar notation is written 1 octave higher than sounding pitch
  const writtenMidi = midi + 12;
  const pc = ((writtenMidi % 12) + 12) % 12;
  const octave = Math.floor(writtenMidi / 12) - 1;
  const note = NOTES_SHARP[pc];
  const hasSharp = note.includes("#");
  const key = `${note.toLowerCase()}/${octave}`;
  return { key, hasSharp };
}

interface VexFlowStaffProps {
  example: VexFlowExampleData;
  tone?: GuitarTone;
}

export function VexFlowStaff({ example, tone = "clean" }: VexFlowStaffProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const timersRef = useRef<number[]>([]);

  const events = useMemo(
    () => parseTabNotation(example.notation),
    [example.notation]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";
    setRenderError(null);

    if (events.length === 0) {
      setRenderError(
        "Chưa có nốt hợp lệ. Ví dụ cú pháp: 6/5:8 6/8:8 5/5:q hoặc (6/0 5/2 4/2):h"
      );
      return;
    }

    try {
      const width = Math.max(540, Math.min(860, events.length * 76 + 120));
      const height = 248;

      const renderer = new Renderer(container, Renderer.Backends.SVG);
      renderer.resize(width, height);
      const context = renderer.getContext();
      context.setFont("Arial", 10);

      const staveX = 18;
      const staveWidth = width - 36;

      // Top: Standard Treble Clef Staff
      const stave = new Stave(staveX, 14, staveWidth);
      stave.addClef("treble");
      if (example.timeSignature) {
        stave.addTimeSignature(example.timeSignature);
      }
      stave.setContext(context).draw();

      // Bottom: Synchronized 6-String Guitar Tab Staff
      const tabStave = new TabStave(staveX, 118, staveWidth);
      tabStave.addClef("tab");
      tabStave.setContext(context).draw();

      // Left vertical connector between treble staff & tab staff
      const connector = new StaveConnector(stave, tabStave);
      connector.setType(StaveConnector.type.SINGLE_LEFT);
      connector.setContext(context).draw();

      const staveNotes: StaveNote[] = [];
      const tabNotes: TabNote[] = [];

      for (const ev of events) {
        // Sort positions from lowest pitch (highest string number) to highest pitch
        const sorted = [...ev.positions].sort((a, b) => b.str - a.str);

        const keys: string[] = [];
        const sharpIndices: number[] = [];

        sorted.forEach((pos, idx) => {
          const stringIndex = 6 - pos.str;
          const info = getFretNote(stringIndex, pos.fret, TUNINGS[0]);
          const { key, hasSharp } = midiToVexKey(info.midi);
          keys.push(key);
          if (hasSharp) sharpIndices.push(idx);
        });

        const sn = new StaveNote({
          keys,
          duration: ev.duration,
          clef: "treble",
        });
        sharpIndices.forEach((idx) => {
          sn.addModifier(new Accidental("#"), idx);
        });
        staveNotes.push(sn);

        const tn = new TabNote({
          positions: sorted.map((p) => ({ str: p.str, fret: p.fret })),
          duration: ev.duration,
        });
        tabNotes.push(tn);
      }

      // Soft voice mode allows flexible teaching snippets of any length
      const voice = new Voice({ numBeats: 4, beatValue: 4 });
      voice.setStrict(false);
      voice.addTickables(staveNotes);

      const tabVoice = new Voice({ numBeats: 4, beatValue: 4 });
      tabVoice.setStrict(false);
      tabVoice.addTickables(tabNotes);

      // Generate automatic beams for consecutive 8th notes
      const beams = Beam.generateBeams(staveNotes);

      new Formatter()
        .joinVoices([voice])
        .joinVoices([tabVoice])
        .format([voice, tabVoice], staveWidth - 85);

      voice.draw(context, stave);
      beams.forEach((b) => b.setContext(context).draw());
      tabVoice.draw(context, tabStave);
    } catch (err) {
      console.error("VexFlow render error:", err);
      setRenderError("Không thể vẽ khuông nhạc với cú pháp hiện tại.");
    }
  }, [events, example.timeSignature]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const stopPlayback = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setIsPlaying(false);
  };

  const handlePlayExample = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    if (events.length === 0) return;

    setIsPlaying(true);
    const bpm = example.tempoBpm && example.tempoBpm > 30 ? example.tempoBpm : 85;
    const secPerBeat = 60 / bpm;

    let offsetMs = 0;
    const ids: number[] = [];

    events.forEach((ev) => {
      const id = window.setTimeout(() => {
        const freqs = ev.positions.map((pos) => {
          const stringIndex = 6 - pos.str;
          return getFretNote(stringIndex, pos.fret, TUNINGS[0]).frequency;
        });
        if (freqs.length === 1) {
          guitarAudio.playNote(freqs[0], tone, 1.5);
        } else {
          guitarAudio.playChord(freqs, tone, "strum-down");
        }
      }, offsetMs);
      ids.push(id);
      offsetMs += DURATION_BEATS[ev.duration] * secPerBeat * 1000;
    });

    const endId = window.setTimeout(() => {
      setIsPlaying(false);
    }, offsetMs + 350);
    ids.push(endId);

    timersRef.current = ids;
  };

  return (
    <div className="rounded-xl border border-[#E2D6C3] bg-[#FFFDF9] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE7D8]">
        <div>
          <div className="text-sm font-semibold text-[#2C251E]">
            {example.title || "Ví dụ khuông nhạc & Tab (VexFlow)"}
          </div>
          <div className="text-[11px] text-[#7A6D60]">
            Nhịp {example.timeSignature || "4/4"} · {example.tempoBpm || 85} BPM
            · Vẽ tự động bằng VexFlow
          </div>
        </div>
        <button
          type="button"
          onClick={handlePlayExample}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            isPlaying
              ? "bg-[#2C251E] text-[#FCF9F3]"
              : "bg-[#B5653B] text-[#FCF9F3] hover:bg-[#9C522B]"
          }`}
        >
          {isPlaying ? (
            <>
              <Square className="h-3 w-3 fill-current" />
              Dừng
            </>
          ) : (
            <>
              <Play className="h-3 w-3 fill-current" />
              Nghe thử mẫu
            </>
          )}
        </button>
      </div>

      {renderError ? (
        <div className="mt-3 rounded-lg bg-[#F6EBDC] px-3 py-2 text-xs text-[#8E4B28]">
          {renderError}
        </div>
      ) : (
        <div className="mt-2 overflow-x-auto">
          <div ref={containerRef} className="min-w-[540px]" />
        </div>
      )}
    </div>
  );
}
