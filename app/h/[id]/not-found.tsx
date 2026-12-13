import { Halangan } from "@/components/situs/halangan";
import { Tautan } from "@/components/ui/tombol";
import { HARI_ACARA } from "@/lib/acara";

export default function NotFound() {
  return (
    <Halangan
      judul="Acaranya sudah bubar."
      isi={`Albumnya hilang ${HARI_ACARA} hari setelah dibuat, atau tautannya terpotong. Coba pindai lagi kode QR-nya.`}
    >
      <Tautan href="/foto" ukuran="besar">
        Foto sendiri
      </Tautan>
      <Tautan href="/hajatan" ragam="garis" ukuran="besar">
        Soal Hajatan
      </Tautan>
    </Halangan>
  );
}
