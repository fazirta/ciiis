import type { Metadata } from "next";
import Link from "next/link";
import { Article, Contact, type Section } from "@/components/site/article";
import { EVENT_DAYS } from "@/lib/event";

export const metadata: Metadata = {
  title: "Kebijakan privasi",
  description:
    "Penjelasan soal foto kamu di Ciiis: disimpan di mana, siapa yang bisa melihat, dan kapan dihapus.",
  alternates: { canonical: "/privasi" },
};

const SUMMARY = [
  { what: "Foto biasa", who: "Hanya kamu", until: "Sampai kamu hapus" },
  { what: "Sebelahan", who: "Orang yang punya link", until: "Sekitar 2 hari" },
  { what: "Hajatan", who: "Pemilik acara, tamu, dan pengelola Ciiis", until: "Sekitar sebulan" },
];

const USAGE_STATS = {
  id: "statistik",
  title: "Statistik pemakaian fitur",
  content: (
    <>
      <p>
        Kami memakai PostHog dengan server di Uni Eropa untuk mengetahui fitur mana yang dipakai dan di bagian
        mana orang mengalami kendala.
      </p>
      <p>
        Yang dicatat adalah halaman yang dibuka, situs asal kunjungan, jenis perangkat dan browser, zona
        waktu, serta langkah yang dilakukan. Contohnya tema dan frame yang dipilih, kamera yang gagal menyala,
        filter dan stiker yang dipakai, atau format file yang disimpan.
      </p>
      <p>
        Foto, nama, tulisan di strip, ucapan, dan link acara atau link Sebelahan kamu tidak pernah dikirim ke
        PostHog.
      </p>
      <p>
        PostHog juga tidak memakai cookie. Untuk menghitung jumlah pengunjung, alamat IP dan jenis browser
        diubah menjadi kode acak yang berganti setiap hari, lalu alamat IP-nya dibuang. Kode itu tidak bisa
        dipakai untuk mengenali kamu.
      </p>
      <p>
        Kalau browser kamu mengirim sinyal Do Not Track atau Global Privacy Control, statistik ini tidak
        dicatat sama sekali.
      </p>
    </>
  ),
};

