"use client";

import { ChevronDown, Download, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AdeganSvg, Logo } from "@/components/gambar";
import { kabari } from "@/components/ui/kabar";
import { Lembar } from "@/components/ui/lembar";
import { Tombol } from "@/components/ui/tombol";
import { warnaAcara, type Acara, type StripAcara } from "@/lib/acara";
import { FRAME } from "@/lib/frame";
import { ambilGambar, kirimanKu, tarikKiriman } from "@/lib/hajatan";
import { pesanGalat } from "@/lib/minta";
import { DAFTAR_NASKAH, NASKAH, type IdNaskah } from "@/lib/naskah";
import { dalamAplikasi } from "@/lib/peramban";
import { useSesi } from "@/lib/sesi";
import { unduhBerkas } from "@/lib/unduh";
import { DaftarStrip } from "./kartu-strip";
import { StripContoh } from "./strip-contoh";
import { useAlbum } from "./use-album";

const diam = () => () => {};

function PilihGaya({
  nilai,
  ubah,
  tutup,
}: {
  nilai: IdNaskah | null;
  ubah: (n: IdNaskah | null) => void;
  tutup: () => void;
}) {
  const pilih = (n: IdNaskah | null) => {
    ubah(n);
    tutup();
  };
  return (
    <Lembar buka tutup={tutup} judul="Mau gaya apa?" lebar="lapang">
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4">
        {DAFTAR_NASKAH.map((n) => (
          <li key={n.id}>
            <button
              type="button"
              aria-pressed={n.id === nilai}
              onClick={() => pilih(n.id)}
              className="group block w-full rounded-sm text-left"
            >
              <span className="block outline-4 outline-transparent group-aria-pressed:outline-kuning">
                <AdeganSvg
                  w={176}
                  h={124}
                  geng={n.geng}
                  pose={n.adegan[1].pose}
                  bg={n.adegan[1].latar}
                  prop={n.adegan[1].prop}
                />
              </span>
              <span className="mt-2 block leading-tight font-bold group-hover:underline">{n.nama}</span>
            </button>
          </li>
        ))}
      </ul>
      <Tombol ragam="redup" ukuran="besar" className="mt-6 w-full" onClick={() => pilih(null)}>
        Gaya bebas, tanpa aba-aba
      </Tombol>
    </Lembar>
  );
}

