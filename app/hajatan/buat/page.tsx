import type { Metadata } from "next";
import { CreateEvent } from "@/components/event/create-event";

export const metadata: Metadata = {
  title: "Buat acara",
  description: "Isi nama acara, pilih frame, lalu cetak kartu QR buat ditaruh di meja tamu.",
  robots: { index: false },
};

export default function Page() {
  return (
    <main className="md:pl-10">
      <CreateEvent />
    </main>
  );
}
