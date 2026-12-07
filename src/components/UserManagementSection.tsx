"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  ShieldCheck,
  Lock,
  Unlock,
  KeyRound,
  Trash2,
  CheckCircle2,
  Database,
} from "lucide-react";
import type { PublicUserDTO } from "@/lib/user-store";
import type { UserRole } from "@/db/schema";

interface UserManagementSectionProps {
  currentUserId: number;
}

export function UserManagementSection({
  currentUserId,
}: UserManagementSectionProps) {
  const [userList, setUserList] = useState<PublicUserDTO[]>([]);
  const [storageMode, setStorageMode] = useState<"neon" | "demo">("demo");
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [resetTargetId, setResetTargetId] = useState<number | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      if (res.ok) {
        const data = (await res.json()) as {
          storageMode: "neon" | "demo";
          users: PublicUserDTO[];
        };
        setUserList(data.users ?? []);
        setStorageMode(data.storageMode ?? "demo");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setSaving(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = (await res.json()) as {
        user?: PublicUserDTO;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Không thể tạo tài khoản.");
        return;
      }
      if (data.user) {
        setUserList((prev) => [...prev, data.user!]);
        setFeedback(
          `Đã cấp tài khoản cho ${data.user.name} (${data.user.email}).`
        );
        setName("");
        setEmail("");
        setPassword("");
        setRole("student");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (target: PublicUserDTO) => {
    setError(null);
    const res = await fetch(`/api/users/${target.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !target.isActive }),
    });
    const data = (await res.json()) as { user?: PublicUserDTO; error?: string };
    if (!res.ok) {
      setError(data.error || "Không thể cập nhật trạng thái.");
      return;
    }
    if (data.user) {
      setUserList((prev) =>
        prev.map((u) => (u.id === target.id ? data.user! : u))
      );
      setFeedback(
        data.user.isActive
          ? `Đã mở khóa tài khoản ${data.user.name}.`
          : `Đã khóa tài khoản ${data.user.name} (không thể đăng nhập).`
      );
    }
  };

  const handleResetPassword = async (targetId: number) => {
    setError(null);
    if (resetPasswordVal.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }
    const res = await fetch(`/api/users/${targetId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword: resetPasswordVal }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Không thể đổi mật khẩu.");
      return;
    }
    setResetTargetId(null);
    setResetPasswordVal("");
    setFeedback("Đã đặt lại mật khẩu thành công.");
  };

  const handleDeleteUser = async (target: PublicUserDTO) => {
    setError(null);
    const res = await fetch(`/api/users/${target.id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Không thể xóa tài khoản.");
      return;
    }
    setUserList((prev) => prev.filter((u) => u.id !== target.id));
    setFeedback(`Đã xóa tài khoản ${target.name}.`);
  };

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Users className="h-5 w-5 text-[#B5653B]" />
            <h2 className="text-lg font-semibold tracking-tight text-[#2C251E]">
              Quản lý Học viên &amp; Phân quyền
            </h2>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                storageMode === "neon"
                  ? "bg-[#E2EFE4] text-[#2B6638]"
                  : "bg-[#F3E5D0] text-[#8E4B28]"
              }`}
            >
              <Database className="h-3 w-3" />
              {storageMode === "neon" ? "Neon PostgreSQL" : "Chế độ Demo"}
            </span>
          </div>
          <p className="text-sm text-[#74675A] mt-0.5">
            Chế độ lớp học kín: chỉ Giáo viên mới có thể cấp tài khoản. Học viên chỉ có quyền xem bài giảng và thực hành.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#E6B8A8] bg-[#FDF1EC] px-4 py-2.5 text-xs font-medium text-[#9E3E24]">
          {error}
        </div>
      )}
      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-[#CBE0CE] bg-[#EDF6EE] px-4 py-2.5 text-xs font-medium text-[#2A5E36]">
          <CheckCircle2 className="h-4 w-4" />
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Create Account Form */}
        <form
          onSubmit={handleCreateUser}
          className="lg:col-span-4 rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-5 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 border-b border-[#EAE0D0] pb-3">
            <UserPlus className="h-4 w-4 text-[#B5653B]" />
            <h3 className="text-sm font-bold text-[#2C251E]">
              Cấp tài khoản mới
            </h3>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5D5146] mb-1">
              Họ tên học viên *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Minh Anh"
              className="w-full rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] px-3 py-2 text-sm text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5D5146] mb-1">
              Email hoặc Tên đăng nhập *
            </label>
            <input
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vd: minhanh@guitar.vn hoặc minhanh01"
              className="w-full rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] px-3 py-2 text-sm text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5D5146] mb-1">
              Mật khẩu (tối thiểu 6 ký tự) *
            </label>
            <input
              type="text"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu để gửi cho học viên..."
              className="w-full rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] px-3 py-2 text-sm text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5D5146] mb-1">
              Phân quyền
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] px-3 py-2 text-sm text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
            >
              <option value="student">Học viên (Chỉ xem &amp; thực hành)</option>
              <option value="teacher">Giáo viên (Toàn quyền quản trị)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-[#B5653B] py-2.5 text-xs sm:text-sm font-semibold text-[#FCF9F3] hover:bg-[#9C522B] disabled:opacity-50 transition"
          >
            {saving ? "Đang tạo..." : "Tạo tài khoản"}
          </button>
        </form>

        {/* Right: User List */}
        <div className="lg:col-span-8 rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-5">
          <div className="flex items-center justify-between border-b border-[#EAE0D0] pb-3 mb-4">
            <h3 className="text-sm font-bold text-[#2C251E]">
              Danh sách tài khoản ({userList.length})
            </h3>
            <span className="text-xs text-[#74675A]">
              Học viên bị khóa sẽ lập tức mất quyền truy cập
            </span>
          </div>

          {loading ? (
            <div className="py-8 text-center text-xs text-[#8A7C6E]">
              Đang tải danh sách tài khoản...
            </div>
          ) : (
            <div className="space-y-3">
              {userList.map((u) => {
                const isSelf = u.id === currentUserId;
                return (
                  <div
                    key={u.id}
                    className={`rounded-xl border p-3.5 transition ${
                      u.isActive
                        ? "border-[#EAE0D0] bg-[#FAF6EE]"
                        : "border-[#E6C5B8] bg-[#FBF2EE] opacity-80"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#2C251E]">
                            {u.name}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              u.role === "teacher"
                                ? "bg-[#2C251E] text-[#FCF9F3]"
                                : "bg-[#E8DBC7] text-[#5D4E40]"
                            }`}
                          >
                            {u.role === "teacher" && (
                              <ShieldCheck className="h-3 w-3" />
                            )}
                            {u.role === "teacher" ? "Giáo viên" : "Học viên"}
                          </span>
                          {!u.isActive && (
                            <span className="rounded-full bg-[#F5D6CB] px-2 py-0.5 text-[10px] font-bold text-[#9E3E24]">
                              Đã khóa
                            </span>
                          )}
                          {isSelf && (
                            <span className="text-[10px] font-semibold text-[#9C522B]">
                              (Bạn)
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#6E6256] mt-0.5">
                          {u.email}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setResetTargetId(
                              resetTargetId === u.id ? null : u.id
                            );
                            setResetPasswordVal("");
                          }}
                          className="flex items-center gap-1 rounded-lg border border-[#D8CBB6] bg-[#FCF9F3] px-2.5 py-1.5 text-xs font-medium text-[#2C251E] hover:border-[#B5653B]"
                          title="Đặt lại mật khẩu"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          Đổi MK
                        </button>

                        {!isSelf && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleToggleActive(u)}
                              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                                u.isActive
                                  ? "border-[#D8CBB6] bg-[#FCF9F3] text-[#5D5146] hover:border-[#B5653B]"
                                  : "border-[#B8D4BC] bg-[#EDF6EE] text-[#2A5E36]"
                              }`}
                            >
                              {u.isActive ? (
                                <>
                                  <Lock className="h-3.5 w-3.5" />
                                  Khóa
                                </>
                              ) : (
                                <>
                                  <Unlock className="h-3.5 w-3.5" />
                                  Mở khóa
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              className="rounded-lg border border-[#E6DCCB] p-1.5 text-[#8C7E70] hover:border-[#C97C63] hover:text-[#9E3E24] transition"
                              title="Xóa tài khoản"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Inline Reset Password Box */}
                    {resetTargetId === u.id && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E6DCCB] pt-3">
                        <input
                          type="text"
                          value={resetPasswordVal}
                          onChange={(e) => setResetPasswordVal(e.target.value)}
                          placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)..."
                          className="flex-1 min-w-[200px] rounded-lg border border-[#D8CBB6] bg-[#FCF9F3] px-3 py-1.5 text-xs text-[#2C251E] focus:border-[#B5653B] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleResetPassword(u.id)}
                          className="rounded-lg bg-[#2C251E] px-3 py-1.5 text-xs font-semibold text-[#FCF9F3]"
                        >
                          Lưu mật khẩu
                        </button>
                        <button
                          type="button"
                          onClick={() => setResetTargetId(null)}
                          className="rounded-lg px-2 py-1.5 text-xs text-[#6E6256]"
                        >
                          Hủy
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
