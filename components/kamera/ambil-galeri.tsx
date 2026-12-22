"use client";

import { useRef, type ReactNode } from "react";
import { kabari } from "@/components/ui/kabar";
import { kelasTombol, type GayaTombol } from "@/components/ui/tombol";
import { fotoDariBerkas } from "@/lib/mesin/foto";
import type { Foto } from "@/lib/rancangan";

export function AmbilGaleri({
  maks,
  hasil,
  adegan,
  children,
  className,
  polos,
  ...gaya
}: GayaTombol & {
  maks: number;
  hasil: (f: Foto[]) => void;
  adegan?: (i: number) => Foto["adegan"];
  children: ReactNode;
  className?: string;
  polos?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const pilih = async (berkas: File[]) => {
    const foto: Foto[] = [];
    for (const b of berkas.slice(0, maks)) {
      try {
        foto.push(await fotoDariBerkas(b, adegan?.(foto.length) ?? null));
      } catch {
        kabari(`${b.name} nggak bisa dibuka. Coba foto lain (JPG atau PNG).`);
      }
    }
    if (foto.length) hasil(foto);
  };
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className={polos ? className : kelasTombol(gaya, className)}
      >
        {children}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple={maks > 1}
        hidden
        onChange={(e) => {
          void pilih(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
    </>
  );
}
