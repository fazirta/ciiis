"use client";

import { Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DAFTAR_FRAME, FRAME } from "@/lib/frame";
import { cn } from "@/lib/kelas";
import type { FrameKustom } from "@/lib/kustom";
import { gambarKecil } from "@/lib/mesin/keluaran";
import { bersambung, gambarFrame, warnaFrame, type Rancangan } from "@/lib/rancangan";
import { useSesi } from "@/lib/sesi";
import { daftarKustom } from "@/lib/simpanan";
import { KanvasKecil } from "./kanvas-kecil";

const TINGGI = "h-25 md:h-36";

function Pilih({ aktif, nama, klik, r }: { aktif: boolean; nama: string; klik: () => void; r: Rancangan }) {
  const kunci = [
    r.frame,
    r.kustom?.id,
    r.frame === "kustom" ? "" : r.warna[r.frame],
    r.foto.map((f) => f.id).join(),
    r.filter,
  ].join("|");
  const g = gambarFrame(r);
  const melebar = g.w > g.h;
  return (
    <button
      type="button"
      aria-pressed={aktif}
      onClick={klik}
      className="group grid shrink-0 snap-start content-start justify-items-center gap-1 rounded-sm"
    >
      <span
        className={cn(
          "block p-1 transition-colors",
          aktif ? "bg-tinta" : "bg-transparent group-hover:bg-perak",
        )}
      >
        <KanvasKecil
          kunci={kunci}
          buat={() => gambarKecil({ ...r, stiker: [] }, 260, melebar ? 320 : 150)}
          className={cn("w-auto", melebar ? "h-17 md:h-22" : TINGGI)}
        />
      </span>
      <span className={cn("text-sm", aktif ? "font-extrabold" : "font-semibold text-arang")}>{nama}</span>
    </button>
  );
}

export function TabFrame() {
  const r = useSesi((s) => s.rancangan);
  const { pilihFrame, pilihKustom, ubah } = useSesi.getState();
  const [kustom, setKustom] = useState<FrameKustom[]>([]);
  useEffect(() => void daftarKustom().then(setKustom), []);
  const f = r.frame === "kustom" ? null : FRAME[r.frame];
  const sambung = bersambung(r);
  return (
    <div className="grid gap-2 md:gap-6">
      <div className="-mx-4 flex snap-x scroll-px-4 [scrollbar-width:none] gap-2.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:gap-x-3.5 md:gap-y-4 md:overflow-visible md:px-0">
        {(sambung ? [] : kustom).map((k) => (
          <Pilih
            key={k.id}
            nama={k.nama}
            aktif={r.frame === "kustom" && r.kustom?.id === k.id}
            klik={() => pilihKustom(k)}
            r={{ ...r, frame: "kustom", kustom: k }}
          />
        ))}
        {(sambung ? [FRAME.sebelahan] : DAFTAR_FRAME).map((x) => (
          <Pilih
            key={x.id}
            nama={x.nama}
            aktif={r.frame === x.id}
            klik={() => pilihFrame(x.id)}
            r={{ ...r, frame: x.id }}
          />
        ))}
        {sambung ? null : (
          <Link
            href="/frame/buat?balik=hasil"
            className="grid shrink-0 snap-start content-start justify-items-center gap-1 rounded-sm text-sm font-semibold"
          >
            <span
              className={cn("grid w-18 place-items-center border-2 border-dashed border-arang p-1", TINGGI)}
            >
              <Plus className="size-7" />
            </span>
            Bikin sendiri
          </Link>
        )}
      </div>
      <div className="-mx-4 -my-1 flex min-h-12 [scrollbar-width:none] items-center gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {f ? (
          f.warna.length > 1 &&
          f.warna.map((w) => (
            <button
              key={w.id}
              type="button"
              aria-label={`Warna ${w.nama}`}
              aria-pressed={warnaFrame(r, f.id).id === w.id}
              onClick={() => ubah({ warna: { ...r.warna, [f.id]: w.id } })}
              className="size-9 shrink-0 rounded-full border-2 border-white outline-2 outline-perak transition-[outline-color] aria-pressed:outline-[3px] aria-pressed:outline-tinta"
              style={{ background: w.sampul ?? w.kertas }}
            />
          ))
        ) : r.kustom ? (
          <Link
            href={`/frame/buat?id=${r.kustom.id}&balik=hasil`}
            className="inline-flex items-center gap-2 rounded-full bg-abu px-4 py-2 font-bold"
          >
            <Pencil className="size-4" />
            Edit frame ini
          </Link>
        ) : null}
      </div>
    </div>
  );
}
