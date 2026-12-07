import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createUserAccount, listAllUsers } from "@/lib/user-store";
import type { UserRole } from "@/db/schema";

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }
  if (currentUser.role !== "teacher") {
    return NextResponse.json(
      { error: "Chỉ Giáo viên mới có quyền xem danh sách học viên." },
      { status: 403 }
    );
  }

  try {
    const data = await listAllUsers();
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách tài khoản." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }
  if (currentUser.role !== "teacher") {
    return NextResponse.json(
      { error: "Chỉ Giáo viên mới có quyền tạo tài khoản học viên." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: UserRole;
    };

    const result = await createUserAccount({
      name: body.name ?? "",
      email: body.email ?? "",
      password: body.password ?? "",
      role: body.role === "teacher" ? "teacher" : "student",
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      { user: result.user, storageMode: result.storageMode },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/users error:", error);
    return NextResponse.json(
      { error: "Không thể tạo tài khoản." },
      { status: 500 }
    );
  }
}
