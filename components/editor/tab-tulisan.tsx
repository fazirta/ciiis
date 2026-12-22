"use client";

import { Kolom, Sakelar } from "@/components/ui/isian";
import { FRAME } from "@/lib/frame";
import { isianFrame } from "@/lib/rancangan";
import { useSesi } from "@/lib/sesi";

export function TabTulisan() {
  const r = useSesi((s) => s.rancangan);
  const ubah = useSesi((s) => s.ubah);
  const id = r.frame;
  const nilai = id === "kustom" ? {} : isianFrame(r, id);
  const k = r.kustom;
  return (
    <div className="grid gap-4">
      {id === "kustom" ? (
        k?.jenis === "susun" ? (
          <>
            <Kolom
              label="Judul"
              value={k.judul}
              maxLength={24}
              onChange={(e) => ubah({ kustom: { ...k, judul: e.target.value } }, "judul")}
            />
            <Kolom
              label="Tulisan bawah"
              value={k.kaki}
              maxLength={40}
              onChange={(e) => ubah({ kustom: { ...k, kaki: e.target.value } }, "kaki")}
            />
          </>
        ) : null
      ) : (
        FRAME[id].isian.map((f) => (
          <Kolom
            key={id + f.id}
            label={f.label}
            value={(nilai as Record<string, string>)[f.id]}
            maxLength={f.maks}
            autoComplete="off"
            onChange={(e) =>
              ubah(
                { isian: { ...r.isian, [id]: { ...nilai, [f.id]: e.target.value } } },
                `isian-${id}-${f.id}`,
              )
            }
          />
        ))
      )}
      <div className="divide-y-2 divide-abu border-t-2 border-abu">
        <Sakelar label="Logo ciiis" aktif={r.tanda} ubah={(tanda) => ubah({ tanda })} />
        {r.foto.some((f) => f.adegan) ? (
          <Sakelar
            label="Properti"
            keterangan="Gambar tambahan dari tema, misalnya balon chat"
            aktif={r.adegan}
            ubah={(adegan) => ubah({ adegan })}
          />
        ) : null}
      </div>
    </div>
  );
}
