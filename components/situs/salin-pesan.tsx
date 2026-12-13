"use client";

import { Copy } from "lucide-react";
import { kabari } from "@/components/ui/kabar";
import { Tombol } from "@/components/ui/tombol";

export const SalinPesan = ({ teks }: { teks: string }) => (
  <Tombol
    ragam="kuning"
    onClick={() =>
      void navigator.clipboard
        .writeText(teks)
        .then(() => kabari("Pesannya tersalin."))
        .catch(() => kabari("Tidak bisa menyalin otomatis. Tekan lama teksnya, ya."))
    }
  >
    <Copy />
    Salin pesannya
  </Tombol>
);
