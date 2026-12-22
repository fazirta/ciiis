"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { KanvasKecil } from "@/components/editor/kanvas-kecil";
import { kelasTombol } from "@/components/ui/tombol";
import type { FrameKustom } from "@/lib/kustom";
import { gambarContohKustom } from "@/lib/mesin/contoh-kustom";
import { useSesi } from "@/lib/sesi";
import { daftarKustom, hapusKustom } from "@/lib/simpanan";

export function FrameKu() {
  const router = useRouter();
  const [isi, setIsi] = useState<FrameKustom[]>([]);
  useEffect(() => void daftarKustom().then(setIsi), []);
  if (!isi.length) return null;
  return (
    <section className="mt-12 md:mt-16">
      <h2 className="text-3xl md:text-5xl">Frame buatan kamu</h2>
      <ul className="-mx-5 mt-5 flex [scrollbar-width:none] gap-5 overflow-x-auto px-5 md:mx-0 md:mt-7 md:px-0">
        {isi.map((k) => (
          <li key={k.id} className="shrink-0">
            <button
              type="button"
              aria-label={`Foto pakai ${k.nama}`}
              onClick={() => {
                useSesi.getState().mulaiBaru({ frame: "kustom", kustom: k, naskah: null });
                router.push("/foto/kamera");
              }}
              className="block transition-[rotate] duration-300 ease-pantul hover:-rotate-2"
            >
              <KanvasKecil
                kunci={k.id}
                buat={() => gambarContohKustom(k, 2)}
                className="h-70 w-auto md:h-90"
              />
            </button>
            <div className="mt-2 flex items-center gap-1">
              <p className="mr-auto max-w-36 truncate font-bold">{k.nama}</p>
              <Link
                href={`/frame/buat?id=${k.id}`}
                aria-label={`Edit ${k.nama}`}
                className={kelasTombol({ ragam: "polos", ukuran: "ikon" }, "size-10")}
              >
                <Pencil />
              </Link>
              <button
                type="button"
                aria-label={`Hapus ${k.nama}`}
                onClick={() => {
                  void hapusKustom(k.id);
                  setIsi((x) => x.filter((y) => y.id !== k.id));
                }}
                className={kelasTombol({ ragam: "polos", ukuran: "ikon" }, "size-10")}
              >
                <Trash2 />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
