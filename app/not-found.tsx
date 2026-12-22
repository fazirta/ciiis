import { Halangan } from "@/components/situs/halangan";
import { Tautan } from "@/components/ui/tombol";

export default function NotFound() {
  return (
    <Halangan
      judul="Halaman nggak ditemukan"
      isi="Mungkin alamatnya salah ketik atau halamannya udah dihapus."
    >
      <Tautan href="/foto" ukuran="besar">
        Mulai foto
      </Tautan>
      <Tautan href="/" ragam="garis" ukuran="besar">
        Ke beranda
      </Tautan>
    </Halangan>
  );
}
