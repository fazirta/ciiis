import type { Metadata, Viewport } from "next";
import { kelasHuruf } from "@/lib/huruf";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Ciiis, photobooth online yang ngasih tahu gayanya", template: "%s | Ciiis" },
  description:
    "Photobooth online gratis di browser HP. Pilih naskahnya, ikuti empat aba-abanya, lalu simpan strip fotonya. Tanpa aplikasi, tanpa daftar.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#db1514",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" data-latar="ganjil" className={kelasHuruf} suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
