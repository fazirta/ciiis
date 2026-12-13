"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/gambar";
import { kelasTombol, Tautan } from "@/components/ui/tombol";
import { cn } from "@/lib/kelas";

const MENU = [
  { ke: "/frame", nama: "Frame" },
  { ke: "/sebelahan", nama: "Sebelahan" },
  { ke: "/hajatan", nama: "Hajatan" },
  { ke: "/riwayat", nama: "Fotoku" },
] as const;

export function Kepala({ nada = "putih" }: { nada?: "putih" | "belah" | "latar" | "marun" }) {
  const [buka, setBuka] = useState(false);
  const jalur = usePathname();
  const latar = nada !== "putih";
  return (
    <header
      className={cn(
        "z-30 w-full pt-[env(safe-area-inset-top)]",
        latar ? "absolute inset-x-0 top-0 text-white" : "bg-white text-tinta",
        nada === "marun" && "text-gading",
      )}
    >
      <div className="mx-auto flex h-18 max-w-360 items-center gap-2 px-5 md:h-22 md:px-10">
        <Link href="/" aria-label="Ciiis, ke beranda" className="-ml-1 rounded-sm p-1">
          <Logo muka={nada === "marun" ? "var(--color-marun)" : undefined} className="h-10 md:h-12" />
        </Link>
        <nav
          aria-label="Menu utama"
          className={cn(
            "ml-auto hidden items-center gap-1 md:flex",
            nada === "belah" && "text-pada-seberang",
            nada === "latar" && "text-pada-latar",
          )}
        >
          {MENU.map((m) => (
            <Link
              key={m.ke}
              href={m.ke}
              aria-current={jalur.startsWith(m.ke) ? "page" : undefined}
              className="rounded-full px-4 py-2 font-bold transition-colors hover:bg-current/10 aria-[current=page]:underline aria-[current=page]:decoration-[3px] aria-[current=page]:underline-offset-6"
            >
              {m.nama}
            </Link>
          ))}
        </nav>
        <Tautan
          href="/foto"
          ragam={latar ? "terang" : "utama"}
          ukuran="kecil"
          className="ml-auto md:ml-3 md:h-12 md:px-6 md:text-base"
        >
          Mulai foto
        </Tautan>
        <Dialog.Root open={buka} onOpenChange={setBuka}>
          <Dialog.Trigger
            aria-label="Buka menu"
            className={kelasTombol({ ragam: "polos", ukuran: "ikon" }, "-mr-3 md:hidden")}
          >
            <Menu />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Popup className="fixed inset-0 z-50 flex flex-col bg-latar px-5 pt-[env(safe-area-inset-top)] pb-[calc(24px+env(safe-area-inset-bottom))] text-white transition-[translate] duration-300 ease-keluar outline-none data-ending-style:-translate-y-full data-starting-style:-translate-y-full">
              <div className="flex h-18 items-center">
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <Logo muka="var(--latar)" className="h-10" />
                <Dialog.Close
                  aria-label="Tutup menu"
                  className={kelasTombol({ ragam: "polos", ukuran: "ikon" }, "-mr-3 ml-auto")}
                >
                  <X />
                </Dialog.Close>
              </div>
              <nav aria-label="Menu utama" className="my-auto grid">
                {[{ ke: "/foto", nama: "Mulai foto" }, ...MENU, { ke: "/bantuan", nama: "Bantuan" }].map(
                  (m) => (
                    <Link
                      key={m.ke}
                      href={m.ke}
                      onClick={() => setBuka(false)}
                      className="py-1.5 font-judul text-[13vw] leading-none font-extrabold tracking-tight"
                    >
                      {m.nama}
                    </Link>
                  ),
                )}
              </nav>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
