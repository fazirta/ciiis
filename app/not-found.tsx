import { Halangan } from "@/components/situs/halangan";
import { Tautan } from "@/components/ui/tombol";

export default function NotFound() {
  return (
    <Halangan judul="Orangnya sudah pergi." isi="Halaman ini tidak ada, atau alamatnya salah ketik.">
      <Tautan href="/foto" ukuran="besar">
        Mulai foto
      </Tautan>
      <Tautan href="/" ragam="garis" ukuran="besar">
        Ke beranda
      </Tautan>
    </Halangan>
  );
}
