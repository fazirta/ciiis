import type { KeyboardEvent } from "react";

const LANGKAH: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function pindahPanah(e: KeyboardEvent<HTMLElement>) {
  const isi = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=tab], [role=radio]")];
  const kini = isi.findIndex((x) => x === document.activeElement);
  if (kini < 0) return;
  let tuju = kini;
  if (e.key === "Home") tuju = 0;
  else if (e.key === "End") tuju = isi.length - 1;
  else if (LANGKAH[e.key]) tuju = (kini + LANGKAH[e.key] + isi.length) % isi.length;
  else return;
  e.preventDefault();
  isi[tuju].focus();
  isi[tuju].click();
}