const SECTIONS: Section[] = [
  {
    id: "biasa",
    title: "Foto biasa",
    content: (
      <>
        <p>
          Semua proses foto dan edit, termasuk video, berjalan di browser kamu. Fotonya tidak dikirim ke
          server kami, jadi kami juga tidak bisa mengembalikannya kalau terhapus.
        </p>
        <p>
          Browser menyimpan 40 strip terakhir supaya bisa kamu buka lagi di halaman{" "}
          <Link href="/riwayat">Fotoku</Link>, dan kamu bisa menghapusnya kapan saja dari sana. Browser juga
          bisa menghapusnya sendiri. Safari, misalnya, menghapus data situs yang tidak dibuka selama 7 hari.
        </p>
        <p>
          Selain itu, browser menyimpan foto asli dari sesi terakhir, frame buatan kamu, serta link Sebelahan
          dan Hajatan yang pernah kamu buat atau kirim. Semuanya hilang kalau kamu menghapus data situs ini
          lewat pengaturan browser.
        </p>
      </>
    ),
  },
  {
    id: "sebelahan",
    title: "Sebelahan",
    content: (
      <>
        <p>
          Foto dienkripsi di HP kamu sebelum dikirim. Kunci untuk membukanya ada di bagian akhir link, setelah
          tanda #, dan tidak ikut terkirim ke server. Yang tersimpan di server hanya file terenkripsi dan
          waktu pembuatannya, jadi kami tidak bisa melihat isinya.
        </p>
        <p>
          Link berlaku selama 24 jam. Setelah itu fotonya tidak bisa dibuka lagi, dan filenya terhapus
          otomatis sekitar dua hari setelah dikirim. Kalau mau dihapus lebih cepat, klik “Hapus foto dari
          server” di halaman hasilnya.
        </p>
        <p>
          Siapa pun yang punya link lengkapnya bisa melihat dan menghapus foto kamu, jadi jangan bagikan ke
          sembarang orang.
        </p>
      </>
    ),
  },
  {
    id: "hajatan",
    title: "Hajatan",
    content: (
      <>
        <p>
          Foto tamu baru masuk ke album setelah tamu menekan “Setuju, kirim ke album”. Yang disimpan di server
          adalah hasil stripnya, nama dan ucapan yang ditulis tamu, dan waktu pengirimannya. Foto aslinya
          tetap di HP tamu.
        </p>
        <p>
          Foto di album tidak dienkripsi seperti Sebelahan karena harus bisa tampil di layar acara. Siapa pun
          yang punya link atau QR acara bisa melihat albumnya, kecuali pemilik acara menyembunyikan albumnya
          dari tamu. Kami juga bisa membukanya, tapi hanya kalau ada laporan pelanggaran atau diwajibkan oleh
          hukum.
        </p>
        <p>
          Pemilik acara bisa menyembunyikan atau menghapus foto mana pun. Tamu bisa menghapus fotonya sendiri
          dari HP yang dipakai untuk mengirim.
        </p>
        <p>
          Album tidak bisa dibuka lagi {EVENT_DAYS} hari setelah acara dibuat. File fotonya terhapus otomatis
          dari server sekitar 32 hari setelah dikirim, atau langsung kalau acaranya dihapus.
        </p>
      </>
    ),
  },
  {
    id: "server",
    title: "Server dan data teknis",
    content: (
      <>
        <p>
          Situs ini berjalan di Vercel, dan foto Sebelahan serta Hajatan disimpan di Cloudflare R2. Servernya
          berada di luar Indonesia. Kami juga mencantumkan informasi ini di dekat tombol kirim.
        </p>
        <p>
          Seperti situs lain, server kami menerima alamat IP dan jenis browser saat kamu membuka halaman.
          Alamat IP dipakai sementara untuk membatasi spam.
        </p>
        <p>
          Kami memakai Vercel Analytics dan Speed Insights untuk melihat seberapa ramai dan seberapa cepat
          situs ini. Yang dicatat antara lain halaman yang dibuka, jenis perangkat, browser, dan perkiraan
          kota. Keduanya tidak memakai cookie, dan link acara atau link Sebelahan kamu tidak ikut dicatat.
        </p>
        <p>Kami tidak memasang iklan atau cookie pelacak.</p>
      </>
    ),
  },
  ...(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ? [USAGE_STATS] : []),
  {
    id: "anak",
    title: "Pengguna di bawah 18 tahun",
    content: (
      <>
        <p>
          Kalau kamu belum 18 tahun, minta izin orang tua dulu sebelum mengirim foto ke Sebelahan atau
          Hajatan. Pemilik acara juga perlu izin orang tua sebelum menampilkan foto anak di layar besar.
        </p>
        <p>
          Ciiis tidak punya galeri publik atau profil pengguna, dan halaman album kami atur supaya tidak
          muncul di mesin pencari.
        </p>
      </>
    ),
  },
  {
    id: "hak",
    title: "Hak kamu",
    content: (
      <>
        <p>
          Sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, kamu berhak melihat,
          memperbaiki, dan menghapus data kamu, serta menarik persetujuan. Untuk foto biasa dan Sebelahan,
          kamu bisa melakukannya sendiri di situs ini. Untuk Hajatan, hapus foto kamu dari halaman acara atau
          minta pemilik acara menghapusnya.
        </p>
        <Contact before="Ada pertanyaan soal privasi? Email ke" />
      </>
    ),
  },
];

export default function Page() {
  return (
    <Article
      title="Kebijakan privasi"
      intro="Foto biasa tidak pernah dikirim ke server. Foto Sebelahan dan Hajatan disimpan sementara di server supaya bisa dilihat orang lain, lalu dihapus otomatis."
      date="30 Desember 2026"
      sections={SECTIONS}
    >
      <table className="mt-10 w-full max-w-260 text-left md:mt-14 md:text-xl">
        <thead className="sr-only md:not-sr-only">
          <tr className="text-base text-charcoal">
            <th className="py-3 font-semibold">Fitur</th>
            <th className="py-3 font-semibold">Yang bisa melihat</th>
            <th className="py-3 font-semibold">Lama disimpan</th>
          </tr>
        </thead>
        <tbody>
          {SUMMARY.map((row) => (
            <tr key={row.what} className="grid gap-0.5 bg-gray p-4 odd:bg-gray/50 md:table-row">
              <th className="font-extrabold md:p-5">{row.what}</th>
              <td className="md:p-5">{row.who}</td>
              <td className="md:p-5">{row.until}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Article>
  );
}
