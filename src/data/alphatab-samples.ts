export interface AlphaTabSample {
  id: string;
  title: string;
  subtitle: string;
  defaultYoutubeUrl?: string;
  alphaTex: string;
}

export const ALPHATAB_SAMPLES: AlphaTabSample[] = [
  {
    id: "rock-riff-multitrack",
    title: "Rock Power Chord Riff (2 Tracks: Guitar + Bass)",
    subtitle: "Thử ngay Mixer từng track (Solo / Mute / Âm lượng) và chỉnh tốc độ",
    alphaTex: `\\title "Rock Power Chord Riff"
\\subtitle "Guitar Điện Studio — Mẫu đa track"
\\tempo 110
.
\\track "Electric Guitar (Overdrive)"
\\instrument 29
\\tuning E4 B3 G3 D3 A2 E2
:8 (0.6 2.5 2.4) (0.6 2.5 2.4) (3.6 5.5 5.4) (0.6 2.5 2.4) (5.6 7.5 7.4) (5.6 7.5 7.4) (3.6 5.5 5.4) (2.6 4.5 4.4) |
:8 (0.6 2.5 2.4) (0.6 2.5 2.4) (3.6 5.5 5.4) (5.6 7.5 7.4) :4 (7.6 9.5 9.4) (5.6 7.5 7.4) |
:8 (3.6 5.5 5.4) (3.6 5.5 5.4) (5.6 7.5 7.4) (5.6 7.5 7.4) :2 (0.6 2.5 2.4) |
:8 0.6 3.6 5.6 7.6 5.6 3.6 :4 (0.6 2.5 2.4) |

\\track "Electric Bass"
\\instrument 33
\\tuning G2 D2 A1 E1
:8 0.4 0.4 3.4 0.4 5.4 5.4 3.4 2.4 |
:8 0.4 0.4 3.4 5.4 :4 7.4 5.4 |
:8 3.4 3.4 5.4 5.4 :2 0.4 |
:8 0.4 3.4 5.4 7.4 5.4 3.4 :4 0.4 |`,
  },
  {
    id: "blues-shuffle-a",
    title: "Blues Groove in A (2 Tracks: Guitar + Bass)",
    subtitle: "Tập giữ nhịp Blues 96 BPM — có thể bôi đen lặp đoạn (A-B Loop)",
    alphaTex: `\\title "Blues Groove in A"
\\subtitle "Guitar Điện Studio"
\\tempo 96
.
\\track "Electric Guitar (Clean)"
\\instrument 27
\\tuning E4 B3 G3 D3 A2 E2
:8 (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 4.4) (0.5 5.4) (0.5 4.4) (0.5 2.4) (0.5 2.4) |
:8 (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 4.4) (0.5 5.4) (0.5 4.4) (0.5 2.4) (0.5 2.4) |
:8 (0.4 2.3) (0.4 2.3) (0.4 4.3) (0.4 4.3) (0.4 5.3) (0.4 4.3) (0.4 2.3) (0.4 2.3) |
:8 (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 4.4) :4 (0.6 2.5) (0.5 2.4) |

\\track "Electric Bass"
\\instrument 33
\\tuning G2 D2 A1 E1
:4 0.3 4.3 2.2 4.2 |
:4 0.3 4.3 2.2 4.2 |
:4 0.2 4.2 2.1 4.1 |
:4 0.3 4.3 0.4 0.3 |`,
  },
  {
    id: "pentatonic-lead-drill",
    title: "A Minor Pentatonic Lead Drill (Solo)",
    subtitle: "Chạy ngón Box 1 ngăn 5–8 — thích hợp tập chậm 50% → 100%",
    alphaTex: `\\title "A Minor Pentatonic Lead Drill"
\\subtitle "Box 1 — Ngăn 5 đến Ngăn 8"
\\tempo 90
.
\\track "Lead Guitar"
\\instrument 30
\\tuning E4 B3 G3 D3 A2 E2
:8 5.6 8.6 5.5 7.5 5.4 7.4 5.3 7.3 |
:8 5.2 8.2 5.1 8.1 8.1 5.1 8.2 5.2 |
:8 7.3 5.3 7.4 5.4 7.5 5.5 8.6 5.6 |
:8 5.3 7.3 5.2 8.2 5.1 8.1 :4 5.1 |`,
  },
];
