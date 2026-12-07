import { NextResponse } from "next/server";
import {
  createCourse,
  listCoursesWithLessons,
} from "@/lib/curriculum-store";

export async function GET() {
  try {
    const data = await listCoursesWithLessons();
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/courses error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách giáo trình." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: string;
      level?: string;
      description?: string;
    };

    const title = body.title?.trim();
    if (!title) {
      return NextResponse.json(
        { error: "Vui lòng nhập tên khóa học." },
        { status: 400 }
      );
    }

    const result = await createCourse({
      title,
      level: body.level?.trim() || "Cơ bản",
      description: body.description?.trim() || "",
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("POST /api/courses error:", error);
    return NextResponse.json(
      { error: "Không thể tạo khóa học mới." },
      { status: 500 }
    );
  }
}
