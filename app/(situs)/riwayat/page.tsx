import type { Metadata } from "next";
import { DaftarFoto } from "@/components/bilik/riwayat";
import { Kaki } from "@/components/situs/kaki";
import { Kepala } from "@/components/situs/kepala";

export const metadata: Metadata = {
  title: "Fotoku",
  description: "Semua foto yang pernah kamu simpan di HP ini.",
  robots: { index: false },
};

export default function Page() {
  return (
    <>
      <Kepala />
      <main className="mx-auto max-w-360 px-5 pt-6 pb-20 md:px-10 md:pt-10 md:pb-30">
        <h1 className="text-[14vw] md:text-[min(7vw,104px)]">Fotoku</h1>
        <DaftarFoto />
      </main>
      <Kaki />
    </>
  );
}
