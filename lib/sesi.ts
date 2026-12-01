import { create } from "zustand";
import { cariFrame, tanggalPanjang, type IdFrame } from "./frame";
import type { FrameKustom } from "./kustom";
import { lupakanSemua } from "./mesin/foto";
import type { IdNaskah } from "./naskah";
import { rancanganAwal, type Foto, type Rancangan } from "./rancangan";
import { bacaSesi, hapusSesi, tulisSesi } from "./simpanan";

type Sesi = {
  id: string;
  dibuat: number;
  siap: boolean;
  rancangan: Rancangan;
  lampau: Rancangan[];
  kunciUbah: string;
  ubah: (patch: Partial<Rancangan>, kunci?: string) => void;
  ubahFoto: (id: string, patch: Partial<Foto>, kunci?: string) => void;
  urungkan: () => void;
  pilihFrame: (id: IdFrame) => void;
  pilihKustom: (k: FrameKustom) => void;
  pilihNaskah: (id: IdNaskah | null) => void;
  isiFoto: (foto: Foto[]) => void;
  mulaiBaru: (awal?: Partial<Rancangan>) => void;
  buka: (id: string, dibuat: number, r: Rancangan) => void;
  pulihkan: () => Promise<void>;
};

const idBaru = () => crypto.randomUUID();
const BATAS_LAMPAU = 40;

export const pakaiSesi = create<Sesi>()((set, get) => ({
  id: "",
  dibuat: 0,
  siap: false,
  rancangan: rancanganAwal(""),
  lampau: [],
  kunciUbah: "",

  ubah: (patch, kunci = "") =>
    set((s) => ({
      rancangan: { ...s.rancangan, ...patch },
      lampau: kunci && kunci === s.kunciUbah ? s.lampau : [...s.lampau.slice(1 - BATAS_LAMPAU), s.rancangan],
      kunciUbah: kunci,
    })),
  ubahFoto: (id, patch, kunci) =>
    get().ubah({ foto: get().rancangan.foto.map((f) => (f.id === id ? { ...f, ...patch } : f)) }, kunci),
  urungkan: () =>
    set((s) =>
      s.lampau.length
        ? { rancangan: s.lampau[s.lampau.length - 1], lampau: s.lampau.slice(0, -1), kunciUbah: "" }
        : s,
    ),
  pilihFrame: (id) => {
    const lama = get().rancangan;
    get().ubah({ frame: id, ...(lama.foto.length ? {} : { naskah: cariFrame(id)?.naskah ?? lama.naskah }) });
  },
  pilihKustom: (kustom) => get().ubah({ frame: "kustom", kustom }),
  pilihNaskah: (naskah) => get().ubah({ naskah }),
  isiFoto: (foto) => set((s) => ({ rancangan: { ...s.rancangan, foto }, lampau: [], kunciUbah: "" })),
  mulaiBaru: (awal) => {
    lupakanSemua();
    const lama = get().rancangan;
    set({
      id: idBaru(),
      dibuat: Date.now(),
      siap: true,
      lampau: [],
      kunciUbah: "",
      rancangan: {
        ...rancanganAwal(tanggalPanjang()),
        frame: lama.frame,
        kustom: lama.kustom,
        naskah: lama.naskah,
        tanda: lama.tanda,
        ...awal,
      },
    });
  },
  buka: (id, dibuat, rancangan) => {
    lupakanSemua();
    set({ id, dibuat, rancangan, siap: true, lampau: [], kunciUbah: "" });
  },
  pulihkan: async () => {
    if (get().siap) return;
    const lama = await bacaSesi();
    if (get().siap) return;
    if (lama) get().buka(lama.id, lama.dibuat, { ...rancanganAwal(tanggalPanjang()), ...lama.rancangan });
    else get().mulaiBaru();
  },
}));

let tunda: ReturnType<typeof setTimeout> | undefined;
const tulis = () => {
  const { id, dibuat, rancangan, siap } = pakaiSesi.getState();
  if (!siap) return;
  if (rancangan.foto.length) void tulisSesi({ id, dibuat, rancangan });
  else void hapusSesi();
};
if (typeof window !== "undefined") {
  pakaiSesi.subscribe((s, lama) => {
    if (!s.siap || s.rancangan === lama.rancangan) return;
    clearTimeout(tunda);
    tunda = setTimeout(tulis, s.rancangan.foto !== lama.rancangan.foto ? 0 : 500);
  });
  addEventListener("pagehide", tulis);
}
