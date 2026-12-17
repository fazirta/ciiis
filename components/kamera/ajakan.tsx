import type { ReactNode } from "react";
import { Gambar } from "@/components/gambar";
import { isiOrang } from "@/lib/seni/orang";

export const AJAKAN = {
  judul: "Kami butuh kameramu sebentar.",
  isi: "Pilih Izinkan kalau browsernya bertanya.",
};

const muka = (senang: boolean, melambai: boolean) =>
  isiOrang({
    gaya: "pendek",
    kacamata: true,
    baju: "#FFC414",
    muka: senang ? "senyum" : "lemes",
    tangan: melambai ? "peace" : undefined,
  });

type Props = { judul: string; senang?: boolean; melambai?: boolean; isi: ReactNode; children?: ReactNode };

export function Ajakan({ judul, senang = false, melambai = false, isi, children }: Props) {
  return (
    <div className="flex max-w-105 flex-col items-center px-6 text-center text-balance">
      <Gambar
        kotak="-60 -62 120 92"
        isi={muka(senang, melambai)}
        className="hidup mb-2 h-28 w-auto short:hidden"
      />
      <h1 className="text-[30px] md:text-4xl">{judul}</h1>
      <p className="mt-3 text-[17px] leading-snug opacity-85">{isi}</p>
      {children}
    </div>
  );
}

export function KameraTunggu() {
  return (
    <main className="fixed inset-0 z-20 grid place-items-center bg-tinta pt-14 text-white">
      <Ajakan judul={AJAKAN.judul} isi={AJAKAN.isi} senang melambai>
        <span className="mt-6 h-30.5" />
      </Ajakan>
    </main>
  );
}
