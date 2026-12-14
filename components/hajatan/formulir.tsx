"use client";

import Image from "next/image";
import { useDeferredValue, useState, type ReactNode } from "react";
import { Kolom } from "@/components/ui/isian";
import { kabari } from "@/components/ui/kabar";
import { Tombol } from "@/components/ui/tombol";
import { FRAME_ACARA, isianDariAcara, warnaAcara, type IsianAcara } from "@/lib/acara";
import { UKURAN_CONTOH } from "@/lib/contoh";
import { FRAME, type IdFrame } from "@/lib/frame";
import { pesanGalat } from "@/lib/minta";
import { StripContoh } from "./strip-contoh";

const beda = (a: Record<string, string>, b: Record<string, string>) =>
  Object.fromEntries(Object.entries(a).filter(([k, v]) => b[k] !== v));

export function FormulirAcara({
  kepala,
  awal,
  tombol,
  kirim,
}: {
  kepala?: ReactNode;
  awal: IsianAcara;
  tombol: string;
  kirim: (d: IsianAcara) => Promise<void>;
}) {
  const [nama, setNama] = useState(awal.nama);
  const [keterangan, setKeterangan] = useState(awal.keterangan);
  const [frame, setFrame] = useState<IdFrame>(awal.frame);
  const [warna, setWarna] = useState(awal.warna);
  const [ubahan, setUbahan] = useState<Partial<Record<IdFrame, Record<string, string>>>>({
    [awal.frame]: beda(awal.isian, isianDariAcara(awal.frame, awal.nama, awal.keterangan)),
  });
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");

  const f = FRAME[frame];
  const isian = { ...isianDariAcara(frame, nama, keterangan), ...ubahan[frame] };
  const draf: IsianAcara = { nama: nama.trim(), keterangan: keterangan.trim(), frame, warna, isian };
  const tampil = useDeferredValue(draf);
  const w = warnaAcara(tampil);

  const lanjut = async () => {
    if (!draf.nama) {
      setGalat("Acaranya diberi nama dulu, ya.");
      document.getElementById("nama-acara")?.querySelector("input")?.focus();
      return;
    }
    setSibuk(true);
    try {
      await kirim({ ...draf, warna: warnaAcara(draf).id });
    } catch (e) {
      kabari(pesanGalat(e));
    } finally {
      setSibuk(false);
    }
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void lanjut();
      }}
      className="md:grid md:grid-cols-[1.1fr_1fr] md:gap-x-[5vw]"
    >
      <div className="px-5 pt-7 md:col-start-1 md:px-0 md:pt-10">
        {kepala}
        <div className="grid gap-4 lg:grid-cols-2">
          <div id="nama-acara">
            <Kolom
              label="Nama acara"
              placeholder="Rani & Dimas"
              value={nama}
              maxLength={40}
              autoComplete="off"
              galat={galat}
              onChange={(e) => {
                setNama(e.target.value);
                setGalat("");
              }}
            />
          </div>
          <Kolom
            label="Tempat atau tanggal"
            placeholder="Bandung, 12 Juni 2027"
            value={keterangan}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => setKeterangan(e.target.value)}
          />
        </div>
        <fieldset className="mt-9 min-w-0">
          <legend className="font-judul text-2xl font-extrabold tracking-tight">Framenya</legend>
          <div className="-mx-5 mt-3 flex snap-x scroll-px-5 [scrollbar-width:none] gap-4 overflow-x-auto px-5 pt-1 pb-2 md:mx-0 md:flex-wrap md:gap-x-5 md:gap-y-5 md:overflow-visible md:px-0">
            {FRAME_ACARA.map((id) => {
              const u = UKURAN_CONTOH(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === frame}
                  onClick={() => {
                    setFrame(id);
                    setWarna(FRAME[id].warna[0].id);
                  }}
                  className="group grid shrink-0 snap-start content-start justify-items-center gap-1.5 rounded-sm text-sm font-semibold text-arang aria-pressed:font-extrabold aria-pressed:text-tinta"
                >
                  <Image
                    src={`/contoh/${id}.webp`}
                    alt=""
                    width={u.w}
                    height={u.h}
                    unoptimized
                    className="h-30 w-auto max-w-none outline-3 outline-offset-3 outline-transparent transition-[outline-color] group-hover:outline-perak group-aria-pressed:outline-tinta md:h-34"
                  />
                  {FRAME[id].nama}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div
        className="mt-9 grid place-items-center overflow-hidden px-5 py-9 transition-colors duration-300 md:sticky md:top-0 md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:h-svh md:min-h-120 md:py-0"
        style={{ background: w.teks }}
      >
        <StripContoh
          acara={tampil}
          className="h-[58svh] max-w-full -rotate-2 drop-shadow-[0_18px_30px_rgb(0_0_0/.3)] md:h-[80svh]"
        />
      </div>

      <div className="px-5 pt-9 pb-14 md:col-start-1 md:px-0">
        {f.warna.length > 1 ? (
          <div role="radiogroup" aria-label="Warna frame" className="mb-7 flex flex-wrap gap-3">
            {f.warna.map((x) => (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={x.id === warnaAcara(draf).id}
                aria-label={x.nama}
                onClick={() => setWarna(x.id)}
                className="size-10 rounded-full border-2 border-white outline-2 outline-perak transition-[outline-color] aria-checked:outline-[3px] aria-checked:outline-tinta"
                style={{ background: x.sampul ?? x.kertas }}
              />
            ))}
          </div>
        ) : null}
        <h2 className="text-2xl">Tulisan di frame</h2>
        <div className="mt-3 grid gap-4 lg:grid-cols-2">
          {f.isian.map((x) => (
            <Kolom
              key={frame + x.id}
              label={x.label}
              maxLength={x.maks}
              autoComplete="off"
              placeholder={x.awal === "{tanggal}" ? "Tanggal fotonya" : undefined}
              value={isian[x.id] ?? (x.awal === "{tanggal}" ? "" : x.awal)}
              onChange={(e) => setUbahan((u) => ({ ...u, [frame]: { ...u[frame], [x.id]: e.target.value } }))}
            />
          ))}
        </div>
        <Tombol type="submit" ragam="kuning" ukuran="besar" sibuk={sibuk} className="mt-8 w-full md:w-auto">
          {tombol}
        </Tombol>
      </div>
    </form>
  );
}
