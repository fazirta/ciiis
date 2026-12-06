import type { Metadata, Viewport } from "next";
import { Kabar } from "@/components/ui/kabar";
import { kelasHuruf } from "@/lib/huruf";
import { SKRIP_LATAR } from "@/lib/skrip-latar";
import { ALAMAT } from "@/lib/alamat";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(ALAMAT),
  title: { default: "Ciiis, photobooth online yang ngasih tahu gayanya", template: "%s | Ciiis" },
  description:
    "Photobooth online gratis di browser HP. Pilih naskahnya, ikuti empat aba-aba, lalu simpan strip fotonya. Tanpa aplikasi, tanpa daftar.",
  openGraph: { siteName: "Ciiis", locale: "id_ID", type: "website" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#db1514",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" data-latar="ganjil" className={kelasHuruf} suppressHydrationWarning>
      <body className="antialiased">
        <script dangerouslySetInnerHTML={{ __html: SKRIP_LATAR }} />
        {children}
        <Kabar />
      </body>
    </html>
  );
}
