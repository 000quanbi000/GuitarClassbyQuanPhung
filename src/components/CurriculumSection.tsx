"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Plus,
  Database,
  Trash2,
  Music,
  PenLine,
  CheckCircle2,
} from "lucide-react";
import {
  VEXFLOW_PRESETS,
  type CourseWithLessonsDTO,
  type LessonDTO,
} from "@/data/demo-curriculum";
import { CHORDS, type ChordDefinition } from "@/data/chords";
import type { GuitarTone } from "@/lib/guitar-audio";
import { VexFlowStaff } from "@/components/VexFlowStaff";

interface CurriculumSectionProps {
  tone: GuitarTone;
  isTeacher: boolean;
  onJumpToChord: (chord: ChordDefinition) => void;
}

export function CurriculumSection({
  tone,
  isTeacher,
  onJumpToChord,
}: CurriculumSectionProps) {
  const [courses, setCourses] = useState<CourseWithLessonsDTO[]>([]);
  const [storageMode, setStorageMode] = useState<"neon" | "demo">("demo");
  const [loading, setLoading] = useState(true);

  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [teacherMode, setTeacherMode] = useState(false);

  // New Course Form
  const [showNewCourse, setShowNewCourse] = useState(false);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseLevel, setCourseLevel] = useState("Cơ bản");
  const [courseDesc, setCourseDesc] = useState("");

  // New Lesson Composer Form
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonSummary, setLessonSummary] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [lessonChordsInput, setLessonChordsInput] = useState("Am, Dm7, E7");
  const [vexTitle, setVexTitle] = useState(VEXFLOW_PRESETS[0].example.title);
  const [vexTimeSig, setVexTimeSig] = useState("4/4");
  const [vexBpm, setVexBpm] = useState(85);
  const [vexNotation, setVexNotation] = useState(
    VEXFLOW_PRESETS[0].example.notation
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/courses");
      const data = (await res.json()) as {
        storageMode: "neon" | "demo";
        courses: CourseWithLessonsDTO[];
      };
      setCourses(data.courses ?? []);
      setStorageMode(data.storageMode ?? "demo");

      if (data.courses && data.courses.length > 0) {
        const firstCourse = data.courses[0];
        setSelectedCourseId((prev) => prev ?? firstCourse.id);
        if (firstCourse.lessons.length > 0) {
          setSelectedLessonId((prev) => prev ?? firstCourse.lessons[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const activeCourse =
    courses.find((c) => c.id === selectedCourseId) ?? courses[0] ?? null;

  const activeLesson: LessonDTO | null =
    activeCourse?.lessons.find((l) => l.id === selectedLessonId) ??
    activeCourse?.lessons[0] ??
    null;

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim()) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: courseTitle,
          level: courseLevel,
          description: courseDesc,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { course: CourseWithLessonsDTO };
        setCourses((prev) => [...prev, data.course]);
        setSelectedCourseId(data.course.id);
        setCourseTitle("");
        setCourseDesc("");
        setShowNewCourse(false);
        setFeedback("Đã tạo khóa học mới!");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse || !lessonTitle.trim()) return;
    setSaving(true);
    setFeedback(null);
    try {
      const chordsUsed = lessonChordsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: activeCourse.id,
          title: lessonTitle,
          summary: lessonSummary,
          content: lessonContent,
          chordsUsed,
          vexflowExample: vexNotation.trim()
            ? {
                title: vexTitle.trim() || "Ví dụ khuông nhạc & Tab",
                timeSignature: vexTimeSig,
                tempoBpm: Number(vexBpm) || 85,
                notation: vexNotation.trim(),
              }
            : null,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { lesson: LessonDTO };
        setCourses((prev) =>
          prev.map((c) =>
            c.id === activeCourse.id
              ? { ...c, lessons: [...c.lessons, data.lesson] }
              : c
          )
        );
        setSelectedLessonId(data.lesson.id);
        setLessonTitle("");
        setLessonSummary("");
        setLessonContent("");
        setTeacherMode(false);
        setFeedback("Đã đăng bài giảng thành công!");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLesson = async (lessonId: number) => {
    const res = await fetch(`/api/lessons/${lessonId}`, { method: "DELETE" });
    if (res.ok && activeCourse) {
      setCourses((prev) =>
        prev.map((c) =>
          c.id === activeCourse.id
            ? { ...c, lessons: c.lessons.filter((l) => l.id !== lessonId) }
            : c
        )
      );
      setSelectedLessonId(null);
    }
  };

  return (
    <section className="space-y-5">
      {/* Top Status & Mode Switcher */}
      <div className="rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-[#2C251E]">
              Giáo trình &amp; Bài giảng Guitar Điện
            </h2>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                storageMode === "neon"
                  ? "bg-[#E2EFE4] text-[#2B6638]"
                  : "bg-[#F3E5D0] text-[#8E4B28]"
              }`}
            >
              <Database className="h-3 w-3" />
              {storageMode === "neon"
                ? "Neon PostgreSQL đang kết nối"
                : "Chế độ Demo (chưa gắn DATABASE_URL Neon)"}
            </span>
          </div>
          <p className="text-sm text-[#74675A] mt-0.5">
            Quản lý khóa học, soạn bài giảng kèm hợp âm bấm trực tiếp và khuông nhạc/Tab tĩnh bằng VexFlow.
          </p>
        </div>

        {isTeacher && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTeacherMode((v) => !v)}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                teacherMode
                  ? "bg-[#2C251E] text-[#FCF9F3]"
                  : "bg-[#B5653B] text-[#FCF9F3] hover:bg-[#9C522B]"
              }`}
            >
              {teacherMode ? (
                <>
                  <BookOpen className="h-4 w-4" />
                  Xem như Học sinh
                </>
              ) : (
                <>
                  <PenLine className="h-4 w-4" />
                  Soạn bài (Giáo viên)
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-[#CBE0CE] bg-[#EDF6EE] px-4 py-2.5 text-xs font-medium text-[#2A5E36]">
          <CheckCircle2 className="h-4 w-4" />
          {feedback}
        </div>
      )}

      {/* Main Split: Left Sidebar (Courses & Lessons) + Right Content / Composer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#74675A]">
                Danh sách khóa học ({courses.length})
              </span>
              {isTeacher && (
                <button
                  type="button"
                  onClick={() => setShowNewCourse((v) => !v)}
                  className="flex items-center gap-1 rounded-lg border border-[#D8CBB6] bg-[#F6EFE2] px-2.5 py-1 text-xs font-semibold text-[#2C251E] hover:border-[#B5653B] transition"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm khóa
                </button>
              )}
            </div>

            {isTeacher && showNewCourse && (
              <form
                onSubmit={handleCreateCourse}
                className="mb-4 rounded-xl border border-[#DFC9AE] bg-[#F6EFE2] p-3 space-y-2.5"
              >
                <input
                  type="text"
                  required
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="Tên khóa học mới..."
                  className="w-full rounded-lg border border-[#D8CBB6] bg-[#FCF9F3] px-3 py-1.5 text-xs text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
                />
                <select
                  value={courseLevel}
                  onChange={(e) => setCourseLevel(e.target.value)}
                  className="w-full rounded-lg border border-[#D8CBB6] bg-[#FCF9F3] px-3 py-1.5 text-xs text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
                >
                  <option value="Cơ bản">Trình độ: Cơ bản</option>
                  <option value="Trung cấp">Trình độ: Trung cấp</option>
                  <option value="Nâng cao">Trình độ: Nâng cao</option>
                </select>
                <textarea
                  rows={2}
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  placeholder="Mô tả ngắn khóa học..."
                  className="w-full rounded-lg border border-[#D8CBB6] bg-[#FCF9F3] px-3 py-1.5 text-xs text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNewCourse(false)}
                    className="rounded-lg px-2.5 py-1 text-xs text-[#6E6256]"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-[#2C251E] px-3 py-1 text-xs font-semibold text-[#FCF9F3]"
                  >
                    Lưu khóa học
                  </button>
                </div>
              </form>
            )}

            {loading ? (
              <div className="py-6 text-center text-xs text-[#8A7C6E]">
                Đang tải giáo trình...
              </div>
            ) : (
              <div className="space-y-3">
                {courses.map((course) => {
                  const isCourseActive = activeCourse?.id === course.id;
                  return (
                    <div
                      key={course.id}
                      className={`rounded-xl border p-3 transition ${
                        isCourseActive
                          ? "border-[#B5653B] bg-[#F7EFE2]"
                          : "border-[#EAE0D0] bg-[#FAF6EE] hover:border-[#D4C4AC]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCourseId(course.id);
                          setSelectedLessonId(course.lessons[0]?.id ?? null);
                        }}
                        className="w-full text-left"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#2C251E]">
                            {course.title}
                          </span>
                          <span className="shrink-0 rounded-full bg-[#E8DBC7] px-2 py-0.5 text-[10px] font-semibold text-[#5D4E40]">
                            {course.level}
                          </span>
                        </div>
                        {course.description && (
                          <p className="mt-1 text-xs text-[#74675A] line-clamp-2">
                            {course.description}
                          </p>
                        )}
                      </button>

                      {/* Lessons list inside active course */}
                      {isCourseActive && (
                        <div className="mt-3 space-y-1.5 border-t border-[#E6D9C5] pt-2.5">
                          {course.lessons.length === 0 ? (
                            <p className="text-xs italic text-[#8A7C6E]">
                              Chưa có bài giảng nào trong khóa này.
                            </p>
                          ) : (
                            course.lessons.map((lesson) => {
                              const isLessonActive =
                                activeLesson?.id === lesson.id && !teacherMode;
                              return (
                                <button
                                  key={lesson.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedLessonId(lesson.id);
                                    setTeacherMode(false);
                                  }}
                                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition ${
                                    isLessonActive
                                      ? "bg-[#2C251E] text-[#FCF9F3]"
                                      : "bg-[#FCF9F3] text-[#4A3F35] hover:bg-[#EFE7D8]"
                                  }`}
                                >
                                  <Music className="h-3.5 w-3.5 shrink-0 opacity-75" />
                                  <span className="line-clamp-1">
                                    {lesson.title}
                                  </span>
                                </button>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Neon Quick Setup Hint when in Demo Mode (Teacher only) */}
          {isTeacher && storageMode === "demo" && (
            <div className="rounded-2xl border border-[#DFC9AE] bg-[#F5EAD8] p-4 text-xs text-[#5A493A] space-y-1.5">
              <div className="font-semibold text-[#8E4B28]">
                Kết nối Neon PostgreSQL (khi đẩy lên Vercel):
              </div>
              <p>
                1. Tạo database miễn phí tại{" "}
                <span className="font-semibold">neon.tech</span> và copy chuỗi{" "}
                <code className="rounded bg-[#FCF9F3] px-1">DATABASE_URL</code>.
              </p>
              <p>
                2. Dán vào file{" "}
                <code className="rounded bg-[#FCF9F3] px-1">.env.local</code>{" "}
                (hoặc Vercel Environment Variables), rồi chạy{" "}
                <code className="rounded bg-[#FCF9F3] px-1">
                  npm.cmd run db:push
                </code>{" "}
                để tự động tạo bảng.
              </p>
            </div>
          )}
        </aside>

        {/* Right Panel: Student Lesson Viewer OR Teacher Lesson Composer */}
        <div className="lg:col-span-8">
          {isTeacher && teacherMode ? (
            <form
              onSubmit={handleCreateLesson}
              className="rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-5 sm:p-6 space-y-4"
            >
              <div className="border-b border-[#EAE0D0] pb-3">
                <h3 className="text-base font-semibold text-[#2C251E]">
                  Soạn bài giảng mới — Khóa: {activeCourse?.title ?? "Chưa chọn"}
                </h3>
                <p className="text-xs text-[#74675A] mt-0.5">
                  Viết nội dung bài học, gắn hợp âm liên quan và chèn ví dụ khuông nhạc + Tab VexFlow xem trước trực tiếp.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5D5146] mb-1">
                    Tiêu đề bài giảng *
                  </label>
                  <input
                    type="text"
                    required
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    placeholder="Ví dụ: Bài 3: Chạy ngón Minor Pentatonic & Bending"
                    className="w-full rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] px-3.5 py-2 text-sm text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5D5146] mb-1">
                    Tóm tắt ngắn
                  </label>
                  <input
                    type="text"
                    value={lessonSummary}
                    onChange={(e) => setLessonSummary(e.target.value)}
                    placeholder="Mục tiêu chính của buổi học..."
                    className="w-full rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] px-3.5 py-2 text-sm text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5D5146] mb-1">
                    Hợp âm trong bài (cách nhau bằng dấu phẩy)
                  </label>
                  <input
                    type="text"
                    value={lessonChordsInput}
                    onChange={(e) => setLessonChordsInput(e.target.value)}
                    placeholder="C, Am, F, G, E5..."
                    className="w-full rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] px-3.5 py-2 text-sm text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5D5146] mb-1">
                  Nội dung bài giảng
                </label>
                <textarea
                  rows={5}
                  value={lessonContent}
                  onChange={(e) => setLessonContent(e.target.value)}
                  placeholder="Ghi chú kỹ thuật tay trái, tay phải, bài tập về nhà..."
                  className="w-full rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] px-3.5 py-2.5 text-sm text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
                />
              </div>

              {/* VexFlow Composer Block */}
              <div className="rounded-xl border border-[#E2D6C3] bg-[#F6EFE2] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#2C251E]">
                    Ví dụ Khuông nhạc &amp; Tab (VexFlow)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {VEXFLOW_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setVexTitle(preset.example.title);
                          setVexTimeSig(preset.example.timeSignature);
                          setVexBpm(preset.example.tempoBpm ?? 85);
                          setVexNotation(preset.example.notation);
                        }}
                        className="rounded-lg border border-[#D8CBB6] bg-[#FCF9F3] px-2 py-1 text-[11px] font-medium text-[#4A3F35] hover:border-[#B5653B]"
                      >
                        Mẫu: {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
                  <input
                    type="text"
                    value={vexTitle}
                    onChange={(e) => setVexTitle(e.target.value)}
                    placeholder="Tên ví dụ..."
                    className="sm:col-span-2 rounded-lg border border-[#D8CBB6] bg-[#FCF9F3] px-3 py-1.5 text-xs text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
                  />
                  <select
                    value={vexTimeSig}
                    onChange={(e) => setVexTimeSig(e.target.value)}
                    className="rounded-lg border border-[#D8CBB6] bg-[#FCF9F3] px-3 py-1.5 text-xs text-[#2C251E]"
                  >
                    <option value="4/4">Nhịp 4/4</option>
                    <option value="3/4">Nhịp 3/4</option>
                    <option value="6/8">Nhịp 6/8</option>
                  </select>
                  <input
                    type="number"
                    min={40}
                    max={220}
                    value={vexBpm}
                    onChange={(e) => setVexBpm(Number(e.target.value))}
                    placeholder="BPM"
                    className="rounded-lg border border-[#D8CBB6] bg-[#FCF9F3] px-3 py-1.5 text-xs text-[#2C251E]"
                  />
                </div>

                <div>
                  <input
                    type="text"
                    value={vexNotation}
                    onChange={(e) => setVexNotation(e.target.value)}
                    placeholder="dây/ngăn:trường_độ (w, h, q, 8) — VD: 6/5:8 6/8:8 (6/0 5/2 4/2):q"
                    className="w-full rounded-lg border border-[#D8CBB6] bg-[#FCF9F3] px-3 py-2 font-mono text-xs text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-[#7A6D60]">
                    Cú pháp nhanh: <code>dây/ngăn:trường_độ</code> (<code>8</code> = móc đơn, <code>q</code> = đen, <code>h</code> = trắng, <code>w</code> = tròn). Gộp hợp âm trong ngoặc: <code>(6/0 5/2 4/2):q</code>.
                  </p>
                </div>

                {/* Live VexFlow Preview */}
                <VexFlowStaff
                  tone={tone}
                  example={{
                    title: vexTitle,
                    timeSignature: vexTimeSig,
                    tempoBpm: vexBpm,
                    notation: vexNotation,
                  }}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTeacherMode(false)}
                  className="rounded-xl border border-[#D8CBB6] bg-[#F7F2E8] px-4 py-2 text-xs font-semibold text-[#5D5146]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving || !activeCourse}
                  className="rounded-xl bg-[#B5653B] px-5 py-2 text-xs font-semibold text-[#FCF9F3] hover:bg-[#9C522B] disabled:opacity-50 transition"
                >
                  {saving ? "Đang lưu..." : "Đăng bài giảng"}
                </button>
              </div>
            </form>
          ) : activeLesson ? (
            <article className="rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#EAE0D0] pb-4">
                <div>
                  <div className="text-xs font-semibold text-[#9C522B]">
                    {activeCourse?.title}
                  </div>
                  <h3 className="text-xl font-bold text-[#2C251E] mt-1">
                    {activeLesson.title}
                  </h3>
                  {activeLesson.summary && (
                    <p className="text-sm text-[#6E6256] mt-1">
                      {activeLesson.summary}
                    </p>
                  )}
                </div>
                {isTeacher && (
                  <button
                    type="button"
                    onClick={() => handleDeleteLesson(activeLesson.id)}
                    title="Xóa bài giảng này"
                    className="rounded-lg border border-[#E6DCCB] p-2 text-[#8C7E70] hover:border-[#C97C63] hover:text-[#9E3E24] transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Linked Chords — click to jump directly to Chord + 24-fret board */}
              {activeLesson.chordsUsed.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#74675A]">
                    Hợp âm trong bài (bấm để xem thế bấm &amp; nghe tiếng):
                  </span>
                  {activeLesson.chordsUsed.map((sym) => {
                    const matched = CHORDS.find(
                      (c) => c.symbol.toLowerCase() === sym.toLowerCase()
                    );
                    return (
                      <button
                        key={sym}
                        type="button"
                        disabled={!matched}
                        onClick={() => matched && onJumpToChord(matched)}
                        className="rounded-lg border border-[#DFC9AE] bg-[#F5EAD8] px-3 py-1 text-xs font-bold text-[#8E4B28] hover:bg-[#B5653B] hover:text-[#FCF9F3] disabled:opacity-50 transition"
                      >
                        {sym}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Lesson Text Content (formatted headings & bold) */}
              <div className="rounded-xl border border-[#EAE0D0] bg-[#FAF6EE] p-4 space-y-2 text-sm leading-relaxed text-[#3A3128]">
                {activeLesson.content.split("\n").map((line, idx) => {
                  const trimmed = line.trim();
                  if (!trimmed) return <div key={idx} className="h-1" />;
                  if (trimmed.startsWith("### ")) {
                    return (
                      <h4
                        key={idx}
                        className="text-sm font-bold text-[#2C251E] pt-2 first:pt-0"
                      >
                        {trimmed.slice(4)}
                      </h4>
                    );
                  }
                  const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
                  return (
                    <p
                      key={idx}
                      className={trimmed.startsWith("- ") ? "pl-3" : undefined}
                    >
                      {parts.map((part, pIdx) =>
                        part.startsWith("**") && part.endsWith("**") ? (
                          <strong key={pIdx} className="font-semibold text-[#2C251E]">
                            {part.slice(2, -2)}
                          </strong>
                        ) : (
                          <React.Fragment key={pIdx}>{part}</React.Fragment>
                        )
                      )}
                    </p>
                  );
                })}
              </div>

              {/* VexFlow Static Notation + Guitar Tab */}
              {activeLesson.vexflowExample && (
                <VexFlowStaff
                  example={activeLesson.vexflowExample}
                  tone={tone}
                />
              )}
            </article>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#D8CBB6] bg-[#FCF9F3] p-10 text-center text-sm text-[#74675A]">
              Khóa học này chưa có bài giảng nào. Bấm{" "}
              <strong className="text-[#2C251E]">Soạn bài (Giáo viên)</strong>{" "}
              để tạo bài đầu tiên nhé!
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
