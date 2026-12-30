"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/drawing";
import { buttonClass, LinkButton } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const MENU = [
  { href: "/frame", name: "Frame" },
  { href: "/sebelahan", name: "Sebelahan" },
  { href: "/hajatan", name: "Hajatan" },
  { href: "/riwayat", name: "Fotoku" },
] as const;

const TONES = {
  white: "bg-white text-ink",
  split: "text-white",
  backdrop: "text-white",
  maroon: "text-ivory",
  night: "text-white",
  yellow: "text-ink",
  ivory: "text-maroon",
};
const FACES: Partial<Record<keyof typeof TONES, string>> = {
  maroon: "var(--color-maroon)",
  night: "var(--color-night)",
  yellow: "var(--color-yellow)",
  ivory: "var(--color-ivory)",
};

export function Header({ tone = "white" }: { tone?: keyof typeof TONES }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const colored = tone !== "white";
  const dark = colored && tone !== "yellow" && tone !== "ivory";
  return (
    <header
      className={cn(
        "z-30 w-full pt-[env(safe-area-inset-top)]",
        colored && "absolute inset-x-0 top-0",
        TONES[tone],
      )}
    >
      <div className="mx-auto flex h-18 max-w-360 items-center gap-2 px-5 md:h-22 md:px-10">
        <Link href="/" aria-label="Ciiis, ke beranda" className="-ml-1 rounded-sm p-1">
          <Logo expression={FACES[tone]} className="h-10 md:h-12" />
        </Link>
        <nav
          aria-label="Menu utama"
          className={cn(
            "ml-auto hidden items-center gap-1 md:flex",
            tone === "split" && "text-on-opposite",
            tone === "backdrop" && "text-on-backdrop",
          )}
        >
          {MENU.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              aria-current={path.startsWith(m.href) ? "page" : undefined}
              className="rounded-full px-4 py-2 font-bold transition-colors hover:bg-current/10 aria-[current=page]:underline aria-[current=page]:decoration-[3px] aria-[current=page]:underline-offset-6"
            >
              {m.name}
            </Link>
          ))}
        </nav>
        <LinkButton
          href="/foto"
          variant={dark ? "light" : "primary"}
          size="small"
          className="ml-auto md:ml-3 md:h-12 md:px-6 md:text-base"
        >
          Mulai foto
        </LinkButton>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger
            aria-label="Buka menu"
            className={buttonClass({ variant: "plain", size: "icon" }, "-mr-3 md:hidden")}
          >
            <Menu />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Popup className="fixed inset-0 z-50 flex flex-col bg-backdrop px-5 pt-[env(safe-area-inset-top)] pb-[calc(24px+env(safe-area-inset-bottom))] text-white transition-[translate] duration-300 ease-exit outline-none data-ending-style:-translate-y-full data-starting-style:-translate-y-full">
              <div className="flex h-18 items-center">
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <Logo expression="var(--backdrop)" className="h-10" />
                <Dialog.Close
                  aria-label="Tutup menu"
                  className={buttonClass({ variant: "plain", size: "icon" }, "-mr-3 ml-auto")}
                >
                  <X />
                </Dialog.Close>
              </div>
              <nav aria-label="Menu utama" className="my-auto grid">
                {[{ href: "/foto", name: "Mulai foto" }, ...MENU, { href: "/bantuan", name: "Bantuan" }].map(
                  (m) => (
                    <Link
                      key={m.href}
                      href={m.href}
                      onClick={() => setOpen(false)}
                      className="py-1.5 font-heading text-[13vw] leading-none font-extrabold tracking-tight"
                    >
                      {m.name}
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
