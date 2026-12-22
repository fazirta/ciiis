import type { Metadata } from "next";
import Link from "next/link";
import { Gambar } from "@/components/gambar";
import { Kontak } from "@/components/situs/bacaan";
import { Kaki } from "@/components/situs/kaki";
import { Kepala } from "@/components/situs/kepala";
import { DaftarTanya, type Tanya } from "@/components/situs/tanya";
import { MAKS_STRIP } from "@/lib/acara";
import { K } from "@/lib/seni/dasar";
import { orang } from "@/lib/seni/orang";

export const metadata: Metadata = {
  title: "Bantuan",
  description: "Kamera nggak nyala, foto nggak ketemu, atau hasil cetak kepotong? Cek caranya di sini.",
};

const PANIK =
  orang({
    x: 46,
    y: 74,
    s: 0.96,
    gaya: "kuncir",
    aks: "#DB1514",
    baju: "#0090FF",
    kulit: K.c,
    muka: "syok",
  }) +
  orang({
    x: 154,
    y: 76,
    s: 0.96,
    gaya: "topi",
    aks: "#1E8A5A",
    baju: "#F4F1EA",
    kulit: K.a,
    muka: "lemes",
  }) +
  orang({
    x: 100,
    y: 68,
    s: 1.04,
    gaya: "keriting",
    baju: "#141414",
    kulit: K.d,
    muka: "meringis",
    kacamata: true,
  });

const TOPIK: { id: string; judul: string; isi: Tanya[] }[] = [
  {
    id: "kamera",
    judul: "Kamera",
    isi: [
      {
        tanya: "Kamera nggak nyala pas dibuka dari Instagram atau TikTok",
        jawab: (
          <p>
            Browser bawaan Instagram dan TikTok sering memblokir kamera. Klik titik tiga di pojok, lalu pilih
            buka di browser. Kalau nggak ada pilihannya, salin linknya dan buka di Chrome atau Safari.
          </p>
        ),
      },
      {
        tanya: "Nggak sengaja nolak izin kamera",
        jawab: (
          <dl>
            <dt>iPhone, Safari</dt>
            <dd>
              Klik ikon menu di kolom alamat, buka Pengaturan Situs Web, lalu ubah Kamera jadi Izinkan.
              Setelah itu refresh halamannya.
            </dd>
            <dt>iPhone, Chrome</dt>
            <dd>Buka Pengaturan iPhone, cari Chrome di daftar aplikasi, lalu nyalakan Kamera.</dd>
            <dt>Android, Chrome</dt>
            <dd>Klik ikon di kiri kolom alamat, buka Izin, lalu nyalakan Kamera.</dd>
            <dt>Laptop</dt>
            <dd>Klik ikon di kiri kolom alamat, izinkan kamera, lalu refresh halamannya.</dd>
          </dl>
        ),
      },
      {
        tanya: "Kamera lagi dipakai aplikasi lain",
        jawab: (
          <p>
            Tutup dulu aplikasi yang lagi pakai kamera, misalnya WhatsApp, Zoom, atau Google Meet. Habis itu
            klik Coba lagi.
          </p>
        ),
      },
      {
        tanya: "Fotonya gelap atau burem",
        jawab: (
          <p>Coba lap dulu lensa kameranya. Kalau masih gelap, nyalakan Flash layar di pengaturan kamera.</p>
        ),
      },
      {
        tanya: "Suara arahan posenya nggak kedengeran",
        jawab: (
          <p>
            Pastikan HP kamu nggak lagi silent. Kalau masih nggak ada suaranya, cek Suara hitung mundur dan
            Suara arahan pose di pengaturan kamera.
          </p>
        ),
      },
      {
        tanya: "Bisa pakai foto dari galeri?",
        jawab: (
          <p>
            Bisa. Klik Pilih dari galeri di <Link href="/foto">halaman foto</Link>. Frame, filter, dan
            stikernya sama aja.
          </p>
        ),
      },
    ],
  },
  {
    id: "simpan",
    judul: "Simpan foto",
    isi: [
      {
        tanya: "Udah disimpan tapi nggak ada di galeri",
        jawab: (
          <p>
            Di iPhone, klik Simpan atau bagikan, lalu pilih Simpan Gambar. Kalau tadi kamu pilih Simpan
            sebagai file, fotonya ada di aplikasi File, folder Unduhan. Di Android, cek folder Download di
            galeri.
          </p>
        ),
      },
      {
        tanya: "Halamannya ketutup pas lagi edit",
        jawab: (
          <p>
            Buka lagi <Link href="/foto">halaman foto</Link>. Foto terakhir kamu masih ada di bagian atas,
            tinggal klik Lanjut edit. Kalau udah pernah disimpan, fotonya juga ada di{" "}
            <Link href="/riwayat">Fotoku</Link>.
          </p>
        ),
      },
      {
        tanya: "Fotoku kosong, padahal kemarin ada",
        jawab: (
          <p>
            Isi Fotoku cuma tersimpan di browser yang kamu pakai waktu itu. Kalau kamu ganti HP, ganti
            browser, atau waktu itu pakai mode incognito, fotonya nggak bakal ada. Safari juga otomatis
            menghapus data web yang nggak dibuka selama 7 hari. Biar aman, simpan fotonya ke galeri.
          </p>
        ),
      },
      {
        tanya: "Videonya gagal dibuat",
        jawab: (
          <p>
            Update dulu Chrome atau Safari kamu ke versi terbaru. Kalau masih gagal, coba tutup aplikasi lain
            yang lagi jalan.
          </p>
        ),
      },
      {
        tanya: "Mau hapus logo ciiis di bawah foto",
        jawab: <p>Pas lagi edit, buka Tulisan dan matikan Logo ciiis.</p>,
      },
    ],
  },
  {
    id: "cetak",
    judul: "Cetak foto",
    isi: [
      {
        tanya: "Buat dicetak pilih ukuran apa?",
        jawab: (
          <p>
            Pas mau simpan, pilih Cetak. Hasilnya satu lembar 4R isi dua strip. Contoh chat ke tempat cetaknya
            ada di halaman <Link href="/photobox-online">cara cetak foto</Link>.
          </p>
        ),
      },
      {
        tanya: "Pinggir fotonya kepotong",
        jawab: (
          <p>
            Mesin cetak foto biasanya memperbesar gambar sedikit biar nggak ada pinggiran putih. Minta dicetak
            ukuran asli, atau pilih yang ada pinggiran putihnya.
          </p>
        ),
      },
    ],
  },
  {
    id: "sebelahan",
    judul: "Sebelahan",
    isi: [
      {
        tanya: "Linknya nggak bisa dibuka",
        jawab: (
          <p>
            Bisa jadi udah lewat 24 jam, atau linknya kepotong pas disalin. Link yang lengkap ada tanda # di
            tengahnya. Minta dia kirim ulang aja.
          </p>
        ),
      },
      {
        tanya: "Salah kirim link ke orang lain",
        jawab: (
          <p>
            Buka <Link href="/riwayat">Fotoku</Link>, klik linknya, lalu pilih Hapus foto dari server. Habis
            itu linknya nggak bisa dibuka lagi.
          </p>
        ),
      },
      {
        tanya: "Dia udah foto tapi di HP aku belum muncul",
        jawab: (
          <p>Tunggu sebentar, nanti muncul sendiri selama halamannya dibuka. Kalau lama, coba refresh.</p>
        ),
      },
    ],
  },
  {
    id: "hajatan",
    judul: "Hajatan",
    isi: [
      {
        tanya: "Link adminnya hilang",
        jawab: (
          <p>
            Buka <Link href="/riwayat">Fotoku</Link> dari HP atau laptop yang kamu pakai pas bikin acara,
            linknya masih ada di sana. Kalau udah ganti HP, kami nggak bisa bantu karena linknya nggak kami
            simpan.
          </p>
        ),
      },
      {
        tanya: "QR-nya susah di-scan",
        jawab: (
          <p>
            Cetak pakai ukuran asli, jangan diperkecil. Kalau bisa pakai kertas doff, soalnya kertas glossy
            suka silau kena lampu. Bisa juga share linknya ke grup WhatsApp.
          </p>
        ),
      },
      {
        tanya: "Foto baru nggak muncul di layar besar",
        jawab: (
          <p>
            Cek koneksi internet laptopnya dan pastikan tab layar besarnya nggak ketutup jendela lain. Foto
            baru biasanya muncul dalam 10 detik.
          </p>
        ),
      },
      {
        tanya: "Albumnya penuh",
        jawab: (
          <p>
            Satu acara maksimal {MAKS_STRIP} strip. Hapus foto yang dobel dari halaman admin, atau bikin acara
            baru.
          </p>
        ),
      },
    ],
  },
];

