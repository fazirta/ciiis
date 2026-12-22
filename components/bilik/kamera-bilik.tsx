"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { KameraTunggu } from "@/components/kamera/ajakan";
import { LayarKamera } from "@/components/kamera/layar-kamera";
import { cariFrame } from "@/lib/frame";
import { cariNaskah, NASKAH } from "@/lib/naskah";
import { FRAME_NASKAH } from "@/lib/padanan";
import { gambarFrame, perluFoto, type Foto } from "@/lib/rancangan";
import { lebarAdegan } from "@/lib/seni/orang";
import { useSesi } from "@/lib/sesi";

export function KameraBilik() {
  const router = useRouter();
  const kueri = useSearchParams();
  const sesi = useSesi();
  const r = sesi.rancangan;
  const ulang = kueri.get("ulang");
  const jumlah = perluFoto(r);
  const hanya = ulang === null ? undefined : Math.min(jumlah - 1, Math.max(0, Number(ulang) || 0));
  const minta = kueri.get("naskah") ?? kueri.get("frame");
  const sudah = useRef<string | null>(null);

  useEffect(() => {
    const s = useSesi.getState();
    if (!minta) {
      void s.pulihkan();
      return;
    }
    if (sudah.current === minta) return;
    sudah.current = minta;
    const n = cariNaskah(kueri.get("naskah"));
    const f = cariFrame(kueri.get("frame"));
    if (f) s.mulaiBaru({ frame: f.id, naskah: f.naskah });
    else s.mulaiBaru({ frame: n ? FRAME_NASKAH[n.id] : "polos", naskah: n?.id ?? null });
    router.replace("/foto/kamera");
  }, [kueri, minta, router]);

  const naskah = r.naskah ? NASKAH[r.naskah] : null;
  const slot = gambarFrame(r).slot;
  const bidang = (i: number) => slot.find((s) => s.foto === i) ?? slot[0];

  const simpan = (i: number, f: Foto) => {
    const foto = useSesi.getState().rancangan.foto.slice();
    foto[Math.min(i, foto.length)] = f;
    useSesi.getState().isiFoto(foto);
  };

  if (!sesi.siap) return <KameraTunggu />;
  return (
    <LayarKamera
      judul={r.acara?.nama ?? naskah?.nama ?? "Gaya bebas"}
      tutup={hanya !== undefined ? "/foto/hasil" : r.acara ? `/h/${r.acara.id}` : "/foto"}
      foto={r.foto}
      jumlah={jumlah}
      hanya={hanya}
      bidang={bidang}
      arahan={(i) => naskah?.adegan[i].arahan ?? `Foto ${i + 1}, gaya bebas`}
      prop={(i) => {
        const b = bidang(i);
        const W = lebarAdegan(b.w, b.h);
        return naskah ? { kotak: `0 0 ${W} 120`, isi: naskah.adegan[i].prop(W) } : null;
      }}
      adegan={(i) => (r.naskah ? { naskah: r.naskah, i } : null)}
      sakelarAdegan={naskah ? { aktif: r.adegan, ubah: (adegan) => sesi.ubah({ adegan }) } : undefined}
      catatan={
        r.acara ? "Foto baru masuk album setelah kamu kirim." : "Foto kamu nggak di-upload ke mana-mana."
      }
      simpan={simpan}
      selesai={() => router.push(hanya === undefined ? "/foto/hasil?baru" : "/foto/hasil")}
    />
  );
}
