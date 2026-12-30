"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { buttonClass } from "./button";

type Props = {
  open: boolean;
  onClose: () => void;
  disablePointerDismissal?: boolean;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  width?: "narrow" | "wide";
  className?: string;
};

export function Sheet({
  open,
  onClose,
  disablePointerDismissal,
  title,
  description,
  children,
  width = "narrow",
  className,
}: Props) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(b) => !b && onClose()}
      disablePointerDismissal={disablePointerDismissal}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-ink/55 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 flex max-h-[92svh] flex-col rounded-t-xl bg-white pb-[env(safe-area-inset-bottom)] text-ink outline-none",
            "transition-[translate,opacity] duration-300 ease-exit data-ending-style:translate-y-full data-starting-style:translate-y-full",
            "md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[86svh] md:w-[calc(100%-48px)] md:-translate-1/2 md:rounded-xl",
            "md:data-ending-style:-translate-y-[46%] md:data-ending-style:opacity-0 md:data-starting-style:-translate-y-[46%] md:data-starting-style:opacity-0",
            width === "narrow" ? "md:max-w-120" : "md:max-w-220",
          )}
        >
          <div className="flex items-start gap-4 px-5 pt-5 pb-3 md:px-7 md:pt-6">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="font-heading text-2xl font-extrabold tracking-tight md:text-[28px]">
                {title}
              </Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-1.5 text-[15px] text-charcoal">
                  {description}
                </Dialog.Description>
              ) : null}
            </div>
            <Dialog.Close
              aria-label="Tutup"
              className={buttonClass({ variant: "muted", size: "icon" }, "-mt-1 -mr-1 size-11")}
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
