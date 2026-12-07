"use client";

import React, { useEffect } from "react";
import { RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App client error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6F1E7] px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-6 text-center space-y-4 shadow-xs">
        <h2 className="text-lg font-bold text-[#2C251E]">
          Đã xảy ra sự cố hiển thị
        </h2>
        <p className="text-xs text-[#6E6256] leading-relaxed">
          Ứng dụng vừa gặp một lỗi nhỏ trên trình duyệt. Bạn bấm nút bên dưới để khôi phục ngay nhé.
        </p>
        {error?.message && (
          <div className="rounded-xl border border-[#E6DCCB] bg-[#F6EFE2] p-3 text-left font-mono text-[11px] text-[#8E4B28] break-words">
            {error.message}
          </div>
        )}
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#B5653B] px-4 py-2 text-xs font-semibold text-[#FCF9F3] hover:bg-[#9C522B] transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Thử lại
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl border border-[#D8CBB6] bg-[#F7F2E8] px-4 py-2 text-xs font-semibold text-[#2C251E] hover:bg-[#EFE7D8] transition"
          >
            Tải lại trang
          </button>
        </div>
      </div>
    </div>
  );
}