export default function Page() {
  return (
    <>
      <Kepala />
      <main>
        <section className="relative overflow-hidden bg-kuning">
          <div className="mx-auto grid max-w-360 px-5 pt-10 md:min-h-110 md:grid-cols-[1.1fr_1fr] md:px-10 md:pt-16">
            <div className="md:pb-16">
              <h1 className="text-[17vw] md:text-[min(8.4vw,124px)]">Butuh bantuan?</h1>
              <nav aria-label="Topik bantuan" className="mt-7 flex flex-wrap gap-2 md:mt-10">
                {TOPIK.map((t) => (
                  <a
                    key={t.id}
                    href={`#${t.id}`}
                    className="rounded-full bg-tinta px-4 py-2 font-bold text-white hover:bg-black md:px-5 md:py-2.5"
                  >
                    {t.judul}
                  </a>
                ))}
              </nav>
            </div>
            <Gambar
              kotak="0 -7 200 125"
              isi={PANIK}
              className="hidup mt-8 h-auto w-full max-w-100 justify-self-end md:mt-0 md:max-w-none md:self-end"
            />
          </div>
        </section>

        <div className="mx-auto max-w-360 px-5 pb-20 md:px-10 md:pb-34">
          {TOPIK.map((t) => (
            <section
              key={t.id}
              id={t.id}
              className="grid gap-6 pt-16 md:grid-cols-[1fr_1.9fr] md:gap-16 md:pt-26 [&_dd]:mb-3 [&_dt]:font-bold [&_dt]:text-tinta"
            >
              <h2 className="text-[11vw] md:text-[min(4.4vw,64px)]">{t.judul}</h2>
              <DaftarTanya isi={t.isi} />
            </section>
          ))}
          <div className="mt-16 text-lg [&_a]:font-bold [&_a]:underline [&_a]:underline-offset-4">
            <Kontak
              awal="Masih ada masalah? Email ke"
              akhir=", sebutkan juga HP dan browser yang kamu pakai."
            />
          </div>
        </div>
      </main>
      <Kaki />
    </>
  );
}
