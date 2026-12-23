"use client";

import { Copy, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Gambar, Logo } from "@/components/gambar";
import { kabari } from "@/components/ui/kabar";
import { kelasTombol, Tautan, Tombol } from "@/components/ui/tombol";
import { bagikanTautan, salinTautan, tautanWa } from "@/lib/bagikan";
import { tanggalPanjang } from "@/lib/frame";
import { GagalMinta, pesanGalat } from "@/lib/minta";
import { SAMBUNG } from "@/lib/naskah";
import { catatPeran, lupakanPeran, peranDi } from "@/lib/peran";
import {
  bacaSambungan,
  balasSambungan,
  cekSambungan,
  hapusSambungan,
  type Bagian,
  type Sambungan as Isi,
} from "@/lib/sebelahan";
import { isiOrang } from "@/lib/seni/orang";
import { useSesi } from "@/lib/sesi";
import { hapusTautan, simpanTautan } from "@/lib/simpanan";
import { AmbilBagian } from "./ambil-bagian";
import { rancanganSambung, StripSambung } from "./strip-sambung";

const JEDA = 7000;
const jam = (habis: number) => Math.max(1, Math.round((habis - Date.now()) / 3_600_000));

function Hilang({ pesan }: { pesan: string }) {
  return (
    <main className="fixed inset-0 grid place-content-center justify-items-center bg-abu px-6 text-center">
      <Gambar
        kotak="-60 -62 120 92"
        isi={isiOrang({ gaya: "pendek", baju: "#0090FF", muka: "lemes" })}
        className="hidup h-32 w-auto"
      />
      <h1 className="mt-2 text-4xl md:text-5xl">Foto nggak ditemukan</h1>
      <p className="mt-3 max-w-96 text-arang">{pesan}</p>
      <Tautan href="/sebelahan" ukuran="besar" className="mt-6">
        Buat baru
      </Tautan>
    </main>
  );
}

