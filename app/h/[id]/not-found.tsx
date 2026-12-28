import { Notice } from "@/components/site/notice";
import { LinkButton } from "@/components/ui/button";
import { EVENT_DAYS } from "@/lib/event";

export default function NotFound() {
  return (
    <Notice
      title="Acara nggak ditemukan"
      content={`Album cuma bisa dibuka sampai ${EVENT_DAYS} hari setelah dibuat. Kalau acaranya masih baru, coba scan lagi QR-nya.`}
    >
      <LinkButton href="/foto" size="large">
        Mulai foto
      </LinkButton>
      <LinkButton href="/hajatan" variant="outline" size="large">
        Tentang Hajatan
      </LinkButton>
    </Notice>
  );
}
