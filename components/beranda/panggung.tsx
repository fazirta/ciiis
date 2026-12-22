"use client";

import { useEffect, useRef, useState } from "react";
import { Gambar } from "@/components/gambar";
import { Tautan } from "@/components/ui/tombol";
import { cn } from "@/lib/kelas";
import { NASKAH, type IdNaskah } from "@/lib/naskah";
import { fotoContoh, isiOrang, susunGeng } from "@/lib/seni/orang";
import { logoKecil } from "@/lib/seni/merek";

const CERITA = ["pasfoto", "bukber", "wisuda", "nongkrong"] as const satisfies readonly IdNaskah[];
const W = 176;

function Tokoh({ id, ke }: { id: IdNaskah; ke: number }) {
  const n = NASKAH[id];
  const a = n.adegan[ke];
  return susunGeng({ w: W, h: 120, geng: n.geng, pose: a.pose }).map((o) => (
    <g
      key={o.ke}
      style={{
        transform: `translate(${o.x}px, ${o.y}px) rotate(${o.r}deg) scale(${o.s})`,
        transition: "transform .5s var(--ease-pantul)",
        ["--jeda" as string]: `${o.ke * 1.3 + 0.8}s`,
      }}
      dangerouslySetInnerHTML={{ __html: isiOrang(o.tokoh) }}
    />
  ));
}

const Jepretan = ({ id, ke }: { id: IdNaskah; ke: number }) => {
  const n = NASKAH[id];
  const a = n.adegan[ke];
  return (
    <Gambar
      kotak={`0 0 ${W} 120`}
      preserveAspectRatio="xMidYMid slice"
      isi={fotoContoh({ w: W, h: 120, geng: n.geng, pose: a.pose, bg: a.latar }) + a.prop(W)}
      className="block size-full animate-[masuk_.35s_var(--ease-pantul)]"
    />
  );
};

export function Panggung() {
  const [id, setId] = useState<IdNaskah>("pasfoto");
  const [jumlah, setJumlah] = useState(0);
  const [kilat, setKilat] = useState(0);
  const [kunci, setKunci] = useState(false);
  const tunda = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(tunda.current), []);

  const usai = jumlah === 4;
  const ke = Math.min(3, jumlah);
  const adegan = NASKAH[id].adegan[ke];

  const jepret = () => {
    if (kunci) return;
    if (usai) {
      setJumlah(0);
      return;
    }
    setKunci(true);
    setKilat((k) => k + 1);
    tunda.current = setTimeout(() => {
      setJumlah((j) => j + 1);
      setKunci(false);
    }, 240);
  };
  const ganti = (baru: IdNaskah) => {
    clearTimeout(tunda.current);
    setKunci(false);
    setId(baru);
    setJumlah(0);
  };

  return (
    <div className="relative mt-7 flex flex-1 flex-col justify-end pt-1 md:absolute md:inset-0 md:mt-0">
      <span aria-hidden className="absolute inset-y-0 right-0 w-1/2 bg-seberang md:w-[43%]" />
      <ol aria-hidden className="relative mx-5 mb-8 grid grid-cols-4 gap-1.5 bg-white p-1.5 md:hidden">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="aspect-[176/120] overflow-hidden bg-abu">
            {i < jumlah ? <Jepretan id={id} ke={i} /> : null}
          </li>
        ))}
      </ol>

      <div className="relative mx-auto w-full max-w-140 md:absolute md:bottom-0 md:left-[57%] md:w-[52vw] md:max-w-[min(860px,96svh)] md:-translate-x-1/2">
        <p
          aria-live="polite"
          className="absolute -top-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-kuning px-5 py-2 text-center font-judul text-lg leading-tight font-extrabold whitespace-nowrap text-tinta md:-top-5 md:px-7 md:py-3 md:text-2xl"
        >
          {usai ? "Selesai! Gampang, kan?" : adegan.arahan}
        </p>
        <svg viewBox={`0 0 ${W} 120`} aria-hidden className="hidup block h-auto w-full overflow-visible">
          <Tokoh id={id} ke={ke} />
          {usai ? null : (
            <g
              key={`${id}${ke}`}
              className="animate-[masuk_.4s_var(--ease-pantul)]"
              dangerouslySetInnerHTML={{ __html: adegan.prop(W) }}
            />
          )}
        </svg>
        <div className="absolute inset-x-0 bottom-5 flex justify-center md:bottom-7">
          {jumlah === 0 ? (
            <span
              aria-hidden
              className="absolute bottom-3 left-[calc(50%+54px)] rounded-full bg-white px-3.5 py-1.5 text-sm font-bold whitespace-nowrap text-tinta md:bottom-9 md:left-[calc(50%+70px)] md:px-4 md:py-2 md:text-base"
            >
              Coba pencet
            </span>
          ) : null}
          <button
            type="button"
            onClick={jepret}
            aria-label={usai ? "Ulangi contoh" : `Jepret contoh ke-${ke + 1} dari 4`}
            className="grid size-22 place-items-center rounded-full border-[5px] border-white bg-tinta text-white transition-[scale] duration-150 ease-keluar hover:scale-104 active:scale-92 md:size-28 md:border-[6px]"
          >
            <Gambar
              kotak="-24 -56 48 48"
              className="size-14 md:size-18"
              isi={
                usai
                  ? `<g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M-11 -38A13 13 0 1 1 -12 -28M-12 -46V-37H-3"/></g>`
                  : `<g fill="currentColor"><circle cx="-8.5" cy="-37" r="3.2"/><circle cx="8.5" cy="-37" r="3.2"/></g><path d="M-8.5 -27q8.5 9 17 0" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>`
              }
            />
          </button>
        </div>
      </div>

      <div
        aria-hidden
        className="absolute right-[4.5vw] bottom-0 hidden h-[78svh] w-[calc(78svh/3.05)] max-w-[13vw] md:block"
      >
        <div
          className="absolute inset-x-0 bottom-0 aspect-[200/610] bg-white transition-transform duration-600 ease-keluar"
          style={{
            transform: `translateY(${[70, 50, 29, 9, -5][jumlah]}%) rotate(${usai ? 2.5 : 0}deg)`,
          }}
        >
          <div className="grid gap-[3%] p-[6%] pb-0">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-[176/125] overflow-hidden bg-abu">
                {i < jumlah ? <Jepretan id={id} ke={i} /> : null}
              </div>
            ))}
          </div>
          <Gambar
            kotak="0 0 200 60"
            isi={logoKecil(100, 8, 40, "#141414")}
            className="absolute inset-x-0 bottom-[2%]"
          />
        </div>
      </div>

      <div className="absolute bottom-6 left-10 z-10 hidden items-center gap-2 md:flex">
        {usai ? (
          <Tautan href="/foto" ragam="terang" ukuran="sedang">
            Sekarang giliran kamu
          </Tautan>
        ) : (
          CERITA.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === id}
              onClick={() => ganti(c)}
              className="h-11 rounded-full border-2 border-pada-latar/80 px-4 text-[15px] font-bold text-pada-latar transition-colors hover:bg-pada-latar/15 aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-tinta"
            >
              {NASKAH[c].nama}
            </button>
          ))
        )}
      </div>

      {kilat ? (
        <span
          key={kilat}
          aria-hidden
          className={cn(
            "pointer-events-none fixed inset-0 z-50 animate-[kilat_.45s_ease-out_forwards] bg-white",
          )}
        />
      ) : null}
    </div>
  );
}