export function Sambungan({ kode }: { kode: string }) {
  const router = useRouter();
  const [kunci, setKunci] = useState("");
  const [isi, setIsi] = useState<Isi>();
  const [galat, setGalat] = useState("");
  const [peran, setPeran] = useState<0 | 1 | null>(null);
  const [kamera, setKamera] = useState(false);
  const [baru, setBaru] = useState(false);
  const [yakin, setYakin] = useState(false);

  const muat = useCallback(async () => {
    const k = decodeURIComponent(location.hash.slice(1));
    if (!k) {
      setGalat("Linknya nggak lengkap. Minta dikirim ulang ya.");
      return;
    }
    try {
      const hasil = await bacaSambungan(kode, k);
      setKunci(k);
      setPeran(peranDi(kode));
      setIsi(hasil);
      if (!hasil.a) setGalat("Foto dari dia belum masuk. Minta dia kirim ulang ya.");
    } catch (e) {
      setGalat(
        e instanceof GagalMinta ? e.message : "Linknya salah atau nggak lengkap. Minta dikirim ulang ya.",
      );
      lupakanPeran(kode);
      void hapusTautan(kode);
    }
  }, [kode]);

  useEffect(() => void Promise.resolve().then(muat), [muat]);

  const menunggu = !!isi?.a && !isi.b && peran === 0;
  useEffect(() => {
    if (!menunggu) return;
    const cek = async () => {
      if (document.visibilityState !== "visible") return;
      const r = await cekSambungan(kode, kunci).catch(() => null);
      if (!r?.b) return;
      await muat();
      setBaru(true);
    };
    const t = setInterval(() => void cek(), JEDA);
    const lihat = () => void cek();
    document.addEventListener("visibilitychange", lihat);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", lihat);
    };
  }, [kode, kunci, menunggu, muat]);

  if (galat) return <Hilang pesan={galat} />;
  if (!isi?.a || !isi.sambung)
    return (
      <main className="fixed inset-0 grid place-content-center bg-abu">
        <p className="animate-pulse font-bold">Membuka foto</p>
      </main>
    );

  const { a, b, sambung } = isi;
  const pertama = a.nama || "Temen kamu";
  const tautan = () => `${location.origin}/s/${kode}#${kunci}`;
  const teks = b ? "Fotonya udah jadi nih, buka di sini ya" : "Aku udah foto nih, sekarang giliran kamu ya";

  if (kamera)
    return (
      <AmbilBagian
        sambung={sambung}
        sisi={1}
        lawan={a}
        namaAwal={b?.nama}
        tutup={() => setKamera(false)}
        kirim={async (bagian: Bagian, maju) => {
          await balasSambungan(kode, kunci, sambung, bagian, maju);
          catatPeran(kode, 1);
          void simpanTautan({
            kunci: kode,
            jenis: "sebelahan",
            nama: `Foto sama ${pertama}`,
            alamat: `/s/${kode}#${kunci}`,
            dibuat: Date.now(),
            habis: isi.habis,
          });
          setPeran(1);
          setIsi({ ...isi, b: bagian });
          setBaru(true);
          setKamera(false);
        }}
      />
    );

  const hapus = async () => {
    try {
      await hapusSambungan(kode, kunci);
      lupakanPeran(kode);
      void hapusTautan(kode);
      setGalat("Fotonya udah dihapus dan linknya nggak bisa dibuka lagi.");
    } catch (e) {
      kabari(pesanGalat(e));
    }
  };
  const hias = () => {
    if (!b) return;
    useSesi.getState().mulaiBaru(rancanganSambung(a, b, tanggalPanjang()));
    router.push("/foto/hasil");
  };

  return (
    <main className="fixed inset-0 grid grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-abu md:grid-cols-[minmax(0,1fr)_440px] md:grid-rows-[auto_minmax(0,1fr)]">
      <header className="flex h-14 items-center px-5 md:col-span-2 md:h-18 md:px-10">
        <Logo className="h-8 md:h-10" />
        <p className="ml-auto text-sm font-semibold text-arang">Link berakhir {jam(isi.habis)} jam lagi</p>
      </header>
      <StripSambung
        sambung={sambung}
        a={a}
        b={b}
        tanggal={tanggalPanjang()}
        mencetak={baru && !!b}
        className="mx-4 my-4 md:m-10"
      />
      <section className="flex flex-col gap-3 bg-white px-5 pt-6 pb-[max(20px,env(safe-area-inset-bottom))] md:justify-center md:px-9">
        {b ? (
          <>
            <h1 className="text-[34px] md:text-5xl">Fotonya udah jadi!</h1>
            <p className="text-arang">Simpan sekarang ya, linknya cuma berlaku 24 jam.</p>
            <Tombol ragam="kuning" ukuran="besar" className="mt-2" onClick={hias}>
              Edit dan simpan
            </Tombol>
            <Tombol ragam="garis" ukuran="besar" onClick={() => void bagikanTautan(teks, tautan())}>
              <Send />
              {peran === 1 ? `Kabari ${pertama}` : "Kirim link"}
            </Tombol>
            {peran === 1 ? (
              <Tombol ragam="polos" ukuran="kecil" onClick={() => setKamera(true)}>
                Foto ulang
              </Tombol>
            ) : null}
          </>
        ) : peran === 0 ? (
          <>
            <h1 className="text-[34px] md:text-5xl">Sekarang giliran dia</h1>
            <p className="text-arang">
              Kirim link ini ke dia. Kalau dia udah selesai foto, hasilnya muncul di sini.
            </p>
            <a
              href={tautanWa(teks, tautan())}
              target="_blank"
              rel="noreferrer"
              className={kelasTombol({ ragam: "kuning", ukuran: "besar" }, "mt-2")}
            >
              <Send />
              Kirim lewat WhatsApp
            </a>
            <div className="flex gap-2.5">
              <Tombol ragam="garis" className="flex-1" onClick={() => void bagikanTautan(teks, tautan())}>
                Aplikasi lain
              </Tombol>
              <Tombol ragam="garis" className="flex-1" onClick={() => void salinTautan(tautan())}>
                <Copy />
                Salin link
              </Tombol>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-[34px] md:text-5xl">{pertama} udah foto, sekarang giliran kamu</h1>
            <p className="text-arang">
              Temanya {SAMBUNG[sambung].nama}, fotonya 4 kali. Cuma yang punya link ini yang bisa lihat
              hasilnya.
            </p>
            <Tombol ragam="kuning" ukuran="besar" className="mt-2" onClick={() => setKamera(true)}>
              Mulai foto
            </Tombol>
          </>
        )}
        {peran === null ? null : yakin ? (
          <div className="mt-1 flex items-center gap-2">
            <Tombol ukuran="kecil" className="bg-merah hover:bg-merah-tua" onClick={() => void hapus()}>
              Ya, hapus
            </Tombol>
            <Tombol ragam="redup" ukuran="kecil" onClick={() => setYakin(false)}>
              Batal
            </Tombol>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setYakin(true)}
            className="mt-1 self-start py-1 text-sm font-bold text-arang underline underline-offset-4"
          >
            Hapus foto dari server
          </button>
        )}
      </section>
    </main>
  );
}
