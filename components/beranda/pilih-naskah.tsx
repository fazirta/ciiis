"use client";

import { useState } from "react";
import { AdeganSvg } from "@/components/gambar";
import { Tautan } from "@/components/ui/tombol";
import { DAFTAR_NASKAH, type IdNaskah } from "@/lib/naskah";
import { pindahPanah } from "@/lib/panah";

export function PilihNaskah() {
  const [id, setId] = useState<IdNaskah>("bukber");
  const n = DAFTAR_NASKAH.find((x) => x.id === id)!;
  return (
    <>
      <div
        role="tablist"
        aria-label="Pilihan tema"
        onKeyDown={pindahPanah}
        className="-mx-5 flex snap-x scroll-px-5 [scrollbar-width:none] gap-x-5 overflow-x-auto px-5 pb-2 font-judul text-2xl font-extrabold tracking-tight md:mx-0 md:flex-wrap md:gap-x-7 md:gap-y-1 md:px-0 md:text-[32px]"
      >
        {DAFTAR_NASKAH.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            id={`tab-${x.id}`}
            aria-selected={x.id === id}
            aria-controls="panel-naskah"
            tabIndex={x.id === id ? 0 : -1}
            onClick={() => setId(x.id)}
            className="shrink-0 snap-start py-1 text-tinta/55 decoration-kuning decoration-[6px] underline-offset-8 transition-colors hover:text-tinta aria-selected:text-tinta aria-selected:underline"
          >
            {x.nama}
          </button>
        ))}
      </div>
      <div id="panel-naskah" role="tabpanel" aria-labelledby={`tab-${id}`} className="mt-6 md:mt-9">
        <ol className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-2.5">
          {n.adegan.map((a, i) => (
            <li key={id + i}>
              <div
                className="animate-[masuk_.4s_var(--ease-pantul)_backwards]"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <AdeganSvg w={176} h={140} geng={n.geng} pose={a.pose} bg={a.latar} prop={a.prop} />
              </div>
              <p className="mt-2.5 font-judul text-lg leading-tight font-extrabold tracking-tight md:text-[22px]">
                {a.arahan}
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Tautan href={`/foto/kamera?naskah=${id}`} ukuran="besar">
            Foto pakai tema ini
          </Tautan>
          <p className="text-arang">{n.untuk}</p>
        </div>
      </div>
    </>
  );
}
