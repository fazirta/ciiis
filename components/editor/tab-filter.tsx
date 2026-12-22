"use client";

import { Geseran } from "@/components/ui/isian";
import { cn } from "@/lib/kelas";
import { DAFTAR_FILTER } from "@/lib/mesin/filter";
import { siapkanFoto } from "@/lib/mesin/foto";
import { kanvas } from "@/lib/mesin/kanvas";
import { areaPotong } from "@/lib/mesin/strip";
import { filterAktif } from "@/lib/rancangan";
import { useSesi } from "@/lib/sesi";
import { KanvasKecil } from "./kanvas-kecil";

export function TabFilter() {
  const r = useSesi((s) => s.rancangan);
  const ubah = useSesi((s) => s.ubah);
  const kini = filterAktif(r);
  const contoh = r.foto[0];
  if (!contoh) return null;
  return (
    <div className="grid gap-2 md:gap-6">
      <div className="-mx-4 flex snap-x scroll-px-4 [scrollbar-width:none] gap-2.5 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:gap-x-3 md:gap-y-4 md:overflow-visible md:px-0">
        {DAFTAR_FILTER.map((f) => {
          const aktif = f.id === kini.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={aktif}
              onClick={() => ubah({ filter: f.id, kuat: 1 })}
              className="group grid shrink-0 snap-start justify-items-center gap-1.5 rounded-sm"
            >
              <span className={cn("block p-1 md:w-full", aktif ? "bg-tinta" : "group-hover:bg-perak")}>
                <KanvasFilter id={contoh.id} filter={f.id} />
              </span>
              <span className={cn("text-sm", aktif ? "font-extrabold" : "font-semibold text-arang")}>
                {f.nama}
              </span>
            </button>
          );
        })}
      </div>
      <div className="min-h-11">
        {kini.resep ? (
          <Geseran
            label="Intensitas"
            nilai={r.kuat}
            min={0.2}
            langkah={0.05}
            ubah={(kuat) => ubah({ kuat }, "kuat")}
            teks={`${Math.round(r.kuat * 100)} persen`}
          />
        ) : null}
      </div>
    </div>
  );
}

function KanvasFilter({ id, filter }: { id: string; filter: string }) {
  const buat = async () => {
    const foto = useSesi.getState().rancangan.foto.find((f) => f.id === id)!;
    const s = await siapkanFoto(
      foto,
      DAFTAR_FILTER.find((f) => f.id === filter)!,
      1,
      420,
    );
    const [el, ctx] = kanvas(168, 124);
    const a = areaPotong(s.w, s.h, 168, 124, s.geser);
    if (s.cermin) {
      ctx.translate(168, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(s.gambar, a.x, a.y, a.w, a.h, 0, 0, 168, 124);
    return el;
  };
  return <KanvasKecil kunci={`${id}|${filter}`} buat={buat} className="h-20 w-auto md:h-auto md:w-full" />;
}
