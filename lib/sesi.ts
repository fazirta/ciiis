import { create } from "zustand";
import { cariFrame, tanggalPanjang, type IdFrame } from "./frame";
import type { FrameKustom } from "./kustom";
import { lupakanSemua } from "./mesin/foto";
import type { IdNaskah } from "./naskah";
import { bersambung, gambarFrame, rancanganAwal, type Foto, type Rancangan } from "./rancangan";
import { bacaSesi, hapusSesi, tulisSesi } from "./simpanan";

type Sesi = {
  id: string;
  dibuat: number;
  siap: boolean;
  rancangan: Rancangan;
  lampau: Rancangan[];
  kunciUbah: string;
  waktuUbah: number;
  ubah: (patch: Partial<Rancangan>, kunci?: string) => void;
  ubahFoto: (id: string, patch: Partial<Foto>, kunci?: string) => void;
  urungkan: () => void;
  pilihFrame: (id: IdFrame, patch?: Partial<Rancangan>) => void;
  pilihKustom: (k: FrameKustom) => void;
  pilihNaskah: (id: IdNaskah | null) => void;
  isiFoto: (foto: Foto[]) => void;
  mulaiBaru: (awal?: Partial<Rancangan>) => void;
  buka: (id: string, dibuat: number, r: Rancangan) => void;
  pulihkan: () => Promise<void>;
};

const idBaru = () => crypto.randomUUID();
const BATAS_LAMPAU = 40;
const JEDA_UBAH = 600;

function ikutFrame(lama: Rancangan, patch: Partial<Rancangan>): Partial<Rancangan> {
  if (!lama.stiker.length) return patch;
  const a = gambarFrame(lama);
  const b = gambarFrame({ ...lama, ...patch });
  if (a.w === b.w && a.h === b.h) return patch;
  const s = Math.sqrt((b.w * b.h) / (a.w * a.h));
  return {
    ...patch,
    stiker: lama.stiker.map((k) => ({ ...k, x: (k.x * b.w) / a.w, y: (k.y * b.h) / a.h, s: k.s * s })),
  };
}

export const useSesi = create<Sesi>()((set, get) => ({
  id: "",
  dibuat: 0,
  siap: false,
  rancangan: rancanganAwal(""),
  lampau: [],
  kunciUbah: "",
  waktuUbah: 0,

  ubah: (patch, kunci = "") =>
    set((s) => {
      const kini = Date.now();
      const lanjutan = kunci && kunci === s.kunciUbah && kini - s.waktuUbah < JEDA_UBAH;
      return {
        rancangan: { ...s.rancangan, ...patch },
        lampau: lanjutan ? s.lampau : [...s.lampau.slice(1 - BATAS_LAMPAU), s.rancangan],
        kunciUbah: kunci,
        waktuUbah: kini,
      };
    }),
  ubahFoto: (id, patch, kunci) =>
    get().ubah({ foto: get().rancangan.foto.map((f) => (f.id === id ? { ...f, ...patch } : f)) }, kunci),
  urungkan: () =>
    set((s) =>
      s.lampau.length
        ? { rancangan: s.lampau[s.lampau.length - 1], lampau: s.lampau.slice(0, -1), kunciUbah: "" }
        : s,
    ),
  pilihFrame: (id, patch) => {
    const lama = get().rancangan;
    const naskah = lama.foto.length ? lama.naskah : (cariFrame(id)?.naskah ?? lama.naskah);
    get().ubah(ikutFrame(lama, { frame: id, naskah, ...patch }));
  },
  pilihKustom: (kustom) => get().ubah(ikutFrame(get().rancangan, { frame: "kustom", kustom })),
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
        frame: bersambung(lama) ? "polos" : lama.frame,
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
  clearTimeout(tunda);
  tunda = undefined;
  const { id, dibuat, rancangan, siap } = useSesi.getState();
  if (!siap) return;
  if (rancangan.foto.length || rancangan.acara) void tulisSesi({ id, dibuat, rancangan });
  else void hapusSesi();
};
const tulisSisa = () => {
  if (tunda !== undefined) tulis();
};
if (typeof window !== "undefined") {
  useSesi.subscribe((s, lama) => {
    if (!s.siap || s.rancangan === lama.rancangan) return;
    clearTimeout(tunda);
    tunda = setTimeout(tulis, s.rancangan.foto !== lama.rancangan.foto ? 0 : 300);
  });
  addEventListener("pagehide", tulisSisa);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") tulisSisa();
  });
}
