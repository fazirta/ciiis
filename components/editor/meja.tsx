"use client";

import {
  ArrowLeft,
  Blend,
  Download,
  GalleryVertical,
  Images,
  Send,
  Shuffle,
  Sticker,
  Type,
  Undo2,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Gambar } from "@/components/gambar";
import { KirimAlbum } from "@/components/hajatan/kirim-album";
import { kelasTombol, Tautan, Tombol } from "@/components/ui/tombol";
import { DAFTAR_FRAME } from "@/lib/frame";
import { cn } from "@/lib/kelas";
import { bersambung, jumlahFoto } from "@/lib/rancangan";
import { isiOrang } from "@/lib/seni/orang";
import { useSesi } from "@/lib/sesi";
import { derit } from "@/lib/suara";
import { LapisanFoto } from "./lapisan-foto";
import { LapisanStiker } from "./lapisan-stiker";
import { LembarSimpan } from "./lembar-simpan";
import { Pratinjau } from "./pratinjau";
import { TabFilter } from "./tab-filter";
import { TabFoto } from "./tab-foto";
import { TabFrame } from "./tab-frame";
import { TabStiker } from "./tab-stiker";
import { TabTulisan } from "./tab-tulisan";

const TAB = [
  { id: "frame", nama: "Frame", Ikon: GalleryVertical },
  { id: "filter", nama: "Filter", Ikon: Blend },
  { id: "stiker", nama: "Stiker", Ikon: Sticker },
  { id: "tulisan", nama: "Tulisan", Ikon: Type },
  { id: "foto", nama: "Foto", Ikon: Images },
] as const;
type IdTab = (typeof TAB)[number]["id"];
const TAB_ACARA: readonly IdTab[] = ["filter", "stiker", "foto"];

const pilihAcak = <X,>(x: readonly X[]) => x[Math.floor(Math.random() * x.length)];

function Kosong() {
  return (
    <main className="fixed inset-0 grid place-content-center justify-items-center bg-abu px-6 text-center">
      <Gambar
        kotak="-60 -62 120 92"
        isi={isiOrang({ gaya: "keriting", baju: "#0090FF", muka: "lemes" })}
        className="hidup h-32 w-auto"
      />
      <h1 className="mt-2 text-4xl">Belum ada fotonya.</h1>
      <p className="mt-3 max-w-80 text-arang">Ambil empat foto dulu, nanti stripnya muncul di sini.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <Tautan href="/foto" ukuran="besar">
          Mulai foto
        </Tautan>
        <Tautan href="/riwayat" ragam="garis" ukuran="besar">
          Lihat fotoku
        </Tautan>
      </div>
    </main>
  );
}

