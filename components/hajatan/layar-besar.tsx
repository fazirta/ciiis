"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Gambar } from "@/components/gambar";
import { warnaAcara, type Acara, type StripAcara } from "@/lib/acara";
import { cn } from "@/lib/kelas";
import { jalurQr } from "@/lib/seni/kartu";

const JEDA = 6500;
const JEPIT = ["#DB1514", "#0090FF", "#FFC414", "#141414"];
const MIRING = [-1.6, 1.3, -0.8, 1.7, -1.2];

const kolomUntuk = (s?: StripAcara) => {
  const rasio = s ? s.w / s.h : 0.33;
  return rasio < 0.45 ? 4 : rasio < 1 ? 3 : 2;
};

function useGiliran(strip: readonly StripAcara[], kolom: number) {
  const [tampil, setTampil] = useState<string[]>([]);
  const terbaru = useRef(strip);
  const dikenal = useRef(new Set<string>());
  const kursor = useRef(0);
  const isi = strip.length > 0;

  useEffect(() => {
    terbaru.current = strip;
  }, [strip]);
  useEffect(() => {
    if (!isi) return;
    const putar = () =>
      setTampil((lama) => {
        const semua = terbaru.current;
        const ada = lama.filter((id) => semua.some((s) => s.id === id));
        if (!ada.length) {
          semua.forEach((s) => dikenal.current.add(s.id));
          kursor.current = kolom;
          return semua.slice(0, kolom).map((s) => s.id);
        }
        const baru = semua.findLast((s) => !dikenal.current.has(s.id));
        if (baru) {
          dikenal.current.add(baru.id);
          return [baru.id, ...ada].slice(0, kolom + 1);
        }
        if (semua.length <= kolom)
          return [...ada, ...semua.map((s) => s.id).filter((id) => !ada.includes(id))];
        for (let n = 0; n < semua.length; n++) {
          const s = semua[kursor.current++ % semua.length];
          if (!ada.includes(s.id)) return [s.id, ...ada].slice(0, kolom + 1);
        }
        return ada;
      });
    const awal = setTimeout(putar);
    const t = setInterval(putar, JEDA);
    return () => {
      clearTimeout(awal);
      clearInterval(t);
    };
  }, [isi, kolom]);

  return tampil.flatMap((id) => strip.find((s) => s.id === id) ?? []);
}

export function LayarBesar({
  acara,
  strip,
  tautan,
}: {
  acara: Acara;
  strip: readonly StripAcara[];
  tautan: string;
}) {
  const w = warnaAcara(acara);
  const kolom = kolomUntuk(strip[0]);
  const lebar = 66 / kolom;
  const tampil = useGiliran(strip, kolom);
  const qr = useMemo(() => jalurQr(tautan || "https://"), [tautan]);
  const depan = tampil[0];

  return (
    <div className="[container-type:size] size-full">
      <div className="relative size-full overflow-hidden" style={{ background: w.teks, color: w.kertas }}>
        <span aria-hidden className="absolute top-[5cqh] left-0 h-[.3cqw] w-[70cqw] bg-current" />
        {tampil.map((s, i) => (
          <div
            key={s.id}
            className="absolute top-[5cqh] left-[2.4cqw] transition-[translate] duration-1000 ease-keluar"
            style={{ translate: `${i * lebar}cqw 0`, width: `${lebar - 1.8}cqw` }}
          >
            <div
              className={cn(
                "origin-top",
                i === 0 && "animate-[jemur_1.1s_var(--ease-pantul)]",
                i >= kolom && "animate-[copot_1s_ease-in_forwards]",
              )}
              style={{ rotate: `${MIRING[s.waktu % 5]}deg` }}
            >
              <span
                aria-hidden
                className="absolute -top-[1.6cqh] left-1/2 z-1 h-[4.4cqh] w-[.9cqw] -translate-x-1/2 rounded-[.2cqw]"
                style={{ background: JEPIT[s.waktu % 4] }}
              />
              <img
                src={s.besar}
                alt=""
                className="mx-auto block max-h-[75cqh] w-auto max-w-full shadow-[0_.6cqw_1.6cqw_rgb(0_0_0/.25)]"
              />
            </div>
          </div>
        ))}
        {depan && (depan.ucapan || depan.nama) ? (
          <p
            key={depan.id}
            className="absolute bottom-[3.4cqh] left-[2.8cqw] line-clamp-2 w-[64cqw] animate-[masuk_.6s_var(--ease-keluar)] text-[2.1cqw] leading-tight font-semibold break-words"
          >
            {depan.ucapan ? `“${depan.ucapan}” ` : null}
            <span className="font-extrabold">{depan.nama}</span>
          </p>
        ) : null}
        {strip.length ? null : (
          <p className="absolute inset-y-0 left-[5cqw] flex w-[58cqw] items-center font-judul text-[8.4cqw] leading-[.95] font-extrabold tracking-tight">
            Belum ada foto. Yuk, jadi yang pertama!
          </p>
        )}
        <div className="absolute inset-y-0 right-0 flex w-[29cqw] flex-col justify-center pr-[3cqw] pl-[1cqw]">
          <p className="line-clamp-3 font-judul text-[4.2cqw] leading-none font-extrabold tracking-tight break-words">
            {acara.nama}
          </p>
          {acara.keterangan ? (
            <p className="mt-[1cqw] text-[1.5cqw] leading-snug font-semibold">{acara.keterangan}</p>
          ) : null}
          <div className="mt-[2.4cqw] aspect-square w-full bg-white p-[1.5cqw]">
            <Gambar
              kotak={`0 0 ${qr.ukuran} ${qr.ukuran}`}
              isi={`<path d="${qr.d}" fill="#141414"/>`}
              judul="QR buat foto di acara ini"
              shapeRendering="crispEdges"
              className="size-full"
            />
          </div>
          <p className="mt-[1.4cqw] text-[1.8cqw] leading-tight font-bold">
            Scan buat foto. Hasilnya muncul di layar ini.
          </p>
        </div>
      </div>
    </div>
  );
}
