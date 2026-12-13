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
  description:
    "Kamera tidak nyala, foto tidak ketemu, strip kepotong waktu dicetak, atau tautan Sebelahan mati? Jawabannya di sini.",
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
        tanya: "Kameranya tidak nyala waktu dibuka dari Instagram atau TikTok",
        jawab: (
          <p>
            Browser bawaan aplikasi sering mengunci kamera. Ketuk titik tiga di pojok, lalu pilih buka di
            browser. Kalau pilihannya tidak ada, salin tautannya dan tempel di Chrome atau Safari.
          </p>
        ),
      },
      {
        tanya: "Terlanjur menolak izin kamera",
        jawab: (
          <dl>
            <dt>iPhone, Safari</dt>
            <dd>
              Ketuk ikon menu di kolom alamat, buka Pengaturan Situs Web, ubah Kamera jadi Izinkan, lalu muat
              ulang halamannya.
            </dd>
            <dt>iPhone, Chrome</dt>
            <dd>Buka Pengaturan iPhone, cari Chrome di daftar aplikasi, lalu nyalakan Kamera.</dd>
            <dt>Android, Chrome</dt>
            <dd>Ketuk ikon di kiri kolom alamat, buka Izin, lalu nyalakan Kamera.</dd>
            <dt>Laptop</dt>
            <dd>Klik ikon di kiri kolom alamat, izinkan kamera, lalu muat ulang halamannya.</dd>
          </dl>
        ),
      },
      {
        tanya: "Kameranya dipakai aplikasi lain",
        jawab: <p>Tutup dulu WhatsApp, Zoom, atau Meet yang masih tersambung, lalu tekan Coba lagi.</p>,
      },
      {
        tanya: "Gambarnya gelap atau buram",
        jawab: (
          <p>
            Lap lensanya dulu, serius. Kalau tetap gelap, buka pengaturan kamera di pojok lalu nyalakan Lampu
            layar. Layarnya jadi putih terang dan ikut menerangi mukamu.
          </p>
        ),
      },
      {
        tanya: "Aba-abanya tidak kedengaran",
        jawab: (
          <p>
            Cek mode senyap HP-mu. Kalau suaranya memang mati dari sini, buka pengaturan kamera lalu nyalakan
            Bunyi hitung mundur dan Bacakan aba-aba.
          </p>
        ),
      },
      {
        tanya: "Tidak punya kamera, atau malas menyalakannya",
        jawab: (
          <p>
            Pakai tombol Pilih dari galeri di <Link href="/foto">halaman mulai</Link>. Frame, filter, dan
            stikernya sama saja.
          </p>
        ),
      },
    ],
  },
  {
    id: "simpan",
    judul: "Menyimpan foto",
    isi: [
      {
        tanya: "Sudah disimpan, tapi tidak ketemu di galeri",
        jawab: (
          <p>
            Di iPhone, tekan Simpan atau kirim lalu pilih Simpan Gambar supaya masuk ke aplikasi Foto. Kalau
            yang ditekan Simpan sebagai berkas, cari di aplikasi File, folder Unduhan. Di Android, lihat
            folder Download di galerimu.
          </p>
        ),
      },
      {
        tanya: "Halamannya ketutup waktu lagi menghias",
        jawab: (
          <p>
            Buka lagi <Link href="/foto">halaman mulai</Link>. Foto terakhirmu ditawarkan di bagian atas,
            lengkap dengan hiasannya. Strip yang sudah pernah disimpan ada di{" "}
            <Link href="/riwayat">Fotoku</Link>.
          </p>
        ),
      },
      {
        tanya: "Fotoku kosong, padahal kemarin ada",
        jawab: (
          <p>
            Isinya ditaruh di browser yang kamu pakai waktu itu, jadi tidak ikut pindah ke HP atau browser
            lain, dan langsung hilang kalau kamu memakai mode penyamaran. Safari juga membuang data situs yang
            tujuh hari tidak dibuka. Biar awet, simpan stripnya ke galeri.
          </p>
        ),
      },
      {
        tanya: "Videonya gagal dibuat",
        jawab: (
          <p>
            Videonya dirangkai di HP-mu, jadi butuh browser yang cukup baru. Perbarui Chrome atau Safari,
            tutup aplikasi lain yang berat, lalu coba lagi.
          </p>
        ),
      },
      {
        tanya: "Bisa menghilangkan tulisan ciiis di bawah strip?",
        jawab: <p>Bisa, gratis. Waktu menghias, buka Tulisan lalu matikan Tulisan ciiis.</p>,
      },
    ],
  },
  {
    id: "cetak",
    judul: "Mencetak",
    isi: [
      {
        tanya: "Pakai ukuran apa?",
        jawab: (
          <p>
            Pilih Cetak waktu menyimpan. Hasilnya satu lembar 4R isi dua strip.{" "}
            <Link href="/photobox-online">Cara bilang ke tukang cetaknya</Link> sudah kami tuliskan, tinggal
            salin.
          </p>
        ),
      },
      {
        tanya: "Pinggirnya kepotong",
        jawab: (
          <p>
            Mesin cetak foto biasanya membesarkan gambar sedikit supaya tidak ada pinggiran putih. Minta
            dicetak tanpa diperbesar, atau pilih kertas yang ada pinggiran putihnya.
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
        tanya: "Tautannya tidak bisa dibuka",
        jawab: (
          <p>
            Kemungkinannya dua: sudah lewat 24 jam, atau kepotong waktu disalin. Tautan yang utuh ada tanda #
            di tengahnya. Minta dia mengirim ulang dari tombol di halaman stripnya.
          </p>
        ),
      },
      {
        tanya: "Salah kirim ke orang lain",
        jawab: (
          <p>
            Buka tautan itu dari <Link href="/riwayat">Fotoku</Link>, lalu tekan Hapus dari server sekarang.
            Fotonya langsung hilang dan tautannya mati.
          </p>
        ),
      },
      {
        tanya: "Dia sudah foto, tapi di HP-ku belum muncul",
        jawab: <p>Halamannya mengecek sendiri selama kamu buka. Kalau lama, muat ulang saja.</p>,
      },
    ],
  },
  {
    id: "hajatan",
    judul: "Hajatan",
    isi: [
      {
        tanya: "Tautan pengelolanya hilang",
        jawab: (
          <p>
            Buka <Link href="/riwayat">Fotoku</Link> di HP atau laptop yang kamu pakai waktu membuat acara.
            Tautannya masih ada di sana. Kalau perangkatnya sudah ganti, kami tidak bisa mengembalikannya
            karena kuncinya tidak kami simpan.
          </p>
        ),
      },
      {
        tanya: "Kode QR-nya susah dipindai",
        jawab: (
          <p>
            Cetak pakai ukuran asli dan jangan dikecilkan. Kertas mengilap di bawah lampu juga bikin susah,
            jadi pilih yang doff. Kalau mendesak, kirim tautannya ke grup WhatsApp keluarga.
          </p>
        ),
      },
      {
        tanya: "Layar besarnya diam saja",
        jawab: (
          <p>
            Cek internet laptopnya, dan pastikan tab layar besarnya tidak ketutupan jendela lain. Strip baru
            dicari tiap sepuluh detik.
          </p>
        ),
      },
      {
        tanya: "Albumnya penuh",
        jawab: (
          <p>
            Satu acara muat {MAKS_STRIP} strip. Hapus yang dobel dari halaman pengelola, atau buat acara kedua
            dan taruh kartunya di meja lain.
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
              <h1 className="text-[17vw] md:text-[min(8.4vw,124px)]">Ada yang macet?</h1>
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
            <Kontak awal="Masih macet? Ceritakan ke" akhir=", sebutkan HP dan browsernya." />
          </div>
        </div>
      </main>
      <Kaki />
    </>
  );
}
