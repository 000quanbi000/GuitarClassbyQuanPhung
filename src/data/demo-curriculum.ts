import type { VexFlowExampleData } from "@/db/schema";

export interface LessonDTO {
  id: number;
  courseId: number;
  title: string;
  summary: string;
  content: string;
  chordsUsed: string[];
  vexflowExample: VexFlowExampleData | null;
  sortOrder: number;
}

export interface CourseWithLessonsDTO {
  id: number;
  slug: string;
  title: string;
  level: string;
  description: string;
  sortOrder: number;
  lessons: LessonDTO[];
}

export const VEXFLOW_PRESETS: {
  id: string;
  label: string;
  example: VexFlowExampleData;
}[] = [
  {
    id: "a-minor-pentatonic",
    label: "Âm giai La Ngũ Cung (Ngăn 5)",
    example: {
      title: "A Minor Pentatonic — Box 1 (Ngăn 5–8)",
      timeSignature: "4/4",
      tempoBpm: 80,
      notation: "6/5:8 6/8:8 5/5:8 5/7:8 4/5:8 4/7:8 3/5:8 3/7:8",
    },
  },
  {
    id: "power-chord-riff",
    label: "Riff Power Chord Rock (E5 → G5 → A5)",
    example: {
      title: "Riff Power Chord cơ bản — Palm Mute",
      timeSignature: "4/4",
      tempoBpm: 100,
      notation:
        "(6/0 5/2 4/2):q (6/0 5/2 4/2):q (6/3 5/5 4/5):q (6/5 5/7 4/7):q",
    },
  },
  {
    id: "c-major-arpeggio",
    label: "Rải dây hợp âm Đô Trưởng (C)",
    example: {
      title: "Mẫu rải dây cơ bản trên hợp âm C",
      timeSignature: "4/4",
      tempoBpm: 75,
      notation: "5/3:8 4/2:8 3/0:8 2/1:8 1/0:8 2/1:8 3/0:8 4/2:8",
    },
  },
  {
    id: "blues-lick-a",
    label: "Câu Lick Blues cơ bản (Tone Am)",
    example: {
      title: "Blues Lick mở đầu trên dây 3 & dây 2",
      timeSignature: "4/4",
      tempoBpm: 85,
      notation: "3/5:8 3/7:8 2/5:q 2/8:8 2/5:8 3/7:q",
    },
  },
];

