import type { Metadata } from "next";
import Link from "next/link";
import { Article, Contact, type Section } from "@/components/site/article";
import { EVENT_DAYS, MAX_STRIPS } from "@/lib/event";

export const metadata: Metadata = {
  title: "Syarat dan ketentuan",
  description: "Syarat dan ketentuan memakai Ciiis untuk foto biasa, Sebelahan, dan Hajatan.",
  alternates: { canonical: "/ketentuan" },
};

const SECTIONS: Section[] = [
  {
    id: "hak-foto",
    title: "Hak atas foto",
    content: (
      <p>
        Foto dan strip yang kamu buat tetap milik kamu. Kamu bebas mencetak, membagikan, atau memakainya untuk
        keperluan apa pun.
      </p>
    ),
  },
  {
    id: "frame",
    title: "Frame dan karakter",
    content: (
      <p>
        Frame, stiker, dan karakter Ciiis boleh dipakai untuk keperluan pribadi maupun acara, termasuk acara
        klien kamu. Gambarnya tidak boleh dijual ulang secara terpisah.
      </p>
    ),
  },
  {
    id: "orang-lain",
    title: "Foto orang lain",
    content: (
      <p>
        Minta izin dulu sebelum memakai foto orang lain. Dilarang memakai foto orang lain untuk mengejek,
        menipu, atau menyamar.
      </p>
    ),
  },
  {
    id: "dilarang",
    title: "Konten yang dilarang",
    content: (
      <>
        <p>
          Dilarang mengirim foto yang mengandung pornografi, kekerasan, ujaran kebencian, atau hal lain yang
          melanggar hukum di Indonesia, terutama yang melibatkan anak.
        </p>
        <p>
          Acara yang melanggar akan kami hapus tanpa pemberitahuan. Kalau diwajibkan oleh hukum, kami juga
          akan melaporkannya ke pihak berwenang.
        </p>
        <Contact before="Menemukan konten seperti ini? Kirim linknya ke" />
      </>
    ),
  },
  {
    id: "pemilik-acara",
    title: "Untuk pemilik acara",
    content: (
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
    title: "Batas penyimpanan",
    content: (
      <p>
        Satu acara bisa menampung {MAX_STRIPS} strip, dan albumnya bisa dibuka selama {EVENT_DAYS} hari. Link
        Sebelahan berlaku 24 jam. Download fotonya sebelum itu, karena setelahnya tidak bisa dibuka lagi.
        Detailnya ada di <Link href="/privasi">kebijakan privasi</Link>.
      </p>
    ),
  },
  {
    id: "pustaka",
    title: "Pustaka open source",
    content: (
      <p>
        Ciiis memakai beberapa pustaka dan font open source. Daftar dan lisensinya ada di{" "}
        <a href="/licenses.txt">file ini</a>.
      </p>
    ),
  },
  {
    id: "layanan",
    title: "Ketersediaan layanan",
    content: (
      <p>
        Ciiis gratis dan kami tidak bisa menjamin layanannya selalu tersedia. Kalau mau dipakai untuk acara
        penting, coba dulu di lokasi sehari sebelumnya.
      </p>
    ),
  },
];

export default function Page() {
  return (
    <Article
      title="Syarat dan ketentuan"
      intro="Dengan memakai Ciiis, kamu setuju dengan ketentuan di bawah ini."
      date="29 Desember 2026"
      sections={SECTIONS}
    />
  );
}
