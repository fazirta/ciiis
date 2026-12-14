"use client";

import { ArrowLeft, Check, ImageUp, Palette, Shapes, Type, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { KanvasKecil } from "@/components/editor/kanvas-kecil";
import { Geseran, Kolom, Pilihan } from "@/components/ui/isian";
import { kabari } from "@/components/ui/kabar";
import { Tautan, Tombol } from "@/components/ui/tombol";
import { useUkuran } from "@/components/use-ukuran";
import { cn } from "@/lib/kelas";
import { gambarKustom, kustomBaru, TATA, type FrameKustom, type Pola, type TataLetak } from "@/lib/kustom";
import { gambarContohKustom } from "@/lib/mesin/contoh-kustom";
import { bacaHamparan } from "@/lib/mesin/lubang";
import { C } from "@/lib/seni/dasar";
import { useSesi } from "@/lib/sesi";
import { daftarKustom, simpanKustom } from "@/lib/simpanan";
import { warnaTeks, warnaTurunan } from "@/lib/warna";

const TAB = [
  { id: "bentuk", nama: "Bentuk", Ikon: Shapes },
  { id: "warna", nama: "Warna", Ikon: Palette },
  { id: "tulisan", nama: "Tulisan", Ikon: Type },
  { id: "gambar", nama: "Gambar", Ikon: ImageUp },
] as const;
type IdTab = (typeof TAB)[number]["id"];

const KERTAS = [
  C.kertas,
  C.tinta,
  C.merah,
  C.biru,
  C.kuning,
  "#FFB3C1",
  "#BFE3B4",
  "#CDB8FF",
  "#1C2350",
  "#0F5B3A",
  "#F26B21",
  "#7A2230",
];
const POLA: readonly { id: Pola; nama: string }[] = [
  { id: "polos", nama: "Polos" },
  { id: "kotak", nama: "Kotak" },
  { id: "garis", nama: "Garis" },
  { id: "titik", nama: "Titik" },
  { id: "hati", nama: "Hati" },
  { id: "bintang", nama: "Bintang" },
];

function Warna({
  label,
  nilai,
  ubah,
  pilihan = KERTAS,
}: {
  label: string;
  nilai: string;
  ubah: (w: string) => void;
  pilihan?: readonly string[];
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-[15px] font-bold">{label}</legend>
      <div className="flex flex-wrap gap-2.5">
        {pilihan.map((w) => (
          <button
            key={w}
            type="button"
            aria-label={`${label} ${w}`}
            aria-pressed={w === nilai}
            onClick={() => ubah(w)}
            className="size-9 rounded-full border-2 border-white outline-2 outline-perak aria-pressed:outline-[3px] aria-pressed:outline-tinta"
            style={{ background: w }}
          />
        ))}
        <label
          className={cn(
            "relative size-9 overflow-hidden rounded-full border-2 border-white outline-2 outline-perak",
            !pilihan.includes(nilai) && "outline-[3px] outline-tinta",
          )}
          style={{
            background: pilihan.includes(nilai)
              ? "conic-gradient(#DB1514,#FFC414,#1E8A5A,#0090FF,#7C2FE8,#DB1514)"
              : nilai,
          }}
        >
          <span className="sr-only">{label} pilihan sendiri</span>
          <input
            type="color"
            value={nilai}
            onChange={(e) => ubah(e.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </fieldset>
  );
}

function BentukKecil({ id }: { id: TataLetak }) {
  const { w, h, slot } = TATA[id].kotak;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden className="h-17 w-auto">
      <rect width={w} height={h} fill="currentColor" opacity=".18" />
      {slot.map((s, i) => (
        <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fill="currentColor" />
      ))}
    </svg>
  );
}

function PilihBerkas({
  accept,
  hasil,
  children,
}: {
  accept: string;
  hasil: (b: File) => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <Tombol ragam="redup" ukuran="kecil" onClick={() => ref.current?.click()}>
        {children}
      </Tombol>
      <input
        ref={ref}
        type="file"
        hidden
        accept={accept}
        onChange={(e) => {
          const b = e.target.files?.[0];
          e.target.value = "";
          if (b) hasil(b);
        }}
      />
    </>
  );
}

function PratinjauFrame({ k }: { k: FrameKustom }) {
  const [wadah, u] = useUkuran();
  const g = gambarKustom(k, true);
  const skala = u.w ? Math.min(u.w / g.w, u.h / g.h) : 0;
  const kunci = JSON.stringify({ ...k, latar: k.latar?.size, hamparan: k.hamparan?.slot });
  return (
    <div ref={wadah} className="absolute inset-x-4 top-1 bottom-4 grid place-items-center md:inset-12">
      {skala ? (
        <div style={{ width: g.w * skala, height: g.h * skala }}>
          <KanvasKecil
            kunci={kunci}
            buat={() => gambarContohKustom(k, 3)}
            className="size-full bg-transparent drop-shadow-[0_6px_14px_rgb(20_20_20/.22)]"
          />
        </div>
      ) : null}
    </div>
  );
}

export function PembuatFrame() {
  const router = useRouter();
  const kueri = useSearchParams();
  const id = kueri.get("id");
  const keHasil = kueri.get("balik") === "hasil";
  const [k, setK] = useState<FrameKustom>();
  const [tab, setTab] = useState<IdTab>("bentuk");
  const ubah = (p: Partial<FrameKustom>) => setK((x) => x && { ...x, ...p });

  useEffect(() => {
    void daftarKustom().then((d) => setK(d.find((x) => x.id === id) ?? kustomBaru()));
    void useSesi.getState().pulihkan();
  }, [id]);

  const simpan = async () => {
    if (!k) return;
    const jadi = { ...k, nama: k.nama.trim() || "Frame buatanku" };
    if (!(await simpanKustom(jadi)))
      kabari("Frame tidak bisa disimpan di browser ini, tapi tetap bisa dipakai.");
    useSesi.getState().pilihKustom(jadi);
    if (keHasil) router.push("/foto/hasil");
    else {
      kabari("Tersimpan di HP ini.");
      router.push("/frame");
    }
  };

  const unggah = async (b: File) => {
    try {
      const hamparan = await bacaHamparan(b);
      if (hamparan.slot.length) ubah({ jenis: "unggah", hamparan });
      else
        kabari("Tidak ada bagian yang bolong di gambar itu. Ekspor sebagai PNG dengan latar transparan, ya.");
    } catch {
      kabari("Gambarnya tidak bisa dibuka. Coba PNG lain.");
    }
  };

  if (!k) return <main className="fixed inset-0 bg-abu" />;
  const unggahan = k.jenis === "unggah";
  return (
    <main className="fixed inset-0 grid grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-abu md:grid-cols-[minmax(0,1fr)_clamp(360px,34vw,460px)] md:grid-rows-[auto_minmax(0,1fr)]">
      <header className="flex h-14 items-center gap-1 px-2 md:col-span-2 md:h-18 md:px-5">
        <Tautan href={keHasil ? "/foto/hasil" : "/frame"} ragam="polos" ukuran="ikon" aria-label="Kembali">
          <ArrowLeft />
        </Tautan>
        <h1 className="pl-1 text-xl md:pl-2 md:text-2xl">Bikin frame</h1>
        <Tombol ragam="kuning" className="mr-1 ml-auto h-11 md:mr-0 md:h-12" onClick={() => void simpan()}>
          <Check />
          Simpan
        </Tombol>
      </header>

      <div className="relative min-h-0 overflow-clip md:row-start-2">
        <PratinjauFrame k={k} />
      </div>

      <section
        aria-label="Atur frame"
        className="flex min-h-0 flex-col bg-white pb-[env(safe-area-inset-bottom)] md:row-start-2 md:pb-0"
      >
        <div className="h-58 overflow-y-auto overscroll-contain px-4 pt-4 pb-4 md:order-2 md:h-auto md:flex-1 md:px-6 md:pt-6 md:pb-10">
          {tab !== "gambar" && unggahan ? (
            <div className="grid justify-items-start gap-3">
              <p className="text-arang">
                Frame ini memakai gambar unggahanmu. Bentuk, warna, dan tulisannya ikut gambar itu.
              </p>
              <Tombol ragam="redup" ukuran="kecil" onClick={() => ubah({ jenis: "susun" })}>
                Kembali menyusun sendiri
              </Tombol>
            </div>
          ) : null}

          {tab === "bentuk" && !unggahan ? (
            <div className="grid gap-4 md:gap-7">
              <div className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
                {(Object.keys(TATA) as TataLetak[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={t === k.tata}
                    onClick={() => ubah({ tata: t })}
                    className="grid w-26 shrink-0 justify-items-center gap-1.5 rounded-md p-2 text-center text-[13px] leading-tight font-bold text-arang aria-pressed:bg-abu aria-pressed:text-tinta"
                  >
                    <BentukKecil id={t} />
                    {TATA[t].nama}
                  </button>
                ))}
              </div>
              <Geseran
                label="Sudut foto"
                nilai={k.sudut}
                max={60}
                langkah={2}
                ubah={(sudut) => ubah({ sudut })}
                teks={k.sudut ? `${k.sudut} poin` : "siku"}
              />
            </div>
          ) : null}

          {tab === "warna" && !unggahan ? (
            <div className="grid gap-5 md:gap-7">
              <Warna
                label="Kertas"
                nilai={k.kertas}
                ubah={(kertas) =>
                  ubah({ kertas, teks: warnaTeks(kertas), warnaPola: warnaTurunan(kertas), latar: undefined })
                }
              />
              <div className="-mx-4 [scrollbar-width:none] overflow-x-auto px-4 md:mx-0 md:px-0">
                <Pilihan
                  label="Pola"
                  pilihan={POLA}
                  nilai={k.pola}
                  ubah={(p) => ubah({ pola: p, latar: undefined })}
                  className="min-w-max md:grid md:min-w-0 md:grid-cols-3 md:rounded-lg"
                />
              </div>
              {k.pola === "polos" ? null : (
                <Warna label="Warna pola" nilai={k.warnaPola} ubah={(warnaPola) => ubah({ warnaPola })} />
              )}
              <Warna label="Tulisan" nilai={k.teks} ubah={(teks) => ubah({ teks })} />
            </div>
          ) : null}

          {tab === "tulisan" ? (
            <div className="grid gap-4">
              {unggahan ? null : (
                <>
                  <Kolom
                    label="Judul"
                    value={k.judul}
                    maxLength={24}
                    autoComplete="off"
                    onChange={(e) => ubah({ judul: e.target.value })}
                  />
                  <Kolom
                    label="Tulisan bawah"
                    value={k.kaki}
                    maxLength={40}
                    autoComplete="off"
                    onChange={(e) => ubah({ kaki: e.target.value })}
                  />
                </>
              )}
              <Kolom
                label="Nama frame"
                bantuan="Cuma kamu yang lihat."
                value={k.nama}
                maxLength={30}
                autoComplete="off"
                onChange={(e) => ubah({ nama: e.target.value })}
              />
            </div>
          ) : null}

          {tab === "gambar" ? (
            <div className="grid gap-6">
              <div>
                <h2 className="text-lg tracking-normal">Desain sendiri dari Canva atau Figma</h2>
                <p className="mt-1.5 mb-3 text-[15px] leading-snug text-arang">
                  Ekspor sebagai PNG transparan. Bagian yang bolong otomatis jadi tempat fotonya, sampai enam
                  foto.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <PilihBerkas accept="image/png,image/webp" hasil={(b) => void unggah(b)}>
                    <ImageUp />
                    Unggah PNG
                  </PilihBerkas>
                  {unggahan ? (
                    <>
                      <span className="text-sm font-bold">{k.hamparan?.slot.length} tempat foto ketemu</span>
                      <Tombol
                        ragam="polos"
                        ukuran="kecil"
                        onClick={() => ubah({ jenis: "susun", hamparan: undefined })}
                      >
                        <X />
                        Lepas
                      </Tombol>
                    </>
                  ) : null}
                </div>
              </div>
              {unggahan ? null : (
                <div>
                  <h2 className="text-lg tracking-normal">Foto sebagai latar kertas</h2>
                  <p className="mt-1.5 mb-3 text-[15px] leading-snug text-arang">
                    Menggantikan warna dan pola. Bentuk dan tulisannya tetap.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <PilihBerkas accept="image/*" hasil={(latar) => ubah({ latar })}>
                      <ImageUp />
                      Pilih foto
                    </PilihBerkas>
                    {k.latar ? (
                      <Tombol ragam="polos" ukuran="kecil" onClick={() => ubah({ latar: undefined })}>
                        <X />
                        Lepas
                      </Tombol>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
        <div
          role="tablist"
          aria-label="Bagian frame"
          className="flex border-t-2 border-abu md:order-1 md:border-t-0 md:border-b-2 md:px-3"
        >
          {TAB.map(({ id: t, nama, Ikon }) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "relative grid flex-1 justify-items-center gap-0.5 pt-2.5 pb-2 text-[13px] font-bold transition-colors md:py-3.5",
                tab === t ? "text-tinta" : "text-arang/75 hover:text-tinta",
              )}
            >
              <Ikon className="size-6" strokeWidth={tab === t ? 2.6 : 2} />
              {nama}
              {tab === t ? (
                <span className="absolute inset-x-3 -top-0.5 h-1 bg-tinta md:top-auto md:-bottom-0.5" />
              ) : null}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
