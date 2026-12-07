import { NextResponse } from "next/server";
import { deleteLesson } from "@/lib/curriculum-store";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const lessonId = Number(id);
    if (!Number.isFinite(lessonId)) {
      return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
    }

    const result = await deleteLesson(lessonId);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("DELETE /api/lessons/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa bài giảng." },
      { status: 500 }
    );
  }
}
