import type { Metadata } from "next";
import { BuatAcara } from "@/components/hajatan/buat-acara";

export const metadata: Metadata = {
  title: "Buat acara",
  description: "Isi nama acaranya, pilih frame, lalu cetak kartu QR buat ditaruh di meja tamu.",
  robots: { index: false },
};

export default function Page() {
  return (
    <main className="md:pl-10">
      <BuatAcara />
    </main>
  );
}
