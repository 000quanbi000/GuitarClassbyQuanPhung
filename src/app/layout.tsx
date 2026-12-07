import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
});

export const metadata: Metadata = {
  title: "Guitar Điện Studio — Cần đàn ảo 24 phím & Thư viện hợp âm",
  description:
    "Ứng dụng học guitar điện trực quan: tương tác cần đàn 24 phím, nghe tiếng nốt thực tế và tra cứu thế bấm hợp âm từ cơ bản đến nâng cao.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" translate="no" className={beVietnamPro.variable}>
      <body className="min-h-screen bg-[#F6F1E7] text-[#2C251E] antialiased">
        {children}
      </body>
    </html>
  );
}
