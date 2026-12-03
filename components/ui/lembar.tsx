"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/kelas";
import { kelasTombol } from "./tombol";

type Props = {
  buka: boolean;
  tutup: () => void;
  judul: string;
  keterangan?: ReactNode;
  children: ReactNode;
  lebar?: "sempit" | "lapang";
  className?: string;
};

export function Lembar({ buka, tutup, judul, keterangan, children, lebar = "sempit", className }: Props) {
  return (
    <Dialog.Root open={buka} onOpenChange={(b) => !b && tutup()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-tinta/55 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 flex max-h-[92svh] flex-col rounded-t-xl bg-white pb-[env(safe-area-inset-bottom)] text-tinta outline-none",
            "transition-[translate,opacity] duration-300 ease-keluar data-ending-style:translate-y-full data-starting-style:translate-y-full",
            "md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[86svh] md:w-[calc(100%-48px)] md:-translate-1/2 md:rounded-xl",
            "md:data-ending-style:-translate-y-[46%] md:data-ending-style:opacity-0 md:data-starting-style:-translate-y-[46%] md:data-starting-style:opacity-0",
            lebar === "sempit" ? "md:max-w-120" : "md:max-w-220",
          )}
        >
          <div className="flex items-start gap-4 px-5 pt-5 pb-3 md:px-7 md:pt-6">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="font-judul text-2xl font-extrabold tracking-tight md:text-[28px]">
                {judul}
              </Dialog.Title>
              {keterangan ? (
                <Dialog.Description className="mt-1.5 text-[15px] text-arang">
                  {keterangan}
                </Dialog.Description>
              ) : null}
            </div>
            <Dialog.Close
              aria-label="Tutup"
              className={kelasTombol({ ragam: "redup", ukuran: "ikon" }, "-mt-1 -mr-1 size-11")}
            >
              <X />
            </Dialog.Close>
          </div>
          <div className={cn("min-h-0 flex-1 overflow-y-auto px-5 pb-6 md:px-7 md:pb-7", className)}>
            {children}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
