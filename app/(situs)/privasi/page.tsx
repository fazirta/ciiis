import type { Metadata } from "next";
import Link from "next/link";
import { Bacaan, Kontak, type Bagian } from "@/components/situs/bacaan";
import { HARI_ACARA } from "@/lib/acara";

export const metadata: Metadata = {
  title: "Kebijakan privasi",
  description:
    "Penjelasan soal foto kamu di Ciiis: disimpan di mana, siapa yang bisa melihat, dan kapan dihapus.",
};

const RINGKAS = [
  { apa: "Foto biasa", siapa: "Hanya kamu", habis: "Sampai kamu hapus" },
  { apa: "Sebelahan", siapa: "Orang yang punya link", habis: "24 jam" },
  { apa: "Hajatan", siapa: "Pemilik acara dan tamu", habis: `${HARI_ACARA} hari` },
];

const BAGIAN: Bagian[] = [
  {
    id: "biasa",
    judul: "Foto biasa",
    isi: (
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
      </>
    ),
  },
  {
    id: "sebelahan",
    judul: "Sebelahan",
    isi: (
      <>
        <p>
          Foto dienkripsi di HP kamu sebelum dikirim. Kunci untuk membukanya ada di bagian akhir link, setelah
          tanda #, dan tidak ikut terkirim ke server. Yang tersimpan di server hanya file terenkripsi dan
          waktu pembuatannya, jadi kami tidak bisa melihat isinya.
        </p>
        <p>
          Link berlaku selama 24 jam. Setelah itu filenya dihapus dari server paling lambat satu hari
          kemudian. Kalau mau dihapus lebih cepat, klik “Hapus foto dari server” di halaman hasilnya.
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
    judul: "Hajatan",
    isi: (
      <>
        <p>
          Foto tamu baru masuk ke album setelah tamu menekan “Setuju, kirim ke album”. Yang disimpan di server
          adalah hasil stripnya, nama dan ucapan yang ditulis tamu, dan waktu pengirimannya. Foto aslinya
          tetap di HP tamu.
        </p>
        <p>
          Foto di album tidak dienkripsi seperti Sebelahan karena harus bisa tampil di layar acara. Siapa pun
          yang punya link atau QR acara bisa melihat albumnya, kecuali pemilik acara menutupnya.
        </p>
        <p>
          Pemilik acara bisa menyembunyikan atau menghapus foto mana pun. Tamu bisa menghapus fotonya sendiri
          dari HP yang dipakai untuk mengirim. Semua foto dihapus otomatis setelah {HARI_ACARA} hari, atau
          lebih cepat kalau acaranya dihapus.
        </p>
      </>
    ),
  },
  {
    id: "server",
    judul: "Server dan data teknis",
    isi: (
      <>
        <p>
          Foto Sebelahan dan Hajatan disimpan di layanan cloud yang servernya berada di luar Indonesia. Kami
          juga mencantumkan informasi ini di dekat tombol kirim.
        </p>
        <p>
          Seperti situs lain, server kami menerima alamat IP dan jenis browser saat kamu membuka halaman.
          Alamat IP dipakai sementara untuk membatasi spam. Kami tidak memasang iklan, cookie pelacak, atau
          skrip dari pihak ketiga.
        </p>
      </>
    ),
  },
  {
    id: "anak",
    judul: "Pengguna di bawah 18 tahun",
    isi: (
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
    judul: "Hak kamu",
    isi: (
      <>
        <p>
          Sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, kamu berhak melihat,
          memperbaiki, dan menghapus data kamu, serta menarik persetujuan. Untuk foto biasa dan Sebelahan,
          kamu bisa melakukannya sendiri di situs ini. Untuk Hajatan, hapus foto kamu dari halaman acara atau
          minta pemilik acara menghapusnya.
        </p>
        <Kontak awal="Ada pertanyaan soal privasi? Email ke" />
      </>
    ),
  },
];

export default function Page() {
  return (
    <Bacaan
      judul="Kebijakan privasi"
      pembuka="Foto biasa tidak pernah dikirim ke server. Foto Sebelahan dan Hajatan disimpan sementara di server supaya bisa dilihat orang lain, lalu dihapus otomatis."
      tanggal="29 Desember 2026"
      bagian={BAGIAN}
    >
      <table className="mt-10 w-full max-w-260 text-left md:mt-14 md:text-xl">
        <thead className="sr-only md:not-sr-only">
          <tr className="text-base text-arang">
            <th className="py-3 font-semibold">Fitur</th>
            <th className="py-3 font-semibold">Yang bisa melihat</th>
            <th className="py-3 font-semibold">Lama disimpan</th>
          </tr>
        </thead>
        <tbody>
          {RINGKAS.map((r) => (
            <tr key={r.apa} className="grid gap-0.5 bg-abu p-4 odd:bg-abu/50 md:table-row">
              <th className="font-extrabold md:p-5">{r.apa}</th>
              <td className="md:p-5">{r.siapa}</td>
              <td className="md:p-5">{r.habis}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Bacaan>
  );
}
