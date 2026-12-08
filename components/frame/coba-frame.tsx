"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { KanvasKecil } from "@/components/editor/kanvas-kecil";
import { AmbilGaleri } from "@/components/kamera/ambil-galeri";
import { Kolom } from "@/components/ui/isian";
import { Tombol } from "@/components/ui/tombol";
import { UKURAN_CONTOH } from "@/lib/contoh";
import { FRAME, isianAwal, tanggalPanjang, type IdFrame } from "@/lib/frame";
import { cn } from "@/lib/kelas";
import { isiContoh } from "@/lib/mesin/contoh";
import { rakitStrip } from "@/lib/mesin/strip";
import { useSesi } from "@/lib/sesi";

const diam = () => () => {};
const useHariIni = () =>
  useSyncExternalStore(
    diam,
    () => tanggalPanjang(),
    () => "",
  );

export function CobaFrame({ id }: { id: IdFrame }) {
  const f = FRAME[id];
  const router = useRouter();
  const [warna, setWarna] = useState(f.warna[0].id);
  const [isian, setIsian] = useState<Record<string, string>>({});
  const hari = useHariIni();
  const adaFoto = useSesi((s) => s.rancangan.foto.length > 0);
  useEffect(() => void useSesi.getState().pulihkan(), []);

  const { w, h } = UKURAN_CONTOH(id);
  const diubah = warna !== f.warna[0].id || Object.keys(isian).length > 0;
  const patch = { warna: { [id]: warna }, isian: { [id]: isian } };
  const kelas = cn(
    "relative drop-shadow-[0_18px_30px_rgb(0_0_0/.3)]",
    w > h ? "h-auto w-[min(86vw,560px)]" : "h-[min(58svh,560px)] w-auto md:h-[min(76svh,760px)]",
  );

  const buat = () => {
    const warnaPilih = f.warna.find((x) => x.id === warna) ?? f.warna[0];
    const teks = { ...isianAwal(f, "14 Februari 2027"), ...isian };
    return rakitStrip(isiContoh(f.buat(warnaPilih, teks, { tanda: true }), f), w > h ? 2.4 : 3);
  };

  return (
    <>
      <div className="relative grid place-items-center overflow-hidden bg-latar px-5 py-10 md:sticky md:top-0 md:row-span-2 md:h-svh md:py-0">
        <div className="-rotate-2">
          {diubah ? (
            <KanvasKecil kunci={`${warna}|${JSON.stringify(isian)}`} buat={buat} className={kelas} />
          ) : (
            <Image
              src={`/contoh/${id}.webp`}
              alt={`Contoh strip dengan frame ${f.nama}`}
              width={w}
              height={h}
              priority
              unoptimized
              className={kelas}
            />
          )}
        </div>
      </div>
      <div className="px-5 pt-9 md:max-w-150 md:px-0 md:pt-[14svh]">
        <h1 className="text-[14vw] md:text-[min(6.4vw,96px)]">{f.nama}</h1>
        <p className="mt-4 text-lg leading-snug text-arang md:text-xl">{f.cerita}</p>
        {f.warna.length > 1 ? (
          <div role="radiogroup" aria-label="Warna frame" className="mt-6 flex flex-wrap gap-3">
            {f.warna.map((x) => (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={x.id === warna}
                aria-label={x.nama}
                onClick={() => setWarna(x.id)}
                className="size-10 rounded-full border-2 border-white outline-2 outline-perak transition-[outline-color] aria-checked:outline-[3px] aria-checked:outline-tinta"
                style={{ background: x.sampul ?? x.kertas }}
              />
            ))}
          </div>
        ) : null}
        <div className="mt-7 flex flex-wrap gap-2.5">
          <Tombol
            ukuran="besar"
            onClick={() => {
              useSesi.getState().mulaiBaru({ frame: id, naskah: f.naskah, ...patch });
              router.push("/foto/kamera");
            }}
          >
            Foto pakai frame ini
          </Tombol>
          {adaFoto ? (
            <Tombol
              ragam="garis"
              ukuran="besar"
              onClick={() => {
                useSesi.getState().pilihFrame(id, patch);
                router.push("/foto/hasil");
              }}
            >
              Pasang ke foto terakhir
            </Tombol>
          ) : (
            <AmbilGaleri
              maks={f.jumlah}
              ragam="garis"
              ukuran="besar"
              hasil={(foto) => {
                useSesi.getState().mulaiBaru({ frame: id, naskah: f.naskah, foto, ...patch });
                router.push("/foto/hasil?baru");
              }}
            >
              Pilih dari galeri
            </AmbilGaleri>
          )}
        </div>
        <div className="mt-10 grid gap-4 border-t-2 border-tinta pt-7 sm:grid-cols-2">
          <h2 className="text-2xl sm:col-span-2">Ganti tulisannya di sini</h2>
          {f.isian.map((x) => (
            <Kolom
              key={x.id}
              label={x.label}
              maxLength={x.maks}
              autoComplete="off"
              value={isian[x.id] ?? x.awal.replace("{tanggal}", hari)}
              onChange={(e) => setIsian((t) => ({ ...t, [x.id]: e.target.value }))}
            />
          ))}
        </div>
      </div>
    </>
  );
}
