import { z } from "zod";
import { gudang } from "./gudang";

export class Tolak extends Error {
  constructor(
    readonly status: number,
    pesan: string,
  ) {
    super(pesan);
  }
}

export const jawab = (isi: unknown, status = 200) =>
  Response.json(isi, { status, headers: { "cache-control": "no-store" } });

export const jalur =
  <C>(f: (req: Request, ctx: C) => Promise<unknown>) =>
  async (req: Request, ctx: C) => {
    try {
      return jawab((await f(req, ctx)) ?? { oke: true });
    } catch (e) {
      if (e instanceof Tolak) return jawab({ pesan: e.message }, e.status);
      if (e instanceof z.ZodError) return jawab({ pesan: "Data yang diisi belum lengkap." }, 400);
      console.error(e);
      return jawab({ pesan: "Server lagi bermasalah. Coba lagi nanti ya." }, 500);
    }
  };

export async function isi<T extends z.ZodType>(req: Request, skema: T): Promise<z.infer<T>> {
  const teks = await req.text();
  if (teks.length > 20_000) throw new Tolak(413, "Teksnya kepanjangan.");
  try {
    return skema.parse(JSON.parse(teks));
  } catch (e) {
    if (e instanceof z.ZodError) throw e;
    throw new Tolak(400, "Datanya nggak terbaca. Coba lagi.");
  }
}

export function gudangWajib() {
  if (!gudang) throw new Tolak(503, "Fitur ini belum aktif di server.");
  return gudang;
}

const catatan = new Map<string, number[]>();
export function batasi(req: Request, nama: string, maks: number, detik: number) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "lokal";
  const kunci = `${nama}|${ip}`;
  const kini = Date.now();
  const baru = (catatan.get(kunci) ?? []).filter((t) => t > kini - detik * 1000);
  if (baru.length >= maks) throw new Tolak(429, "Terlalu banyak permintaan. Coba lagi beberapa menit lagi.");
  baru.push(kini);
  if (catatan.size > 5000) catatan.clear();
  catatan.set(kunci, baru);
}
