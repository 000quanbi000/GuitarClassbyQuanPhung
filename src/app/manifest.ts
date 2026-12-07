import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Guitar Điện Studio — Lớp học Guitar",
    short_name: "Guitar Studio",
    description:
      "Ứng dụng học guitar điện trực quan: cần đàn 24 phím, 85 thế bấm hợp âm, giáo trình VexFlow & Tab Guitar Pro.",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F1E7",
    theme_color: "#F6F1E7",
    orientation: "any",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
