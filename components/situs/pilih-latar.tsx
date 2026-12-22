"use client";

import { Pilihan } from "@/components/ui/isian";
import { gantiLatar, useLatar } from "@/lib/latar";

const PILIHAN = [
  { id: "ganjil", nama: "Ganjil" },
  { id: "genap", nama: "Genap" },
] as const;

export const PilihLatar = ({ className }: { className?: string }) => (
  <Pilihan
    label="Tahun lahir kamu ganjil atau genap?"
    pilihan={PILIHAN}
    nilai={useLatar()}
    ubah={gantiLatar}
    terang
    className={className}
  />
);
