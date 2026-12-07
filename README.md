# Guitar Điện Studio

Web app dạy và học Guitar Điện tối giản (Next.js App Router + Tailwind CSS + Neon PostgreSQL + Drizzle ORM + VexFlow + alphaTab), thiết kế sẵn sàng triển khai trên **Vercel**.

## Tính năng hiện tại
- **Phiên 1 — Phòng tập:**
  - Cần đàn ảo **24 phím** tương tác, phát tiếng guitar điện (Web Audio API — Clean / Overdrive), hiển thị tên nốt / xướng âm Đô–Rê–Mi, đổi lên dây (Standard / Drop D / Eb), tìm nhanh 1 nốt và đánh dấu âm giai.
  - Thư viện **85 thế bấm hợp âm phủ đủ 12 giọng** (Cơ bản, Chặn & Power Chord, Nâng cao), chọn nhanh hợp âm màu theo nốt gốc (Root), quạt xuống/lên & rải dây.
- **Phiên 2 — Giáo trình & VexFlow:**
  - Quản lý Khóa học & Bài giảng kết nối **Neon PostgreSQL** (tự động chạy chế độ Demo khi chưa gắn `DATABASE_URL`).
  - Vẽ khuông nhạc chuẩn + Tab 6 dây bằng **VexFlow** kèm nút nghe thử mẫu.
- **Phiên 3 — Tab Guitar Pro (alphaTab):**
  - Đọc và phát file `.gp`, `.gpx`, `.gp5`, `.gp4`, `.gp3`, `.musicxml`, `.tex`.
  - **Mixer từng track** (Solo, Mute, Âm lượng), chỉnh tốc độ (`50%–115%`), lặp đoạn A-B, Metronome, Count-in.
  - **Đồng bộ Video YouTube ↔ Tab** với căn chỉnh độ trễ (Offset).

## Chạy cục bộ (Local)
```bash
npm install
npm run dev
```

## Kết nối Neon PostgreSQL & Deploy Vercel
1. Tạo database miễn phí tại [neon.tech](https://neon.tech) và lấy `DATABASE_URL`.
2. Thêm biến môi trường `DATABASE_URL` vào `.env.local` (khi chạy local) và vào **Settings → Environment Variables** trên Vercel.
3. Tạo bảng trên Neon bằng lệnh:
```bash
npm run db:push
```
