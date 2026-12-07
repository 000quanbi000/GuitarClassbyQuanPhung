import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createLesson } from "@/lib/curriculum-store";
import type { VexFlowExampleData } from "@/db/schema";

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }
  if (currentUser.role !== "teacher") {
    return NextResponse.json(
      { error: "Học viên chỉ có quyền xem, không thể đăng hoặc sửa bài giảng." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      courseId?: number;
      title?: string;
      summary?: string;
      content?: string;
      chordsUsed?: string[];
      vexflowExample?: VexFlowExampleData | null;
    };

    if (!body.courseId || !body.title?.trim()) {
      return NextResponse.json(
        { error: "Thiếu khóa học hoặc tiêu đề bài giảng." },
        { status: 400 }
      );
    }

    const result = await createLesson({
      courseId: Number(body.courseId),
      title: body.title.trim(),
      summary: body.summary?.trim() || "",
      content: body.content?.trim() || "",
      chordsUsed: Array.isArray(body.chordsUsed)
        ? body.chordsUsed.map((s) => s.trim()).filter(Boolean)
        : [],
      vexflowExample: body.vexflowExample ?? null,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("POST /api/lessons error:", error);
    return NextResponse.json(
      { error: "Không thể lưu bài giảng." },
      { status: 500 }
    );
  }
}
