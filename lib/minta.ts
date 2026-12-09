import type { TautanUnggah } from "./server/gudang";

export class GagalMinta extends Error {
  constructor(
    readonly status: number,
    pesan: string,
  ) {
    super(pesan);
  }
}

export async function minta<T>(
  cara: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  alamat: string,
  { isi, kepala }: { isi?: unknown; kepala?: Record<string, string> } = {},
): Promise<T> {
  let r: Response;
  try {
    r = await fetch(alamat, {
      method: cara,
      headers: { ...(isi === undefined ? {} : { "content-type": "application/json" }), ...kepala },
      body: isi === undefined ? undefined : JSON.stringify(isi),
    });
  } catch {
    throw new GagalMinta(0, "Internetnya putus. Coba lagi, ya.");
  }
  const jawaban = (await r.json().catch(() => null)) as (T & { pesan?: string }) | null;
  if (!r.ok || !jawaban)
    throw new GagalMinta(r.status, jawaban?.pesan ?? "Servernya sedang bermasalah. Coba sebentar lagi, ya.");
  return jawaban;
}

export function unggah(t: TautanUnggah, b: Blob, maju?: (n: number) => void) {
  return new Promise<void>((oke, gagal) => {
    const x = new XMLHttpRequest();
    x.open("PUT", t.url);
    for (const [k, v] of Object.entries(t.kepala)) x.setRequestHeader(k, v);
    x.upload.onprogress = (e) => e.lengthComputable && maju?.(e.loaded / e.total);
    x.onload = () =>
      x.status < 300
        ? oke()
        : gagal(new GagalMinta(x.status, "Fotonya gagal terkirim. Coba sekali lagi, ya."));
    x.onerror = () => gagal(new GagalMinta(0, "Internetnya putus waktu mengirim. Coba lagi, ya."));
    x.send(b);
  });
}

export const pesanGalat = (e: unknown) =>
  e instanceof GagalMinta ? e.message : "Ada yang tidak beres. Coba sekali lagi, ya.";