export function HalamanTamu({ acara }: { acara: Acara }) {
  const router = useRouter();
  const f = FRAME[acara.frame];
  const w = warnaAcara(acara);
  const [naskah, setNaskah] = useState<IdNaskah | null>(f.naskah);
  const [gaya, setGaya] = useState(false);
  const [buka, setBuka] = useState<StripAcara>();
  const [sibuk, setSibuk] = useState(false);
  const { strip, galat, setStrip } = useAlbum(acara.id, undefined, 30_000, acara.albumTamu);
  const terkunci = useSyncExternalStore(
    diam,
    () => !!dalamAplikasi(),
    () => false,
  );
  const adaAlbum = !!strip?.length;
  useEffect(() => {
    if (adaAlbum && location.hash === "#album") document.getElementById("album")?.scrollIntoView();
  }, [adaAlbum]);
  const punyaku = strip ? kirimanKu(acara.id) : [];
  const milik = (s: StripAcara) => punyaku.find((k) => k.strip === s.id);

  const mulai = () => {
    useSesi.getState().mulaiBaru({
      frame: acara.frame,
      kustom: null,
      warna: { [acara.frame]: acara.warna },
      isian: { [acara.frame]: acara.isian },
      tanda: true,
      naskah,
      acara: { id: acara.id, nama: acara.nama },
    });
    router.push("/foto/kamera");
  };
  const unduh = async (s: StripAcara) => {
    setSibuk(true);
    try {
      await unduhBerkas([await ambilGambar(s)], "ciiis.zip");
    } catch {
      kabari("Gambarnya gagal diambil. Coba lagi, ya.");
    } finally {
      setSibuk(false);
    }
  };
  const tarik = async (s: StripAcara) => {
    const k = milik(s);
    if (!k) return;
    try {
      await tarikKiriman(k);
      setStrip((x) => x?.filter((y) => y.id !== s.id));
      setBuka(undefined);
      kabari("Stripmu sudah keluar dari album.");
    } catch (e) {
      kabari(pesanGalat(e));
    }
  };

  return (
    <main style={{ background: w.teks, color: w.kertas }} className="min-h-svh">
      <section className="mx-auto flex h-svh max-h-230 min-h-140 max-w-280 flex-col items-center overflow-hidden px-5 pt-[calc(18px+env(safe-area-inset-top))] pb-[max(20px,env(safe-area-inset-bottom))] text-center md:grid md:grid-cols-[1fr_auto] md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-[7vw] md:text-left">
        <Link
          href="/"
          aria-label="Ciiis, ke beranda"
          className="rounded-sm p-1 md:self-start md:justify-self-start"
        >
          <Logo muka={w.teks} className="h-8 md:h-10" />
        </Link>
        <div className="mt-4 md:mt-0">
          <h1 className="text-[min(13vw,60px)] break-words md:text-[min(7vw,104px)]">{acara.nama}</h1>
          {acara.keterangan ? (
            <p className="mt-2 text-[17px] leading-snug font-semibold md:mt-4 md:text-2xl">
              {acara.keterangan}
            </p>
          ) : null}
        </div>
        <div className="my-4 grid min-h-0 flex-1 grid-rows-1 place-items-center self-stretch md:col-start-2 md:row-span-4 md:row-start-1 md:my-0 md:justify-self-end">
          <StripContoh
            acara={acara}
            className="h-[96%] max-w-full rotate-2 drop-shadow-[0_14px_24px_rgb(0_0_0/.28)] md:h-[84svh]"
          />
        </div>
        <div className="grid w-full max-w-90 gap-2 md:mt-8 md:max-w-100">
          <button
            type="button"
            onClick={mulai}
            style={{ background: w.kertas, color: w.teks }}
            className="relative h-15 rounded-full text-xl font-bold transition-[scale] duration-150 ease-keluar active:scale-97"
          >
            Mulai foto
          </button>
          <button
            type="button"
            onClick={() => setGaya(true)}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full font-bold hover:bg-current/10"
          >
            Gayanya: {naskah ? NASKAH[naskah].nama : "bebas"}
            <ChevronDown className="size-5" strokeWidth={2.6} />
          </button>
          {terkunci ? (
            <p className="text-sm font-semibold">
              Kamera sering dikunci di sini. Buka di Chrome atau Safari, ya.
            </p>
          ) : null}
          {acara.terbuka ? null : (
            <p className="text-sm font-semibold">
              Albumnya sudah ditutup tuan rumah. Kamu masih bisa foto dan menyimpannya sendiri.
            </p>
          )}
        </div>
      </section>

      {acara.albumTamu && (strip?.length || galat) ? (
        <section id="album" className="mx-auto max-w-360 px-5 pt-8 pb-16 md:px-10 md:pt-16">
          <h2 className="text-[11vw] md:text-6xl">Sudah {strip?.length ?? 0} yang foto</h2>
          {galat ? <p className="mt-3 font-semibold">{galat}</p> : null}
          {strip ? (
            <DaftarStrip
              strip={strip}
              pilih={setBuka}
              tanda={(s) => (milik(s) ? "Punyamu" : null)}
              className="mt-6 md:mt-10"
            />
          ) : null}
        </section>
      ) : null}

      <footer className="px-5 pb-[calc(28px+env(safe-area-inset-bottom))] text-center text-[15px] font-semibold">
        <Link href="/hajatan" className="underline underline-offset-4">
          Bikin beginian buat acaramu
        </Link>
        <span className="mx-3" />
        <Link href="/privasi" className="underline underline-offset-4">
          Soal privasi
        </Link>
      </footer>

      {gaya ? <PilihGaya nilai={naskah} ubah={setNaskah} tutup={() => setGaya(false)} /> : null}
      {buka ? (
        <Lembar
          buka
          tutup={() => setBuka(undefined)}
          judul={buka.nama || "Tanpa nama"}
          keterangan={buka.ucapan}
        >
          <div className="flex h-[54svh] items-center justify-center rounded-md bg-abu p-4">
            <img
              src={buka.besar}
              alt={`Strip dari ${buka.nama || "tamu"}`}
              className="max-h-full max-w-full object-contain"
            />
          </div>
          <div className="mt-4 flex gap-2">
            <Tombol className="flex-1" sibuk={sibuk} onClick={() => void unduh(buka)}>
              <Download />
              Simpan
            </Tombol>
            {milik(buka) ? (
              <Tombol ragam="redup" className="flex-1" onClick={() => void tarik(buka)}>
                <Trash2 />
                Tarik dari album
              </Tombol>
            ) : null}
          </div>
        </Lembar>
      ) : null}
    </main>
  );
}
