import type { Metadata } from "next";
import Link from "next/link";
import { Bacaan, Kontak, type Bagian } from "@/components/situs/bacaan";
import { HARI_ACARA } from "@/lib/acara";

export const metadata: Metadata = {
  title: "Privasi",
  description:
    "Foto biasa tetap di HP-mu. Sebelahan hilang setelah 24 jam, Hajatan setelah 30 hari. Ini rincian apa yang lewat server dan siapa yang bisa melihatnya.",
};

const RINGKAS = [
  { apa: "Foto sendiri atau segeng", siapa: "Kamu saja", habis: "Sampai kamu hapus dari HP" },
  { apa: "Sebelahan", siapa: "Yang memegang tautannya", habis: "24 jam" },
  { apa: "Hajatan", siapa: "Tuan rumah dan tamu acaranya", habis: `${HARI_ACARA} hari` },
];

const BAGIAN: Bagian[] = [
  {
    id: "biasa",
    judul: "Foto biasa",
    isi: (
      <>
        <p>
          Kamera, frame, filter, stiker, sampai videonya diolah di browser-mu. Tidak ada gambar yang dikirim
          ke kami. Akibatnya, kalau fotonya hilang dari HP, kami juga tidak bisa mengembalikannya.
        </p>
        <p>
          Empat puluh strip terakhirmu ditaruh di penyimpanan browser supaya bisa dibuka lagi dari halaman{" "}
          <Link href="/riwayat">Fotoku</Link>. Kamu bisa menghapusnya satu per satu atau sekaligus dari sana.
          Browser kadang membersihkannya sendiri. Safari, misalnya, membuang data situs yang tujuh hari tidak
          dibuka.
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
          Waktu kamu menekan kirim, fotonya dikunci dulu di HP, baru diunggah. Kuncinya ada di ujung tautan,
          setelah tanda #. Bagian itu tidak pernah dikirim browser ke server, jadi yang ada di kami cuma
          berkas yang tidak bisa kami buka, ditambah jam pembuatannya.
        </p>
        <p>
          Tautannya mati setelah 24 jam dan berkasnya dibuang paling lambat sehari sesudahnya. Kalau mau lebih
          cepat, tekan “Hapus dari server sekarang” di halaman stripnya.
        </p>
        <p>
          Siapa pun yang memegang tautan utuhnya bisa melihat dan menghapus isinya. Kirim langsung ke
          orangnya, jangan ke grup besar.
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
          Strip tamu baru masuk album setelah tamunya menekan “Setuju, kirim ke album”. Yang tersimpan adalah
          gambar stripnya, nama dan ucapan yang ia tulis, dan jam kirimnya. Foto aslinya tetap di HP tamu.
        </p>
        <p>
          Album ini tidak dikunci seperti Sebelahan karena harus bisa tampil di layar acara. Siapa pun yang
          punya tautan atau kode QR acaranya bisa melihat, kecuali tuan rumah menutup albumnya.
        </p>
        <p>
          Tuan rumah bisa menyembunyikan atau menghapus strip mana pun. Tamu bisa menarik stripnya sendiri
          dari HP yang dipakai mengirim. Setelah {HARI_ACARA} hari semuanya terhapus, dan tuan rumah bisa
          menghapus acaranya lebih awal.
        </p>
      </>
    ),
  },
  {
    id: "server",
    judul: "Servernya di mana",
    isi: (
      <>
        <p>
          Berkas Sebelahan dan Hajatan dititipkan di penyedia penyimpanan awan yang servernya di luar
          Indonesia. Itu sebabnya kami memberi tahu dulu di dekat tombol kirimnya.
        </p>
        <p>
          Seperti situs lain, server juga menerima alamat IP dan jenis browser setiap kali halaman dibuka.
          Alamat IP kami pakai sebentar untuk menahan kiriman yang kebanyakan. Tidak ada iklan, cookie
          pelacak, atau skrip dari perusahaan lain di sini.
        </p>
      </>
    ),
  },
  {
    id: "anak",
    judul: "Kalau ada anak-anak",
    isi: (
      <>
        <p>
          Kami tidak menanyakan umur, jadi aturannya disamakan untuk semua orang. Tidak ada galeri umum, tidak
          ada profil, dan halaman album kami minta tidak ditampilkan di mesin pencari.
        </p>
        <p>
          Belum 18 tahun? Minta izin orang tua dulu sebelum mengirim foto ke Sebelahan atau Hajatan. Buat tuan
          rumah, tanyakan orang tuanya sebelum memajang foto anak orang di layar besar.
        </p>
      </>
    ),
  },
  {
    id: "hak",
    judul: "Hakmu",
    isi: (
      <>
        <p>
          Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi memberimu hak untuk melihat,
          memperbaiki, dan menghapus datamu, juga menarik persetujuan. Buat foto biasa dan Sebelahan, semuanya
          bisa kamu lakukan sendiri dari situs ini. Buat Hajatan, tarik stripmu dari halaman acaranya atau
          minta tuan rumah menghapusnya.
        </p>
        <Kontak awal="Kalau masih buntu atau ada yang mau ditanyakan, tulis ke" />
      </>
    ),
  },
];

export default function Page() {
  return (
    <Bacaan
      judul="Fotomu ke mana saja?"
      pembuka="Foto sendiri atau segeng tidak pernah meninggalkan HP-mu. Sebelahan dan Hajatan harus lewat server supaya bisa dilihat orang lain, dan dua-duanya ada batas waktunya."
      tanggal="29 Desember 2026"
      bagian={BAGIAN}
    >
      <table className="mt-10 w-full max-w-260 text-left md:mt-14 md:text-xl">
        <thead className="sr-only md:not-sr-only">
          <tr className="text-base text-arang">
            <th className="py-3 font-semibold">Cara foto</th>
            <th className="py-3 font-semibold">Yang bisa melihat</th>
            <th className="py-3 font-semibold">Terhapus</th>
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
