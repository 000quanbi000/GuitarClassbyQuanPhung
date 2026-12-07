"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Music2, Lock, Mail, LogIn, Loader2 } from "lucide-react";

interface LoginFormProps {
  isDemoMode: boolean;
}

export function LoginForm({ isDemoMode }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6F1E7] px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2C251E] text-[#F6F1E7] shadow-2xs">
              <Music2 className="h-6 w-6" />
            </div>
            <h1 className="mt-3 text-xl font-bold tracking-tight text-[#2C251E]">
              Guitar Điện Studio
            </h1>
            <p className="mt-1 text-xs text-[#74675A]">
              Lớp học riêng — Vui lòng đăng nhập bằng tài khoản do giáo viên cấp
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#5D5146] mb-1.5">
                Email hoặc Tên đăng nhập
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7E70]" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vd: hocvien1@guitar.vn"
                  className="w-full rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] pl-9 pr-3.5 py-2.5 text-base sm:text-sm text-[#2C251E] placeholder:text-[#9A8C7D] focus:border-[#B5653B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5D5146] mb-1.5">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7E70]" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  className="w-full rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] pl-9 pr-3.5 py-2.5 text-base sm:text-sm text-[#2C251E] placeholder:text-[#9A8C7D] focus:border-[#B5653B] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-[#E6B8A8] bg-[#FDF1EC] px-3.5 py-2.5 text-xs font-medium text-[#9E3E24]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2C251E] py-2.5 text-sm font-semibold text-[#FCF9F3] hover:bg-[#41372D] disabled:opacity-60 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang đăng nhập...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Đăng nhập
                </>
              )}
            </button>
          </form>

          <p className="text-center text-[11px] text-[#8A7C6E]">
            Chưa có tài khoản? Vui lòng liên hệ trực tiếp giáo viên để được cấp tài khoản học tập.
          </p>
        </div>

        {/* Helpful Demo Credentials Card (ONLY shown when Neon DATABASE_URL is not configured yet) */}
        {isDemoMode && (
          <div className="rounded-2xl border border-[#DFC9AE] bg-[#F4E9D8] p-4 text-xs text-[#5A493A] space-y-2">
            <div className="font-semibold text-[#8E4B28]">
              Tài khoản dùng thử (Chế độ Demo chưa gắn Neon DB):
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@guitar.vn");
                  setPassword("admin123");
                }}
                className="rounded-xl border border-[#D8CBB6] bg-[#FCF9F3] p-2.5 text-left hover:border-[#B5653B] transition"
              >
                <div className="font-bold text-[#2C251E]">Giáo viên (Admin)</div>
                <div className="text-[11px] text-[#6E6256] mt-0.5">
                  admin@guitar.vn / admin123
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("hocvien@guitar.vn");
                  setPassword("hocvien123");
                }}
                className="rounded-xl border border-[#D8CBB6] bg-[#FCF9F3] p-2.5 text-left hover:border-[#B5653B] transition"
              >
                <div className="font-bold text-[#2C251E]">Học viên (Chỉ xem)</div>
                <div className="text-[11px] text-[#6E6256] mt-0.5">
                  hocvien@guitar.vn / hocvien123
                </div>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
