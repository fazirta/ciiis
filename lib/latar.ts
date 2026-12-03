import { useSyncExternalStore } from "react";
import { KUNCI_LATAR } from "./skrip-latar";

export type Latar = "ganjil" | "genap";
const pendengar = new Set<() => void>();

export function gantiLatar(l: Latar) {
  document.documentElement.dataset.latar = l;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", l === "genap" ? "#0090ff" : "#db1514");
  try {
    localStorage.setItem(KUNCI_LATAR, l);
  } catch {}
  pendengar.forEach((f) => f());
}

const dengar = (f: () => void) => {
  pendengar.add(f);
  return () => pendengar.delete(f);
};
export const pakaiLatar = (): Latar =>
  useSyncExternalStore(
    dengar,
    () => (document.documentElement.dataset.latar === "genap" ? "genap" : "ganjil"),
    () => "ganjil",
  );
