"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdeganSvg } from "@/components/gambar";
import { NASKAH, type IdNaskah } from "@/lib/naskah";

export function KartuNaskah({ id }: { id: IdNaskah }) {
  const n = NASKAH[id];
  const [main, setMain] = useState(false);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!main) return;
    const t = setInterval(() => setI((x) => (x + 1) % 4), 620);
    return () => clearInterval(t);
  }, [main]);
  const a = n.adegan[i];
  return (
    <Link
      href={`/foto/kamera?naskah=${n.id}`}
      onPointerEnter={() => setMain(true)}
      onPointerLeave={() => {
        setMain(false);
        setI(0);
      }}
      onFocus={() => setMain(true)}
      onBlur={() => setMain(false)}
      className="group block rounded-sm"
    >
      <span className="relative block overflow-hidden">
        <AdeganSvg w={176} h={136} geng={n.geng} pose={a.pose} bg={a.latar} prop={a.prop} />
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 flex h-1.5 opacity-0 group-hover:opacity-100"
        >
          {[0, 1, 2, 3].map((x) => (
            <span key={x} className={x <= i ? "flex-1 bg-kuning" : "flex-1 bg-white/50"} />
          ))}
        </span>
      </span>
      <span className="mt-2.5 block font-judul text-xl leading-tight font-extrabold tracking-tight group-hover:underline md:text-[26px]">
        {n.nama}
      </span>
      <span className="mt-0.5 block text-[15px] leading-snug text-arang">{n.untuk}</span>
    </Link>
  );
}
