import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/kelas";

const RAGAM = {
  utama: "bg-tinta text-white hover:bg-[#333]",
  terang: "bg-white text-tinta hover:bg-abu",
  kuning: "bg-kuning text-tinta hover:bg-[#ffd03f]",
  redup: "bg-abu text-tinta hover:bg-[#e0e5ea]",
  garis: "border-2 border-current bg-transparent hover:bg-current/8",
  polos: "bg-transparent hover:bg-current/8",
} as const;
const UKURAN = {
  besar: "h-14 gap-2.5 px-7 text-lg [&_svg]:size-5.5",
  sedang: "h-12 gap-2 px-5 text-base [&_svg]:size-5",
  kecil: "h-10 gap-1.5 px-4 text-[15px] [&_svg]:size-4.5",
  ikon: "size-12 [&_svg]:size-5.5",
} as const;

export type GayaTombol = { ragam?: keyof typeof RAGAM; ukuran?: keyof typeof UKURAN };

export const kelasTombol = ({ ragam = "utama", ukuran = "sedang" }: GayaTombol = {}, tambahan?: string) =>
  cn(
    "inline-flex shrink-0 items-center justify-center rounded-full font-bold whitespace-nowrap select-none",
    "transition-[background-color,scale,opacity] duration-150 ease-keluar active:scale-96",
    "disabled:pointer-events-none disabled:opacity-40 [&_svg]:shrink-0 [&_svg]:stroke-[2.4]",
    RAGAM[ragam],
    UKURAN[ukuran],
    tambahan,
  );

export function Tombol({
  ragam,
  ukuran,
  className,
  sibuk,
  children,
  disabled,
  ...lain
}: ComponentProps<"button"> & GayaTombol & { sibuk?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled || sibuk}
      aria-busy={sibuk}
      className={kelasTombol({ ragam, ukuran }, className)}
      {...lain}
    >
      {children}
    </button>
  );
}

export function Tautan({
  ragam,
  ukuran,
  className,
  ...lain
}: ComponentProps<typeof Link> & GayaTombol & { children: ReactNode }) {
  return <Link className={kelasTombol({ ragam, ukuran }, className)} {...lain} />;
}
