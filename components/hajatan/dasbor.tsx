"use client";

import { Copy, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/gambar";
import { Sakelar } from "@/components/ui/isian";
import { kabari } from "@/components/ui/kabar";
import { kelasTombol, Tautan, Tombol } from "@/components/ui/tombol";
import { HARI_ACARA, warnaAcara, type Acara } from "@/lib/acara";
import { salinTautan } from "@/lib/bagikan";
import { tanggalPanjang } from "@/lib/frame";
import { ambilAcara, hapusAcara, ubahAcara } from "@/lib/hajatan";
import { GagalMinta, pesanGalat } from "@/lib/minta";
import { daftarTautan, hapusTautan, simpanTautan } from "@/lib/simpanan";
import { FormulirAcara } from "./formulir";
import { LayarBesar } from "./layar-besar";
import { TabAlbum } from "./tab-album";
import { TabKartu } from "./tab-kartu";
import { useAlbum } from "./use-album";

const TAB = [
  { id: "album", nama: "Album" },
  { id: "kartu", nama: "Kartu QR" },
  { id: "layar", nama: "Layar besar" },
  { id: "frame", nama: "Frame" },
  { id: "atur", nama: "Pengaturan" },
] as const;
type IdTab = (typeof TAB)[number]["id"];

export function Dasbor({ id }: { id: string }) {
  const router = useRouter();
  const [kunci, setKunci] = useState("");
  const [acara, setAcara] = useState<Acara>();
  const [layar, setLayar] = useState("");
  const [galat, setGalat] = useState("");
  const [pilihTab, setTab] = useState<IdTab>();
  const [yakin, setYakin] = useState(false);
  const { strip, setStrip } = useAlbum(id, kunci, 12_000, !!acara);

  useEffect(() => {
    let batal = false;
    const muat = async () => {
      const simpanan = (await daftarTautan()).find((t) => t.kunci === id);
      const k = location.hash.slice(1) || simpanan?.alamat.split("#")[1] || "";
      if (!k) throw new GagalMinta(403, "Tautan pengelolanya terpotong. Buka yang lengkap, ya.");
      const r = await ambilAcara(id, k);
      if (batal) return;
      if (!location.hash) history.replaceState(null, "", `#${k}`);
      setKunci(k);
      setAcara(r.acara);
      setLayar(r.layar);
      void simpanTautan({
        kunci: id,
        jenis: "hajatan",
        nama: r.acara.nama,
        alamat: `/h/${id}/kelola#${k}`,
        dibuat: r.acara.dibuat,
        habis: r.acara.habis,
      });
    };
    muat().catch((e) => {
      if (!batal) setGalat(pesanGalat(e));
    });
    return () => {
      batal = true;
    };
  }, [id]);

  if (galat)
    return (
      <main className="fixed inset-0 grid place-content-center justify-items-center bg-abu px-6 text-center">
        <h1 className="text-4xl md:text-5xl">Halamannya tidak terbuka.</h1>
        <p className="mt-3 max-w-96 text-arang">{galat}</p>
        <Tautan href="/hajatan" ukuran="besar" className="mt-6">
          Ke halaman Hajatan
        </Tautan>
      </main>
    );
  if (!acara || !strip)
    return (
      <main className="fixed inset-0 grid place-content-center bg-abu">
        <p className="animate-pulse font-bold">Membuka album acaramu</p>
      </main>
    );

  const w = warnaAcara(acara);
  const tab = pilihTab ?? (strip.length ? "album" : "kartu");
  const tamu = `${location.origin}/h/${id}`;
  const alamatLayar = `/h/${id}/layar#${layar}`;
  const hitungan = `${strip.length} strip, ${strip.filter((s) => s.ucapan).length} ucapan`;
  const ubah = async (patch: Partial<Pick<Acara, "terbuka" | "albumTamu">>) => {
    const lama = acara;
    setAcara({ ...acara, ...patch });
    try {
      setAcara(await ubahAcara(id, kunci, patch));
    } catch (e) {
      setAcara(lama);
      kabari(pesanGalat(e));
    }
  };
  const hapus = async () => {
    try {
      await hapusAcara(id, kunci);
      await hapusTautan(id);
      kabari("Acaranya sudah dihapus dari server.");
      router.push("/hajatan");
    } catch (e) {
      kabari(pesanGalat(e));
    }
  };

  return (
    <div className="min-h-svh md:grid md:grid-cols-[300px_minmax(0,1fr)]">
      <header
        style={{ background: w.kertas, color: w.teks }}
        className="pt-[env(safe-area-inset-top)] md:sticky md:top-0 md:flex md:h-svh md:flex-col md:pb-8"
      >
        <div className="px-5 pt-4 md:px-7 md:pt-7">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" aria-label="Ciiis, ke beranda" className="inline-block rounded-sm">
              <Logo muka={w.kertas} className="h-7 md:h-9" />
            </Link>
            <p className="text-[15px] font-bold md:hidden">{hitungan}</p>
          </div>
          <h1 className="mt-4 text-[10vw] break-words md:mt-10 md:text-[40px]">{acara.nama}</h1>
          {acara.keterangan ? <p className="mt-1.5 font-semibold">{acara.keterangan}</p> : null}
          <p className="mt-4 hidden text-lg font-bold md:block">{hitungan}</p>
        </div>
        <nav
          aria-label="Halaman pengelola"
          className="mt-4 flex [scrollbar-width:none] gap-1 overflow-x-auto px-3 pb-3 md:mt-8 md:grid md:overflow-visible md:px-3 md:pb-0"
        >
          {TAB.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={t.id === tab ? "page" : undefined}
              onClick={() => {
                setTab(t.id);
                scrollTo({ top: 0 });
              }}
              className="shrink-0 rounded-full px-4 py-2 text-left font-bold whitespace-nowrap transition-colors hover:bg-current/10 md:py-2.5 md:text-lg"
              style={t.id === tab ? { background: w.teks, color: w.kertas } : undefined}
            >
              {t.nama}
            </button>
          ))}
        </nav>
        <p className="mt-auto hidden px-7 text-[15px] leading-snug font-semibold md:block">
          Semuanya hilang sendiri {tanggalPanjang(new Date(acara.habis))}. Unduh sebelum itu.
        </p>
      </header>

      <main className="min-w-0 pb-20">
        {tab === "frame" ? (
          <div className="md:pl-10">
            <FormulirAcara
              awal={acara}
              tombol="Simpan perubahan"
              kirim={async (d) => {
                setAcara(await ubahAcara(id, kunci, d));
                kabari("Tersimpan. Berlaku buat foto berikutnya.");
              }}
            />
          </div>
        ) : (
          <div className="px-5 pt-7 md:px-10 md:pt-10">
            {tab === "album" ? (
              <TabAlbum
                acara={acara}
                kunci={kunci}
                strip={strip}
                setStrip={setStrip}
                keKartu={() => setTab("kartu")}
              />
            ) : null}
            {tab === "kartu" ? <TabKartu acara={acara} tautan={tamu} /> : null}
            {tab === "layar" ? (
              <div className="grid max-w-260 gap-7">
                <div className="aspect-video w-full overflow-hidden shadow-[0_10px_26px_rgb(20_20_20/.18)]">
                  <LayarBesar acara={acara} strip={strip.filter((s) => !s.sembunyi)} tautan={tamu} />
                </div>
                <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-start">
                  <div>
                    <h2 className="text-3xl md:text-4xl">Pasang di TV atau proyektor</h2>
                    <p className="mt-2 max-w-130 text-arang">
                      Buka di laptop yang tersambung ke layar, lalu tekan “Layar penuh”. Strip baru muncul
                      sendiri paling lama sepuluh detik setelah dikirim tamu.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={alamatLayar}
                      target="_blank"
                      rel="noreferrer"
                      className={kelasTombol({ ragam: "kuning" })}
                    >
                      <ExternalLink />
                      Buka layar besar
                    </a>
                    <Tombol
                      ragam="garis"
                      onClick={() => void salinTautan(`${location.origin}${alamatLayar}`)}
                    >
                      <Copy />
                      Salin tautannya
                    </Tombol>
                  </div>
                </div>
              </div>
            ) : null}
            {tab === "atur" ? (
              <div className="max-w-150">
                <h2 className="text-3xl md:text-4xl">Pengaturan</h2>
                <div className="mt-4 divide-y-2 divide-abu border-y-2 border-tinta">
                  <Sakelar
                    label="Terima foto baru"
                    keterangan="Matikan kalau acaranya sudah selesai. Yang sudah masuk tetap ada."
                    aktif={acara.terbuka}
                    ubah={(terbuka) => void ubah({ terbuka })}
                  />
                  <Sakelar
                    label="Tamu bisa melihat album"
                    keterangan="Kalau dimatikan, cuma kamu dan layar besar yang bisa melihat isinya."
                    aktif={acara.albumTamu}
                    ubah={(albumTamu) => void ubah({ albumTamu })}
                  />
                </div>
                <h3 className="mt-10 text-2xl">Tautan pengelola</h3>
                <p className="mt-2 text-arang">
                  Ini satu-satunya kunci halaman ini, tidak ada kata sandi yang bisa dipulihkan. Simpan di
                  catatanmu, dan jangan dikirim ke tamu karena pemegangnya bisa menghapus album.
                </p>
                <Tombol ragam="garis" className="mt-4" onClick={() => void salinTautan(location.href)}>
                  <Copy />
                  Salin tautan pengelola
                </Tombol>
                <h3 className="mt-10 text-2xl">Hapus acara</h3>
                <p className="mt-2 text-arang">
                  Semua strip dan ucapan ikut terhapus dan tidak bisa dikembalikan. Kalau dibiarkan, albumnya
                  hilang sendiri setelah {HARI_ACARA} hari, yaitu {tanggalPanjang(new Date(acara.habis))}.
                </p>
                <div className="mt-4 flex gap-2">
                  {yakin ? (
                    <>
                      <Tombol className="bg-merah hover:bg-merah-tua" onClick={() => void hapus()}>
                        Ya, hapus acaranya
                      </Tombol>
                      <Tombol ragam="redup" onClick={() => setYakin(false)}>
                        Batal
                      </Tombol>
                    </>
                  ) : (
                    <Tombol ragam="garis" onClick={() => setYakin(true)}>
                      Hapus acara ini
                    </Tombol>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
}
