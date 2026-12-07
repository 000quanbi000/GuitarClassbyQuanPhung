import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { deleteUserAccount, updateUserAccount } from "@/lib/user-store";
import type { UserRole } from "@/db/schema";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }
  if (currentUser.role !== "teacher") {
    return NextResponse.json(
      { error: "Chỉ Giáo viên mới có quyền chỉnh sửa tài khoản." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const userId = Number(id);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
  }

  try {
    const body = (await request.json()) as {
      isActive?: boolean;
      role?: UserRole;
      newPassword?: string;
      name?: string;
    };

    if (userId === currentUser.id && body.isActive === false) {
      return NextResponse.json(
        { error: "Không thể tự khóa tài khoản đang đăng nhập." },
        { status: 400 }
      );
    }

    if (body.newPassword && body.newPassword.length < 6) {
      return NextResponse.json(
        { error: "Mật khẩu mới phải có ít nhất 6 ký tự." },
        { status: 400 }
      );
    }

    const updated = await updateUserAccount(userId, body);
    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy tài khoản." },
        { status: 404 }
      );
    }

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("PATCH /api/users/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật tài khoản." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }
  if (currentUser.role !== "teacher") {
    return NextResponse.json(
      { error: "Chỉ Giáo viên mới có quyền xóa tài khoản." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const userId = Number(id);
  if (!Number.isFinite(userId)) {
    return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
  }

  if (userId === currentUser.id) {
    return NextResponse.json(
      { error: "Không thể tự xóa tài khoản đang đăng nhập." },
      { status: 400 }
    );
  }

  try {
    await deleteUserAccount(userId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/users/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa tài khoản." },
      { status: 500 }
    );
  }
}
