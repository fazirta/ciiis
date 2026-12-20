"use client";

import { Slider } from "@base-ui/react/slider";
import { Switch } from "@base-ui/react/switch";
import { useId, type ComponentProps, type ReactNode } from "react";
import type { Warna } from "@/lib/frame";
import { cn } from "@/lib/kelas";
import { pindahPanah } from "@/lib/panah";

export function Kolom({
  label,
  bantuan,
  galat,
  className,
  ...lain
}: ComponentProps<"input"> & { label: string; bantuan?: ReactNode; galat?: string }) {
  const id = useId();
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={id} className="text-[15px] font-bold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={galat ? true : undefined}
        aria-describedby={galat || bantuan ? `${id}-b` : undefined}
        className="h-12 w-full rounded-md border-2 border-perak bg-white px-4 text-base font-semibold transition-colors outline-none placeholder:font-medium placeholder:text-arang/60 focus:border-tinta focus:shadow-none focus-visible:outline-none aria-invalid:border-merah"
        {...lain}
      />
      {galat || bantuan ? (
        <p id={`${id}-b`} className={cn("text-sm", galat ? "font-semibold text-merah" : "text-arang")}>
          {galat || bantuan}
        </p>
      ) : null}
    </div>
  );
}

export function Sakelar({
  label,
  keterangan,
  aktif,
  ubah,
  disabled,
}: {
  label: string;
  keterangan?: ReactNode;
  aktif: boolean;
  ubah: (b: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-4 py-3">
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block font-bold">
          {label}
        </label>
        {keterangan ? <p className="text-sm text-arang">{keterangan}</p> : null}
      </div>
      <Switch.Root
        id={id}
        checked={aktif}
        onCheckedChange={ubah}
        disabled={disabled}
        className="h-8 w-14 shrink-0 cursor-pointer rounded-full bg-perak p-1 transition-colors duration-150 data-checked:bg-tinta data-disabled:opacity-40"
      >
        <Switch.Thumb className="block size-6 rounded-full bg-white transition-transform duration-200 ease-pantul data-checked:translate-x-6" />
      </Switch.Root>
    </div>
  );
}

export function Geseran({
  label,
  nilai,
  ubah,
  min = 0,
  max = 1,
  langkah = 0.01,
  teks,
}: {
  label: string;
  nilai: number;
  ubah: (n: number) => void;
  min?: number;
  max?: number;
  langkah?: number;
  teks?: string;
}) {
  return (
    <Slider.Root
      value={nilai}
      onValueChange={(v) => ubah(v as number)}
      min={min}
      max={max}
      step={langkah}
      className="grid grid-cols-[auto_1fr] items-center gap-x-4"
    >
      <Slider.Label className="text-[15px] font-bold">{label}</Slider.Label>
      <Slider.Control className="flex h-11 w-full touch-none items-center px-3.5 select-none">
        <Slider.Track className="h-1.5 w-full rounded-full bg-perak">
          <Slider.Indicator className="rounded-full bg-tinta" />
          <Slider.Thumb
            getAriaValueText={teks ? () => teks : undefined}
            className="size-7 rounded-full border-[3px] border-tinta bg-white"
          />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  );
}

export function Pilihan<K extends string>({
  label,
  pilihan,
  nilai,
  ubah,
  className,
  terang,
}: {
  label: string;
  pilihan: readonly { id: K; nama: ReactNode }[];
  nilai: K;
  ubah: (k: K) => void;
  className?: string;
  terang?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={pindahPanah}
      className={cn("inline-flex rounded-full p-1", terang ? "bg-white" : "bg-abu", className)}
    >
      {pilihan.map((p) => (
        <button
          key={p.id}
          type="button"
          role="radio"
          aria-checked={p.id === nilai}
          tabIndex={p.id === nilai ? 0 : -1}
          onClick={() => ubah(p.id)}
          className="h-9 flex-1 rounded-full px-4 text-[15px] font-bold whitespace-nowrap transition-colors aria-checked:bg-tinta aria-checked:text-white"
        >
          {p.nama}
        </button>
      ))}
    </div>
  );
}

export function PilihWarna({
  label,
  warna,
  nilai,
  ubah,
  className,
}: {
  label: string;
  warna: readonly Warna[];
  nilai: string;
  ubah: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={pindahPanah}
      className={cn("flex flex-wrap gap-3", className)}
    >
      {warna.map((w) => (
        <button
          key={w.id}
          type="button"
          role="radio"
          aria-checked={w.id === nilai}
          aria-label={w.nama}
          tabIndex={w.id === nilai ? 0 : -1}
          onClick={() => ubah(w.id)}
          className="size-10 rounded-full border-2 border-white outline-2 outline-perak transition-[outline-color] aria-checked:outline-[3px] aria-checked:outline-tinta"
          style={{ background: w.sampul ?? w.kertas }}
        />
      ))}
    </div>
  );
}
