import type { Metadata } from "next";
import Link from "next/link";
import { Bacaan, Kontak, type Bagian } from "@/components/situs/bacaan";
import { HARI_ACARA, MAKS_STRIP } from "@/lib/acara";

export const metadata: Metadata = {
  title: "Ketentuan",
  description:
    "Aturan memakai Ciiis: hak atas foto, yang tidak boleh diunggah, dan tanggung jawab tuan rumah.",
};

const BAGIAN: Bagian[] = [
  {
    id: "punyamu",
    judul: "Fotomu tetap punyamu",
    isi: (
      <p>
        Kami tidak mengambil hak apa pun atas foto dan strip yang kamu buat. Mau dicetak, diunggah, dipasang
        di undangan, atau dijadikan stiker WhatsApp, silakan.
      </p>
    ),
  },
  {
    id: "frame",
    judul: "Frame dan karakternya",
    isi: (
      <p>
        Boleh dipakai buat keperluan pribadi dan buat acara, termasuk acara klien yang kamu tangani. Yang
        tidak boleh adalah menjual ulang gambar frame, stiker, atau karakternya sebagai barang tersendiri.
      </p>
    ),
  },
  {
    id: "orang-lain",
    judul: "Foto orang lain",
    isi: (
      <p>
        Pastikan orangnya tahu dan mau. Jangan memakai foto orang tanpa izin, apalagi buat mengejek, menipu,
        atau berpura-pura jadi dia.
      </p>
    ),
  },
  {
    id: "dilarang",
    judul: "Yang tidak boleh dikirim",
    isi: (
      <>
        <p>
          Foto telanjang atau seksual, kekerasan, ujaran kebencian, dan apa pun yang melanggar hukum
          Indonesia. Kalau menyangkut anak, tidak ada toleransi sama sekali.
        </p>
        <p>
          Acara yang isinya begitu kami hapus tanpa pemberitahuan, dan kalau hukum mewajibkan, kami laporkan.
        </p>
        <Kontak awal="Menemukan yang seperti itu? Kirim tautannya ke" />
      </>
    ),
  },
  {
    id: "tuan-rumah",
    judul: "Kalau kamu tuan rumah",
    isi: (
      <>
        <p>
          Isi album acaramu tanggung jawabmu. Beri tahu tamu kalau stripnya bakal tampil di layar, sembunyikan
          yang tidak pantas, dan hapus kalau ada yang minta.
        </p>
        <p>
          Simpan tautan pengelolanya baik-baik. Kuncinya tidak kami simpan, jadi kami tidak bisa membuatkan
          yang baru kalau hilang.
        </p>
      </>
    ),
  },
  {
    id: "batas",
    judul: "Ada batasnya",
    isi: (
      <p>
        Satu acara muat {MAKS_STRIP} strip dan hidup {HARI_ACARA} hari. Sebelahan hidup 24 jam. Unduh dulu
        sebelum lewat, karena yang sudah terhapus tidak bisa dikembalikan. Rinciannya ada di{" "}
        <Link href="/privasi">halaman privasi</Link>.
      </p>
    ),
  },
  {
    id: "jaminan",
    judul: "Kalau situsnya ngadat",
    isi: (
      <p>
        Ciiis gratis dan dijalankan semampunya. Kami berusaha menjaganya tetap hidup, tapi tidak bisa menjamin
        tidak pernah mati. Buat acara penting, coba dulu sehari sebelumnya di tempat acaranya, sekalian cek
        sinyalnya.
      </p>
    ),
  },
];

export default function Page() {
  return (
    <Bacaan
      judul="Aturan mainnya"
      pembuka="Pendek saja. Dengan memakai Ciiis, kamu setuju dengan yang di bawah ini."
      tanggal="29 Desember 2026"
      bagian={BAGIAN}
    />
  );
}
