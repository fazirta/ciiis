"use client";

import { Copy } from "lucide-react";
import { notify } from "@/components/ui/toaster";
import { Button } from "@/components/ui/button";

export const CopyMessage = ({ text, name = "pesan" }: { text: string; name?: "pesan" | "teks" }) => (
  <Button
    variant="yellow"
    onClick={() =>
      void navigator.clipboard
        .writeText(text)
        .then(() => notify(name === "teks" ? "Teks disalin" : "Pesan disalin"))
        .catch(() => notify("Gagal menyalin. Tekan lama teksnya buat salin manual."))
    }
  >
    <Copy />
    Salin {name}
  </Button>
);
