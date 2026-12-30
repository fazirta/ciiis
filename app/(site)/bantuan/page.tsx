import type { Metadata } from "next";
import Link from "next/link";
import { Drawing } from "@/components/drawing";
import { Contact } from "@/components/site/article";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Faq, type Question } from "@/components/site/faq";
import { MAX_STRIPS } from "@/lib/event";
import { SKIN } from "@/lib/art/base";
import { person } from "@/lib/art/people";

export const metadata: Metadata = {
  title: "Bantuan",
  description: "Kamera nggak nyala, foto nggak ketemu, atau hasil cetak kepotong? Cek caranya di sini.",
  alternates: { canonical: "/bantuan" },
};

const PANICKED =
  person({
    x: 46,
    y: 74,
    s: 0.96,
    style: "ponytail",
    accessory: "#DB1514",
    shirt: "#0090FF",
    skin: SKIN.c,
    expression: "shocked",
  }) +
  person({
    x: 154,
    y: 76,
    s: 0.96,
    style: "cap",
    accessory: "#1E8A5A",
    shirt: "#F4F1EA",
    skin: SKIN.a,
    expression: "tired",
  }) +
  person({
    x: 100,
    y: 68,
    s: 1.04,
    style: "curly",
    shirt: "#141414",
    skin: SKIN.d,
    expression: "grimace",
    glasses: true,
  });

