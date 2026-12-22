"use client";

import { FlipHorizontal2, Trash2, Type } from "lucide-react";
import { useState, type RefObject } from "react";
import { Gambar } from "@/components/gambar";
import { Tombol } from "@/components/ui/tombol";
import { cn } from "@/lib/kelas";
import { gambarFrame } from "@/lib/rancangan";
import {
  DAFTAR_STIKER,
  HURUF_STIKER,
  KELOMPOK,
  WARNA_TEKS,
  type KelompokStiker,
  type Stiker,
} from "@/lib/seni/stiker";
import { useSesi } from "@/lib/sesi";

const ALAS = [
  { id: "tepi", nama: "Tepi" },
  { id: "pita", nama: "Pita" },
  { id: "polos", nama: "Polos" },
] as const;

export function TabStiker({
  pilih,
  setPilih,
  tengah,
}: {
  pilih: string | null;
  setPilih: (id: string | null) => void;
  tengah: RefObject<number>;
}) {
  const r = useSesi((s) => s.rancangan);
  const ubah = useSesi((s) => s.ubah);
  const [kelompok, setKelompok] = useState<KelompokStiker>("pakai");
  const terpilih = r.stiker.find((s) => s.id === pilih);

  const tambah = (s: Pick<Stiker, "jenis"> & Partial<Stiker>) => {
    const g = gambarFrame(r);
    const n = r.stiker.length;
    const baru: Stiker = {
      id: crypto.randomUUID(),
      x: g.w * (0.5 + ((n % 3) - 1) * 0.16),
      y: g.h * tengah.current + (((n * 2) % 5) - 2) * 16,
      s: g.w > 200 ? 1.25 : 0.8,
      r: [-6, 5, -3, 8][n % 4],
      ...s,
    };
    ubah({ stiker: [...r.stiker, baru] });
    setPilih(baru.id);
  };
  const patch = (p: Partial<Stiker>, kunci?: string) =>
    ubah({ stiker: r.stiker.map((s) => (s.id === pilih ? { ...s, ...p } : s)) }, kunci);

  return (
    <div className="grid gap-3 md:gap-5">
      {terpilih?.teks !== undefined ? (
        <div className="grid gap-3">
          <textarea
            aria-label="Isi teks"
            value={terpilih.teks}
            rows={1}
            maxLength={80}
            onFocus={(e) => e.target.select()}
            onChange={(e) => patch({ teks: e.target.value }, `teks-${terpilih.id}`)}
            className="field-sizing-content min-h-12 w-full resize-none rounded-md border-2 border-perak px-4 py-2.5 text-base font-semibold focus:border-tinta focus-visible:shadow-none focus-visible:outline-none"
          />
          <div className="-mx-4 flex [scrollbar-width:none] gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            {HURUF_STIKER.map((h) => (
              <button
                key={h.id}
                type="button"
                aria-pressed={(terpilih.huruf ?? "Gabarito") === h.id}
                onClick={() => patch({ huruf: h.id })}
                className="h-10 shrink-0 rounded-full bg-abu px-3.5 text-[15px] aria-pressed:bg-tinta aria-pressed:text-white"
                style={{
                  fontFamily: `var(--font-${h.id.toLowerCase()})`,
                  fontWeight: h.tebal,
                }}
              >
                {h.nama}
              </button>
            ))}
            {ALAS.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={(terpilih.alas ?? "tepi") === a.id}
                onClick={() => patch({ alas: a.id })}
                className="h-10 shrink-0 rounded-full border-2 border-perak px-3.5 text-[15px] font-bold aria-pressed:border-tinta"
              >
                {a.nama}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2.5">
            {WARNA_TEKS.map((w) => (
              <button
                key={w}
                type="button"
                aria-label={`Warna ${w}`}
                aria-pressed={(terpilih.warna ?? "#FFFFFF") === w}
                onClick={() => patch({ warna: w })}
                className="size-7 rounded-full border-2 border-white outline-2 outline-perak aria-pressed:outline-[3px] aria-pressed:outline-tinta"
                style={{ background: w }}
              />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="-mx-4 flex [scrollbar-width:none] items-center gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            <Tombol
              ukuran="kecil"
              onClick={() =>
                tambah({ jenis: "teks", teks: "tulis apa aja", huruf: "Gabarito", warna: "#FFFFFF" })
              }
            >
              <Type />
              Teks
            </Tombol>
            {KELOMPOK.map((k) => (
              <button
                key={k.id}
                type="button"
                aria-pressed={k.id === kelompok}
                onClick={() => setKelompok(k.id)}
                className="h-10 shrink-0 rounded-full px-3.5 text-[15px] font-bold text-arang aria-pressed:bg-abu aria-pressed:text-tinta"
              >
                {k.nama}
              </button>
            ))}
          </div>
          <div className="-mx-4 flex [scrollbar-width:none] gap-1 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:gap-2 md:overflow-visible md:px-0">
            {DAFTAR_STIKER.filter((s) => s.kelompok === kelompok).map((s) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Tambah stiker ${s.nama}`}
                onClick={() => tambah({ jenis: s.id })}
                className="grid h-20 w-22 shrink-0 place-items-center rounded-md transition-[background-color,scale] hover:bg-abu active:scale-92 md:h-24 md:w-full"
              >
                <GambarStiker isi={s.gambar} />
              </button>
            ))}
          </div>
        </>
      )}
      <div className="flex min-h-10 items-center gap-2">
        {terpilih ? (
          <>
            {terpilih.teks !== undefined ? (
              <Tombol ukuran="kecil" onClick={() => setPilih(null)}>
                Selesai
              </Tombol>
            ) : null}
            <Tombol ragam="redup" ukuran="kecil" onClick={() => patch({ balik: !terpilih.balik })}>
              <FlipHorizontal2 />
              Mirror
            </Tombol>
            <Tombol
              ragam="redup"
              ukuran="kecil"
              onClick={() => {
                ubah({ stiker: r.stiker.filter((s) => s.id !== pilih) });
                setPilih(null);
              }}
            >
              <Trash2 />
              Hapus
            </Tombol>
          </>
        ) : (
          <p className={cn("text-sm text-arang")}>
            {r.stiker.length
              ? "Klik stikernya buat geser, putar, atau perbesar."
              : "Klik stiker buat ditempel di foto."}
          </p>
        )}
      </div>
    </div>
  );
}

function GambarStiker({ isi }: { isi: string }) {
  return (
    <Gambar
      kotak="-52 -52 104 104"
      isi={isi}
      className="size-18 max-w-full md:size-22"
      ref={(el) => {
        if (!el) return;
        const b = el.getBBox();
        const s = Math.max(b.width, b.height) + 6;
        el.setAttribute("viewBox", `${b.x + b.width / 2 - s / 2} ${b.y + b.height / 2 - s / 2} ${s} ${s}`);
      }}
    />
  );
}