export const INITIAL_DEMO_COURSES: CourseWithLessonsDTO[] = [
  {
    id: 1,
    slug: "nhap-mon-guitar-dien",
    title: "Nhập môn Guitar Điện & Làm quen Cần đàn",
    level: "Cơ bản",
    description:
      "Lộ trình nền tảng giúp học sinh thuộc nốt trên cần đàn, cầm phím (pick) đúng kỹ thuật và đánh được các hợp âm đầu tiên.",
    sortOrder: 1,
    lessons: [
      {
        id: 101,
        courseId: 1,
        title: "Bài 1: Tư thế tay & Rải dây trên hợp âm C – Am – F – G",
        summary:
          "Làm quen vòng hợp âm phổ biến nhất và kiểm soát lực phím gảy đều tay.",
        content: `### Mục tiêu bài học
- Bấm sạch tiếng 4 hợp âm nền tảng: **C, Am, Fmaj7 (hoặc F chặn), G**.
- Tập gảy phím luân phiên **xuống – lên (Alternate Picking)** đều nhịp với máy đếm nhịp ở 70–80 BPM.

### Hướng dẫn luyện tập
1. Bắt đầu ở chế độ **Clean**, đánh chậm từng nốt trong mẫu rải dây bên dưới để đảm bảo không có dây nào bị tịt tiếng.
2. Khi chuyển từ **C → Am**, giữ nguyên ngón trỏ ở ngăn 1 dây 2 làm điểm tựa.
3. Lặp lại mỗi ô nhịp 4 lần trước khi tăng tốc độ thêm 5 BPM.`,
        chordsUsed: ["C", "Am", "Fmaj7", "G"],
        vexflowExample: VEXFLOW_PRESETS[2].example,
        sortOrder: 1,
      },
      {
        id: 102,
        courseId: 1,
        title: "Bài 2: Power Chord & Kỹ thuật Palm Mute (Rock / Pop)",
        summary:
          "Cách bấm Power Chord 2–3 dây và dùng cạnh bàn tay phải chặn cầu ngựa tạo tiếng dày, gọn.",
        content: `### Tại sao Guitar Điện dùng Power Chord?
Khi bật **Overdrive / Distortion**, hợp âm đủ 6 dây dễ bị đục tiếng. Power Chord chỉ gồm bậc **1 – 5 – 8** nên nghe cực kỳ chắc, gọn và mạnh mẽ.

### Bài tập áp dụng
1. Đặt cạnh ngoài bàn tay phải chạm nhẹ ngay sát cầu ngựa (bridge) để tạo hiệu ứng **Palm Mute**.
2. Di chuyển cùng 1 thế tay qua **E5 → G5 → A5** theo khuông nhạc & Tab phía dưới.
3. Chú ý ngón trỏ tay trái nằm nhẹ lên các dây dưới để tắt hoàn toàn tạp âm.`,
        chordsUsed: ["E5", "G5", "A5", "C5"],
        vexflowExample: VEXFLOW_PRESETS[1].example,
        sortOrder: 2,
      },
    ],
  },
  {
    id: 2,
    slug: "lead-guitar-pentatonic",
    title: "Lead Guitar: Âm giai Ngũ Cung & Câu Lick Blues",
    level: "Trung cấp",
    description:
      "Làm chủ Box 1 âm giai Minor Pentatonic để bắt đầu tự phiêu solo trên nền nhạc guitar điện.",
    sortOrder: 2,
    lessons: [
      {
        id: 201,
        courseId: 2,
        title: "Bài 1: Chạy ngón A Minor Pentatonic (Box 1 — Ngăn 5)",
        summary:
          "Thuộc lòng thế tay số 1 ở ngăn 5 và phân công đúng 1 ngón cho mỗi ngăn.",
        content: `### Quy tắc chia ngón (Ngăn 5–8)
- **Ngón trỏ (1):** phụ trách toàn bộ ngăn 5.
- **Ngón áp út (3):** phụ trách ngăn 7.
- **Ngón út (4):** phụ trách ngăn 8.

### Gợi ý tập
Bấm sang tab **Phòng tập**, chọn Âm giai **A Minor Pentatonic** để nhìn toàn cảnh trên cần đàn 24 phím, sau đó tập chạy lên – xuống theo bản Tab bên dưới.`,
        chordsUsed: ["Am", "Am7", "Dm7", "E7"],
        vexflowExample: VEXFLOW_PRESETS[0].example,
        sortOrder: 1,
      },
      {
        id: 202,
        courseId: 2,
        title: "Bài 2: Câu Lick Blues đầu tiên trên dây 3 & dây 2",
        summary:
          "Ghép các nốt trong Pentatonic thành một câu giai điệu có nhịp điệu và điểm dừng rõ ràng.",
        content: `### Biến âm giai thành âm nhạc
Đừng chỉ chạy âm giai lên xuống máy móc! Hãy nhấn nhá vào các nốt **ngân dài (nốt đen)** ở cuối câu để câu solo có "hơi thở".

### Thử thách nhỏ
Sau khi đánh mượt câu Lick bên dưới ở 85 BPM, hãy thử thêm kỹ thuật **Vibrato (rung dây)** nhẹ ở nốt cuối cùng (dây 3 ngăn 7).`,
        chordsUsed: ["Am7", "D7", "E7#9"],
        vexflowExample: VEXFLOW_PRESETS[3].example,
        sortOrder: 2,
      },
    ],
  },
];
