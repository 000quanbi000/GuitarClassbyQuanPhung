"use client";

import React from "react";
import { ChordDefinition } from "@/data/chords";
import { TUNINGS, getFretNote, noteNameToPitchClass } from "@/lib/music-theory";

interface ChordDiagramProps {
  chord: ChordDefinition;
  size?: "sm" | "lg";
}

export function ChordDiagram({ chord, size = "lg" }: ChordDiagramProps) {
  const fretsToShow = 5;
  const width = size === "lg" ? 210 : 124;
  const height = size === "lg" ? 236 : 142;

  const padLeft = size === "lg" ? 36 : 22;
  const padRight = size === "lg" ? 20 : 14;
  const padTop = size === "lg" ? 34 : 22;
  const padBottom = size === "lg" ? 24 : 16;

  const gridWidth = width - padLeft - padRight;
  const gridHeight = height - padTop - padBottom;
  const stringGap = gridWidth / 5;
  const fretGap = gridHeight / fretsToShow;

  const rootPitchClass = noteNameToPitchClass(chord.root);

  const getStringX = (stringIndex: number) => padLeft + stringIndex * stringGap;
  const getFretY = (relativeFret: number) =>
    padTop + (relativeFret - 0.5) * fretGap;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="select-none shrink-0"
      aria-label={`Thế bấm hợp âm ${chord.symbol}`}
    >
      {/* Fret position indicator (when not starting at fret 1) */}
      {chord.baseFret > 1 && (
        <text
          x={padLeft - (size === "lg" ? 12 : 8)}
          y={padTop + fretGap * 0.65}
          textAnchor="end"
          className="fill-[#8C5A3C] font-semibold"
          fontSize={size === "lg" ? 12 : 9}
        >
          {chord.baseFret}fr
        </text>
      )}

      {/* Top Nut (thick line when baseFret === 1) */}
      <line
        x1={padLeft}
        y1={padTop}
        x2={padLeft + gridWidth}
        y2={padTop}
        stroke="#2C251E"
        strokeWidth={chord.baseFret === 1 ? (size === "lg" ? 5 : 3.5) : 1.5}
        strokeLinecap="round"
      />

      {/* Horizontal Fret Lines */}
      {Array.from({ length: fretsToShow }, (_, i) => {
        const y = padTop + (i + 1) * fretGap;
        return (
          <line
            key={`fret-${i}`}
            x1={padLeft}
            y1={y}
            x2={padLeft + gridWidth}
            y2={y}
            stroke="#C9B9A2"
            strokeWidth={1.2}
          />
        );
      })}

      {/* Vertical String Lines (string 6 left -> string 1 right) */}
      {Array.from({ length: 6 }, (_, i) => {
        const x = getStringX(i);
        return (
          <line
            key={`str-${i}`}
            x1={x}
            y1={padTop}
            x2={x}
            y2={padTop + gridHeight}
            stroke="#8E7E6C"
            strokeWidth={size === "lg" ? 1.8 - i * 0.14 : 1.3 - i * 0.1}
          />
        );
      })}

      {/* Barre indicator */}
      {chord.barre &&
        (() => {
          const relFret = chord.barre.fret - chord.baseFret + 1;
          if (relFret < 1 || relFret > fretsToShow) return null;
          const x1 = getStringX(chord.barre.fromString);
          const x2 = getStringX(chord.barre.toString);
          const y = getFretY(relFret);
          const barHeight = size === "lg" ? 18 : 11;
          return (
            <rect
              x={x1 - barHeight / 2}
              y={y - barHeight / 2}
              width={x2 - x1 + barHeight}
              height={barHeight}
              rx={barHeight / 2}
              fill="#3B3026"
              opacity={0.92}
            />
          );
        })()}

      {/* Open / Muted markers & Finger Dots */}
      {chord.frets.map((fret, stringIndex) => {
        const x = getStringX(stringIndex);
        const topY = padTop - (size === "lg" ? 14 : 9);

        if (fret === null) {
          return (
            <text
              key={`m-${stringIndex}`}
              x={x}
              y={topY + (size === "lg" ? 4 : 3)}
              textAnchor="middle"
              className="fill-[#9C8D7E] font-semibold"
              fontSize={size === "lg" ? 13 : 9}
            >
              ×
            </text>
          );
        }

        if (fret === 0) {
          const openNote = getFretNote(stringIndex, 0, TUNINGS[0]);
          const isRoot = openNote.pitchClass === rootPitchClass;
          return (
            <circle
              key={`o-${stringIndex}`}
              cx={x}
              cy={topY}
              r={size === "lg" ? 5 : 3.2}
              fill="none"
              stroke={isRoot ? "#B5653B" : "#5D5146"}
              strokeWidth={size === "lg" ? 2 : 1.5}
            />
          );
        }

        const relFret = fret - chord.baseFret + 1;
        if (relFret < 1 || relFret > fretsToShow) return null;

        const y = getFretY(relFret);
        const noteInfo = getFretNote(stringIndex, fret, TUNINGS[0]);
        const isRoot = noteInfo.pitchClass === rootPitchClass;
        const finger = chord.fingers[stringIndex];
        const radius = size === "lg" ? 10.5 : 6.2;

        return (
          <g key={`dot-${stringIndex}`}>
            <circle
              cx={x}
              cy={y}
              r={radius}
              fill={isRoot ? "#B5653B" : "#2C251E"}
            />
            {size === "lg" && finger && (
              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                className="fill-[#FCF9F3] font-bold"
                fontSize={11}
              >
                {finger}
              </text>
            )}
          </g>
        );
      })}

      {/* String Labels at bottom (lg only) */}
      {size === "lg" &&
        ["E", "A", "D", "G", "B", "e"].map((label, idx) => (
          <text
            key={`lbl-${idx}`}
            x={getStringX(idx)}
            y={height - 6}
            textAnchor="middle"
            className="fill-[#8A7C6E] font-medium"
            fontSize={11}
          >
            {label}
          </text>
        ))}
    </svg>
  );
}
