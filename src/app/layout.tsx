import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
});

export const metadata: Metadata = {
  title: "Guitar Điện Studio — Cần đàn ảo 24 phím & Giáo trình",
  description:
    "Ứng dụng học guitar điện trực quan: tương tác cần đàn 24 phím, 85 thế bấm hợp âm, giáo trình VexFlow & trình phát Tab Guitar Pro.",
  appleWebApp: {
    capable: true,
    title: "Guitar Studio",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#F6F1E7",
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