const TOPICS: { id: string; title: string; items: Question[] }[] = [
  {
    id: "kamera",
    title: "Kamera",
    items: [
      {
        question: "Kamera nggak nyala pas dibuka dari Instagram atau TikTok",
        answer: (
          <p>
            Browser bawaan Instagram dan TikTok sering memblokir kamera. Klik titik tiga di pojok, lalu pilih
            buka di browser. Kalau nggak ada pilihannya, salin linknya dan buka di Chrome atau Safari.
          </p>
        ),
      },
      {
        question: "Nggak sengaja nolak izin kamera",
        answer: (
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
        question: "Kamera lagi dipakai aplikasi lain",
        answer: (
          <p>
            Tutup dulu aplikasi yang lagi pakai kamera, misalnya WhatsApp, Zoom, atau Google Meet. Habis itu
            klik Coba lagi.
          </p>
        ),
      },
      {
        question: "Fotonya gelap atau burem",
        answer: (
          <p>Coba lap dulu lensa kameranya. Kalau masih gelap, nyalakan Flash layar di pengaturan kamera.</p>
        ),
      },
      {
        question: "Suara arahan posenya nggak kedengeran",
        answer: (
          <p>
            Pastikan HP kamu nggak lagi silent. Kalau masih nggak ada suaranya, cek Suara hitung mundur dan
            Suara arahan pose di pengaturan kamera.
          </p>
        ),
      },
      {
        question: "Bisa pakai foto dari galeri?",
        answer: (
          <p>
            Bisa. Klik Pilih dari galeri di <Link href="/foto">halaman foto</Link>. Frame, filter, dan
            stikernya sama aja. Foto yang masih di iCloud atau Google Foto munculnya agak lama karena harus
            di-download dulu.
          </p>
        ),
      },
    ],
  },
  {
    id: "simpan",
    title: "Simpan foto",
    items: [
      {
        question: "Udah disimpan tapi nggak ada di galeri",
        answer: (
          <p>
            Di iPhone, klik Simpan atau bagikan, lalu pilih Simpan Gambar. Kalau tadi kamu pilih Simpan
            sebagai file, fotonya ada di aplikasi File, folder Unduhan. Di Android, cek folder Download di
            galeri.
          </p>
        ),
      },
      {
        question: "Halamannya ketutup pas lagi edit",
        answer: (
          <p>
            Buka lagi <Link href="/foto">halaman foto</Link>. Foto terakhir kamu masih ada di bagian atas,
            tinggal klik Lanjut edit. Kalau udah pernah disimpan, fotonya juga ada di{" "}
            <Link href="/riwayat">Fotoku</Link>.
          </p>
        ),
      },
      {
        question: "Fotoku kosong, padahal kemarin ada",
        answer: (
          <p>
            Isi Fotoku cuma tersimpan di browser yang kamu pakai waktu itu. Kalau kamu ganti HP, ganti
            browser, atau waktu itu pakai mode incognito, fotonya nggak bakal ada. Safari juga otomatis
            menghapus data web yang nggak dibuka selama 7 hari. Biar aman, simpan fotonya ke galeri.
          </p>
        ),
      },
      {
        question: "Videonya gagal dibuat",
        answer: (
          <p>
            Update dulu Chrome atau Safari kamu ke versi terbaru. Kalau masih gagal, coba tutup aplikasi lain
            yang lagi jalan.
          </p>
        ),
      },
      {
        question: "Mau hapus logo ciiis di bawah foto",
        answer: <p>Pas lagi edit, buka Tulisan dan matikan Logo ciiis.</p>,
      },
    ],
  },
  {
    id: "cetak",
    title: "Cetak foto",
    items: [
      {
        question: "Buat dicetak pilih ukuran apa?",
        answer: (
          <p>
            Pas mau simpan, pilih Cetak. Hasilnya satu lembar 4R isi dua strip. Contoh chat ke tempat cetaknya
            ada di halaman <Link href="/photobox-online">cara cetak foto</Link>.
          </p>
        ),
      },
      {
        question: "Pinggir fotonya kepotong",
        answer: (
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
    title: "Sebelahan",
    items: [
      {
        question: "Linknya nggak bisa dibuka",
        answer: (
          <p>
            Bisa jadi udah lewat 24 jam, atau linknya kepotong pas disalin. Link yang lengkap ada tanda # di
            tengahnya. Minta dia kirim ulang aja.
          </p>
        ),
      },
      {
        question: "Salah kirim link ke orang lain",
        answer: (
          <p>
            Buka <Link href="/riwayat">Fotoku</Link>, klik linknya, lalu pilih Hapus foto dari server. Habis
            itu linknya nggak bisa dibuka lagi.
          </p>
        ),
      },
      {
        question: "Dia udah foto tapi di HP aku belum muncul",
        answer: (
          <p>Tunggu sebentar, nanti muncul sendiri selama halamannya dibuka. Kalau lama, coba refresh.</p>
        ),
      },
    ],
  },
  {
    id: "hajatan",
    title: "Hajatan",
    items: [
      {
        question: "Link adminnya hilang",
        answer: (
          <p>
            Buka <Link href="/riwayat">Fotoku</Link> dari HP atau laptop yang kamu pakai pas bikin acara,
            linknya masih ada di sana. Kalau udah ganti HP, kami nggak bisa bantu karena linknya nggak kami
            simpan.
          </p>
        ),
      },
      {
        question: "QR-nya susah di-scan",
        answer: (
          <p>
            Cetak pakai ukuran asli, jangan diperkecil. Kalau bisa pakai kertas doff, soalnya kertas glossy
            suka silau kena lampu. Bisa juga share linknya ke grup WhatsApp.
          </p>
        ),
      },
      {
        question: "Foto baru nggak muncul di layar besar",
        answer: (
          <p>
            Cek koneksi internet laptopnya dan pastikan tab layar besarnya nggak ketutup jendela lain. Foto
            baru biasanya muncul dalam 10 detik.
          </p>
        ),
      },
      {
        question: "Albumnya penuh",
        answer: (
          <p>
            Satu acara maksimal {MAX_STRIPS} strip. Hapus foto yang dobel dari halaman admin, atau bikin acara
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
      <Header />
      <main>
        <section className="relative overflow-hidden bg-yellow">
          <div className="mx-auto grid max-w-360 px-5 pt-10 md:min-h-110 md:grid-cols-[1.1fr_1fr] md:px-10 md:pt-16">
            <div className="md:pb-16">
              <h1 className="text-[17vw] md:text-[min(8.4vw,124px)]">Butuh bantuan?</h1>
              <nav aria-label="Topik bantuan" className="mt-7 flex flex-wrap gap-2 md:mt-10">
                {TOPICS.map((topic) => (
                  <a
                    key={topic.id}
                    href={`#${topic.id}`}
                    className="rounded-full bg-ink px-4 py-2 font-bold text-white hover:bg-black md:px-5 md:py-2.5"
                  >
                    {topic.title}
                  </a>
                ))}
              </nav>
            </div>
            <Drawing
              box="0 -7 200 125"
              content={PANICKED}
              className="alive mt-8 h-auto w-full max-w-100 justify-self-end md:mt-0 md:max-w-none md:self-end"
            />
          </div>
        </section>

        <div className="mx-auto max-w-360 px-5 pb-20 md:px-10 md:pb-34">
          {TOPICS.map((topic) => (
            <section
              key={topic.id}
              id={topic.id}
              className="grid gap-6 pt-16 md:grid-cols-[1fr_1.9fr] md:gap-16 md:pt-26 [&_dd]:mb-3 [&_dt]:font-bold [&_dt]:text-ink"
            >
              <h2 className="text-[11vw] md:text-[min(4.4vw,64px)]">{topic.title}</h2>
              <Faq items={topic.items} />
            </section>
          ))}
          <div className="mt-16 text-lg [&_a]:font-bold [&_a]:underline [&_a]:underline-offset-4">
            <Contact
              before="Masih ada masalah? Email ke"
              after=", sebutkan juga HP dan browser yang kamu pakai."
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
