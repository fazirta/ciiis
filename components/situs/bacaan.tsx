import type { ReactNode } from "react";
import { KONTAK } from "@/lib/alamat";
import { Kaki } from "./kaki";
import { Kepala } from "./kepala";

export type Bagian = { id: string; judul: string; isi: ReactNode };

export const Kontak = ({ awal, akhir = "." }: { awal: string; akhir?: string }) =>
  KONTAK ? (
    <p>
      {awal} <a href={`mailto:${KONTAK}`}>{KONTAK}</a>
      {akhir}
    </p>
  ) : null;

export function Bacaan({
  judul,
  pembuka,
  tanggal,
  bagian,
  children,
}: {
  judul: string;
  pembuka: ReactNode;
  tanggal: string;
  bagian: readonly Bagian[];
  children?: ReactNode;
}) {
  return (
    <>
      <Kepala />
      <main className="mx-auto max-w-360 px-5 pt-8 pb-20 md:px-10 md:pt-14 md:pb-34">
        <h1 className="max-w-[8em] text-[14vw] md:text-[min(7vw,104px)]">{judul}</h1>
        <div className="mt-6 max-w-170 text-lg leading-snug md:mt-8 md:text-[22px]">{pembuka}</div>
        <p className="mt-4 text-[15px] text-arang">Terakhir diubah {tanggal}</p>
        {children}
        <div className="mt-14 md:mt-20">
          {bagian.map((b) => (
            <section
              key={b.id}
              id={b.id}
              className="grid gap-x-12 gap-y-4 border-t-2 border-tinta py-8 last:border-b-2 md:grid-cols-[1fr_1.5fr] md:py-12"
            >
              <h2 className="text-[30px] md:text-[44px]">{b.judul}</h2>
              <div className="max-w-160 space-y-4 text-[17px] md:pt-1.5 [&_a]:font-bold [&_a]:underline [&_a]:underline-offset-4">
                {b.isi}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Kaki />
    </>
  );
}
