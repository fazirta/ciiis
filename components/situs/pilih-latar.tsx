"use client";

import { Pilihan } from "@/components/ui/isian";
import { gantiLatar, pakaiLatar } from "@/lib/latar";

const PILIHAN = [
  { id: "ganjil", nama: "Ganjil" },
  { id: "genap", nama: "Genap" },
] as const;

export const PilihLatar = ({ className }: { className?: string }) => (
  <Pilihan
    label="Tahun lahirmu ganjil atau genap?"
    pilihan={PILIHAN}
    nilai={pakaiLatar()}
    ubah={gantiLatar}
    terang
    className={className}
  />
);
