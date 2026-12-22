import { Halangan } from "@/components/situs/halangan";
import { Tautan } from "@/components/ui/tombol";
import { HARI_ACARA } from "@/lib/acara";

export default function NotFound() {
  return (
    <Halangan
      judul="Acara nggak ditemukan"
      isi={`Album otomatis dihapus ${HARI_ACARA} hari setelah dibuat. Kalau acaranya masih baru, coba scan lagi QR-nya.`}
    >
      <Tautan href="/foto" ukuran="besar">
        Mulai foto
      </Tautan>
      <Tautan href="/hajatan" ragam="garis" ukuran="besar">
        Tentang Hajatan
      </Tautan>
    </Halangan>
  );
}
