"use client";

import { useEffect, useState } from "react";
import { Tautan } from "@/components/ui/tombol";
import { DAFTAR_SAMBUNG, SAMBUNG, type IdSambung } from "@/lib/naskah";
import { isiOrang, susunGeng } from "@/lib/seni/orang";

const W = 106;
const H = 120;
const URUTAN = [0, 1, 2, 3, 1] as const;
const JEDA = 1200;

function Orang({ id, ke, sisi }: { id: IdSambung; ke: number; sisi: 0 | 1 }) {
  const pose = SAMBUNG[id].adegan[ke].pose(sisi ? -1 : 1, W, H);
  const [o] = susunGeng({ w: W, h: H, geng: sisi ? "dimas" : "rani", pose: [pose] });
  return (
    <g
      style={{
        transform: `translate(${o.x - (sisi ? 0 : W)}px, ${o.y}px) rotate(${o.r}deg) scale(${o.s})`,
        transition: "transform .5s var(--ease-pantul)",
        ["--jeda" as string]: `${sisi * 1.7 + 0.8}s`,
      }}
      dangerouslySetInnerHTML={{ __html: isiOrang(o.tokoh) }}
    />
  );
}

const Aba = ({ teks, className }: { teks: string; className: string }) => (
  <span
    className={`absolute top-0 -translate-x-1/2 rounded-lg bg-kuning px-3.5 py-2 text-center font-judul text-base leading-tight font-extrabold text-balance text-tinta md:px-5 md:py-2.5 md:text-[22px] ${className}`}
  >
    {teks}
  </span>
);

export function PilihSambung() {
  const [id, setId] = useState<IdSambung>("kangen");
  const [langkah, setLangkah] = useState(0);
  const ke = URUTAN[langkah];
  const adegan = SAMBUNG[id].adegan[ke];
  const [kiri, kanan] = adegan.arahan;

  useEffect(() => {
    if (langkah === URUTAN.length - 1) return;
    const t = setTimeout(
      () => setLangkah((l) => Math.min(l + 1, URUTAN.length - 1)),
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : JEDA,
    );
    return () => clearTimeout(t);
  }, [id, langkah]);

  return (
    <div className="relative mt-5 flex flex-1 flex-col justify-end md:mt-0">
      <button
        type="button"
        onClick={() => setLangkah((l) => (l === URUTAN.length - 1 ? 2 : l + 1))}
        className="relative mx-auto block w-full max-w-140 pt-8 md:w-[min(100%,118svh)] md:max-w-275 md:pt-4"
      >
        {kiri === kanan ? (
          <Aba teks={kiri} className="left-1/2 whitespace-nowrap" />
        ) : (
          <>
            <Aba teks={kiri} className="left-1/4 w-max max-w-[44%]" />
            <Aba teks={kanan} className="left-3/4 w-max max-w-[44%]" />
          </>
        )}
        <span className="sr-only">Lihat pose berikutnya</span>
        <svg
          viewBox={`${-W} 0 ${W * 2} ${H}`}
          aria-hidden
          className="hidup block h-auto w-full overflow-visible"
        >
          <Orang id={id} ke={ke} sisi={0} />
          <Orang id={id} ke={ke} sisi={1} />
          <g
            key={`${id}${ke}`}
            className="animate-[masuk_.4s_var(--ease-pantul)]"
            dangerouslySetInnerHTML={{ __html: adegan.prop(W * 2) }}
          />
        </svg>
      </button>
      <div className="relative bg-white px-5 pt-4 pb-7 text-tinta md:absolute md:right-10 md:bottom-10 md:bg-transparent md:p-0 md:text-pada-seberang">
        <div className="flex justify-between gap-x-1 md:mb-5 md:grid md:justify-items-start">
          {DAFTAR_SAMBUNG.map((n) => (
            <button
              key={n.id}
              type="button"
              aria-pressed={n.id === id}
              onClick={() => {
                setId(n.id);
                setLangkah(0);
              }}
              className="-mx-2.5 rounded-full px-2.5 py-1.5 font-judul text-lg leading-tight font-extrabold tracking-tight transition-colors hover:underline aria-pressed:bg-kuning aria-pressed:text-tinta md:-mx-4 md:px-4 md:text-[28px]"
            >
              {n.nama}
            </button>
          ))}
        </div>
        <Tautan
          href={`/sebelahan/foto?naskah=${id}`}
          ukuran="besar"
          className="mt-3 w-full md:mt-0 md:w-auto"
        >
          Mulai foto berdua
        </Tautan>
      </div>
    </div>
  );
}
