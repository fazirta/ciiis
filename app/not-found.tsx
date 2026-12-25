import { Notice } from "@/components/site/notice";
import { LinkButton } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Notice
      title="Halaman nggak ditemukan"
      content="Mungkin alamatnya salah ketik atau halamannya udah dihapus."
    >
      <LinkButton href="/foto" size="large">
        Mulai foto
      </LinkButton>
      <LinkButton href="/" variant="outline" size="large">
        Ke beranda
      </LinkButton>
    </Notice>
  );
}