export function Meja() {
  const router = useRouter();
  const kueri = useSearchParams();
  const siap = useSesi((s) => s.siap);
  const r = useSesi((s) => s.rancangan);
  const bisaUrung = useSesi((s) => s.lampau.length > 0);
  const { ubah, ubahFoto, urungkan, pilihFrame, pulihkan } = useSesi.getState();
  const [pilihTab, setTab] = useState<IdTab>();
  const [stiker, setStiker] = useState<string | null>(null);
  const [foto, setFoto] = useState(0);
  const tengah = useRef(0.5);
  const [lembar, setLembar] = useState<"simpan" | "album">();
  const [cetak, setCetak] = useState(() => kueri.has("baru"));

  useEffect(() => void pulihkan(), [pulihkan]);
  useEffect(() => {
    if (!cetak || !siap) return;
    router.replace("/foto/hasil", { scroll: false });
    derit(1.5);
    const t = setTimeout(() => setCetak(false), 1900);
    return () => clearTimeout(t);
  }, [cetak, router, siap]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !(e.target as Element).matches("input, textarea")) {
        e.preventDefault();
        useSesi.getState().urungkan();
      }
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, []);

  if (!siap) return <main className="fixed inset-0 bg-abu" />;
  if (!r.foto.length) return <Kosong />;

  const { acara } = r;
  const tab = pilihTab ?? (acara ? "filter" : "frame");
  const pilihFoto = Math.min(foto, r.foto.length - 1);
  const terpakai = pilihFoto < jumlahFoto(r);
  const acak = () => {
    const f = pilihAcak(DAFTAR_FRAME.filter((x) => x.id !== r.frame));
    pilihFrame(f.id, { warna: { ...r.warna, [f.id]: pilihAcak(f.warna).id }, filter: null, kuat: 1 });
  };

  return (
    <main className="fixed inset-0 grid grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-abu md:grid-cols-[minmax(0,1fr)_clamp(360px,34vw,460px)] md:grid-rows-[auto_minmax(0,1fr)]">
      <header className="flex h-14 items-center gap-1 px-2 md:col-span-2 md:h-18 md:px-5">
        <Tautan
          href={acara ? `/h/${acara.id}` : "/foto"}
          ragam="polos"
          ukuran="ikon"
          aria-label={acara ? "Kembali ke halaman acara" : "Kembali ke daftar naskah"}
        >
          <ArrowLeft />
        </Tautan>
        <h1 className="hidden pl-2 text-2xl md:block">{acara?.nama ?? "Strip kamu"}</h1>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-label="Urungkan"
            disabled={!bisaUrung}
            onClick={urungkan}
            className={kelasTombol({ ragam: "polos", ukuran: "ikon" })}
          >
            <Undo2 />
          </button>
          {acara ? (
            <button
              type="button"
              aria-label="Simpan ke HP"
              onClick={() => setLembar("simpan")}
              className={kelasTombol({ ragam: "polos", ukuran: "ikon" }, "md:w-auto md:gap-2 md:px-4")}
            >
              <Download />
              <span className="hidden md:inline">Simpan</span>
            </button>
          ) : bersambung(r) ? null : (
            <button
              type="button"
              aria-label="Acak frame dan warna"
              onClick={acak}
              className={kelasTombol({ ragam: "polos", ukuran: "ikon" }, "md:w-auto md:gap-2 md:px-4")}
            >
              <Shuffle />
              <span className="hidden md:inline">Acak</span>
            </button>
          )}
          <Tombol
            ragam="kuning"
            className="mr-1 ml-1 h-11 md:mr-0 md:h-12"
            onClick={() => setLembar(acara ? "album" : "simpan")}
          >
            {acara ? <Send /> : <Download />}
            {acara ? "Kirim ke album" : "Simpan"}
          </Tombol>
        </div>
      </header>

      <div className="relative min-h-0 overflow-clip md:row-start-2">
        <Pratinjau
          rancangan={r}
          className="absolute inset-x-4 top-1 bottom-4 md:inset-x-10 md:top-4 md:bottom-12"
          mencetak={cetak}
          tengahRef={tengah}
          dekat={tab === "stiker" || tab === "foto"}
          fokus={tab === "foto" && terpakai ? pilihFoto : undefined}
        >
          {(g, skala) => (
            <>
              {tab === "foto" ? (
                <LapisanFoto
                  g={g}
                  skala={skala}
                  foto={r.foto}
                  pilih={pilihFoto}
                  setPilih={setFoto}
                  ubah={(i, geser) => ubahFoto(r.foto[i].id, { geser }, `geser-${r.foto[i].id}`)}
                />
              ) : null}
              <LapisanStiker
                g={g}
                skala={skala}
                stiker={r.stiker}
                pilih={stiker}
                setPilih={setStiker}
                aktif={tab === "stiker"}
                ubah={(id, p) =>
                  ubah({ stiker: r.stiker.map((s) => (s.id === id ? { ...s, ...p } : s)) }, `stiker-${id}`)
                }
                hapus={(id) => {
                  ubah({ stiker: r.stiker.filter((s) => s.id !== id) });
                  setStiker(null);
                }}
              />
            </>
          )}
        </Pratinjau>
      </div>

      <section
        aria-label="Hiasan strip"
        className="flex min-h-0 flex-col bg-white pb-[env(safe-area-inset-bottom)] md:row-start-2 md:pb-0"
      >
        <div className="h-53 overflow-y-auto overscroll-contain px-4 pt-3.5 md:order-2 md:h-auto md:flex-1 md:px-6 md:pt-6 md:pb-10">
          {tab === "frame" ? <TabFrame /> : null}
          {tab === "filter" ? <TabFilter /> : null}
          {tab === "stiker" ? <TabStiker pilih={stiker} setPilih={setStiker} tengah={tengah} /> : null}
          {tab === "tulisan" ? <TabTulisan /> : null}
          {tab === "foto" ? <TabFoto pilih={pilihFoto} setPilih={setFoto} /> : null}
        </div>
        <div
          role="tablist"
          aria-label="Bagian yang dihias"
          className="flex border-t-2 border-abu md:order-1 md:border-t-0 md:border-b-2 md:px-3"
        >
          {TAB.filter((t) => !acara || TAB_ACARA.includes(t.id)).map(({ id, nama, Ikon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                "relative grid flex-1 justify-items-center gap-0.5 pt-2.5 pb-2 text-[13px] font-bold transition-colors md:py-3.5",
                tab === id ? "text-tinta" : "text-arang/75 hover:text-tinta",
              )}
            >
              <Ikon className="size-6" strokeWidth={tab === id ? 2.6 : 2} />
              {nama}
              {tab === id ? (
                <span className="absolute inset-x-3 -top-0.5 h-1 bg-tinta md:top-auto md:-bottom-0.5" />
              ) : null}
            </button>
          ))}
        </div>
      </section>

      {lembar === "simpan" ? <LembarSimpan rancangan={r} tutup={() => setLembar(undefined)} /> : null}
      {lembar === "album" && acara ? (
        <KirimAlbum
          rancangan={{ ...r, acara }}
          tutup={() => setLembar(undefined)}
          simpan={() => setLembar("simpan")}
        />
      ) : null}
    </main>
  );
}
