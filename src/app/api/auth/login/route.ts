import { NextResponse } from "next/server";
import { authenticateUser } from "@/lib/user-store";
import { createSessionToken, setSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const result = await authenticateUser(body.email ?? "", body.password ?? "");
    if (!result.ok) {
      if (result.reason === "disabled") {
        return NextResponse.json(
          { error: "Tài khoản của bạn đang bị khóa. Vui lòng liên hệ giáo viên." },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { error: "Email / tên đăng nhập hoặc mật khẩu không đúng." },
        { status: 401 }
      );
    }

    const token = await createSessionToken({
      userId: result.user.id,
      role: result.user.role,
      email: result.user.email,
      name: result.user.name,
    });
    await setSessionCookie(token);

    return NextResponse.json({ user: result.user });
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json(
      { error: "Không thể đăng nhập lúc này." },
      { status: 500 }
    );
  }
}
