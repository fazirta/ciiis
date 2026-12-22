import type { Metadata } from "next";
import Link from "next/link";
import { Bacaan, Kontak, type Bagian } from "@/components/situs/bacaan";
import { HARI_ACARA, MAKS_STRIP } from "@/lib/acara";

export const metadata: Metadata = {
  title: "Syarat dan ketentuan",
  description: "Syarat dan ketentuan memakai Ciiis untuk foto biasa, Sebelahan, dan Hajatan.",
};

const BAGIAN: Bagian[] = [
  {
    id: "hak-foto",
    judul: "Hak atas foto",
    isi: (
      <p>
        Foto dan strip yang kamu buat tetap milik kamu. Kamu bebas mencetak, membagikan, atau memakainya untuk
        keperluan apa pun.
      </p>
    ),
  },
  {
    id: "frame",
    judul: "Frame dan karakter",
    isi: (
      <p>
        Frame, stiker, dan karakter Ciiis boleh dipakai untuk keperluan pribadi maupun acara, termasuk acara
        klien kamu. Gambarnya tidak boleh dijual ulang secara terpisah.
      </p>
    ),
  },
  {
    id: "orang-lain",
    judul: "Foto orang lain",
    isi: (
      <p>
        Minta izin dulu sebelum memakai foto orang lain. Dilarang memakai foto orang lain untuk mengejek,
        menipu, atau menyamar.
      </p>
    ),
  },
  {
    id: "dilarang",
    judul: "Konten yang dilarang",
    isi: (
      <>
        <p>
          Dilarang mengirim foto yang mengandung pornografi, kekerasan, ujaran kebencian, atau hal lain yang
          melanggar hukum di Indonesia, terutama yang melibatkan anak.
        </p>
        <p>
          Acara yang melanggar akan kami hapus tanpa pemberitahuan. Kalau diwajibkan oleh hukum, kami juga
          akan melaporkannya ke pihak berwenang.
        </p>
        <Kontak awal="Menemukan konten seperti ini? Kirim linknya ke" />
      </>
    ),
  },
  {
    id: "pemilik-acara",
    judul: "Untuk pemilik acara",
    isi: (
      <>
        <p>
          Kamu bertanggung jawab atas isi album acara kamu. Beri tahu tamu kalau fotonya akan tampil di layar,
          dan hapus foto yang tidak pantas atau yang diminta untuk dihapus.
        </p>
        <p>
          Simpan link admin baik-baik. Kami tidak menyimpannya, jadi kami tidak bisa membuatkan yang baru
          kalau linknya hilang.
        </p>
      </>
    ),
  },
  {
    id: "batas",
    judul: "Batas penyimpanan",
    isi: (
      <p>
        Satu acara bisa menampung {MAKS_STRIP} strip dan disimpan selama {HARI_ACARA} hari. Link Sebelahan
        berlaku 24 jam. Download fotonya sebelum itu, karena foto yang sudah terhapus tidak bisa dikembalikan.
        Detailnya ada di <Link href="/privasi">kebijakan privasi</Link>.
      </p>
    ),
  },
  {
    id: "layanan",
    judul: "Ketersediaan layanan",
    isi: (
      <p>
        Ciiis gratis dan kami tidak bisa menjamin layanannya selalu tersedia. Kalau mau dipakai untuk acara
        penting, coba dulu di lokasi sehari sebelumnya.
      </p>
    ),
  },
];

export default function Page() {
  return (
    <Bacaan
      judul="Syarat dan ketentuan"
      pembuka="Dengan memakai Ciiis, kamu setuju dengan ketentuan di bawah ini."
      tanggal="29 Desember 2026"
      bagian={BAGIAN}
    />
  );
}
