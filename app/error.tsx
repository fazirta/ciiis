"use client";

import { Notice } from "@/components/site/notice";
import { LinkButton, Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Notice title="Yah, ada yang error" content="Halaman ini gagal dimuat, tapi foto di HP kamu aman.">
      <Button size="large" onClick={() => retry()}>
        Coba lagi
      </Button>
      <LinkButton href="/riwayat" variant="outline" size="large">
        Buka Fotoku
      </LinkButton>
    </Notice>
  );
}
