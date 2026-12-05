import { create } from "zustand";
import { persist } from "zustand/middleware";

export const DURASI = [3, 5, 10] as const;
export type Durasi = (typeof DURASI)[number];

type Atur = {
  hitung: Durasi;
  berurutan: boolean;
  bunyi: boolean;
  bacakan: boolean;
  cermin: boolean;
  lampu: boolean;
  pernahIzin: boolean;
  ubah: (p: Partial<Omit<Atur, "ubah">>) => void;
};

export const useAtur = create<Atur>()(
  persist(
    (set) => ({
      hitung: 3,
      berurutan: true,
      bunyi: true,
      bacakan: false,
      cermin: true,
      lampu: false,
      pernahIzin: false,
      ubah: (p) => set(p),
    }),
    { name: "ciiis-atur", version: 1, skipHydration: true },
  ),
);
