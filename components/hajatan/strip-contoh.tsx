"use client";

import { KanvasKecil } from "@/components/editor/kanvas-kecil";
import { warnaAcara, type IsianAcara } from "@/lib/acara";
import { UKURAN_CONTOH } from "@/lib/contoh";
import { FRAME, isianAwal, tanggalPanjang } from "@/lib/frame";
import { isiContoh } from "@/lib/mesin/contoh";
import { rakitStrip } from "@/lib/mesin/strip";
import { cn } from "@/lib/kelas";

type Bentuk = Pick<IsianAcara, "frame" | "warna" | "isian">;

export function StripContoh({ acara, className }: { acara: Bentuk; className?: string }) {
  const f = FRAME[acara.frame];
  const { w, h } = UKURAN_CONTOH(acara.frame);
  return (
    <div className={cn("relative", className)} style={{ aspectRatio: `${w}/${h}` }}>
      <KanvasKecil
        kunci={JSON.stringify([acara.frame, acara.warna, acara.isian])}
        buat={() => {
          const teks = { ...isianAwal(f, tanggalPanjang()), ...acara.isian };
          return rakitStrip(isiContoh(f.buat(warnaAcara(acara), teks, { tanda: true }), f), 2.6);
        }}
        className="size-full bg-transparent"
      />
    </div>
  );
}
