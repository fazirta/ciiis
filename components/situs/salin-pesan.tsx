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
        .then(() => kabari("Pesan disalin"))
        .catch(() => kabari("Gagal menyalin. Tekan lama teksnya buat salin manual."))
    }
  >
    <Copy />
    Salin pesan
  </Tombol>
);
