import type { ComponentProps } from "react";
import { cn } from "@/lib/kelas";
import { fotoContoh, lebarAdegan, type OpsiAdegan } from "@/lib/seni/orang";
import { LOGO_KOTAK, isiLogo } from "@/lib/seni/merek";

type Props = Omit<ComponentProps<"svg">, "children"> & { kotak: string; isi: string; judul?: string };

export function Gambar({ kotak, isi, judul, ...lain }: Props) {
  return (
    <svg
      viewBox={kotak}
      role={judul ? "img" : undefined}
      aria-label={judul}
      aria-hidden={judul ? undefined : true}
      dangerouslySetInnerHTML={{ __html: isi }}
      {...lain}
    />
  );
}

export const Logo = ({ muka, className }: { muka?: string; className?: string }) => (
  <Gambar kotak={LOGO_KOTAK} isi={isiLogo(muka)} judul="Ciiis" className={cn("h-10 w-auto", className)} />
);

export function AdeganSvg({
  w,
  h,
  prop,
  className,
  judul,
  ...opsi
}: OpsiAdegan & { w: number; h: number; prop?: (W: number) => string; className?: string; judul?: string }) {
  const W = lebarAdegan(w, h);
  return (
    <Gambar
      kotak={`0 0 ${W} 120`}
      isi={fotoContoh({ w, h, ...opsi }) + (prop?.(W) ?? "")}
      judul={judul}
      className={cn("block h-auto w-full", className)}
    />
  );
}
