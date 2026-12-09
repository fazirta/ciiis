import { AwsClient } from "aws4fetch";
import type { Berkas, Gudang } from "./gudang";

type Opsi = { akun: string; ember: string; accessKeyId: string; secretAccessKey: string };

const DUA_JAM = "7200";
const SIMPAN = "private, max-age=7200";
const awalJam = () => `${new Date().toISOString().slice(0, 13).replace(/[-:]/g, "")}0000Z`;
const lepas = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

export function uraiDaftar(xml: string): { isi: Berkas[]; lanjut: string | null } {
  const isi = Array.from(xml.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g), ([, c]) => {
    const ambil = (t: string) => c.match(new RegExp(`<${t}>([^<]*)</${t}>`))?.[1] ?? "";
    return {
      kunci: lepas(ambil("Key")),
      ukuran: Number(ambil("Size")),
      diubah: Date.parse(ambil("LastModified")),
    };
  });
  return { isi, lanjut: xml.match(/<NextContinuationToken>([^<]*)</)?.[1] ?? null };
}

export function r2({ akun, ember, ...kunciAkses }: Opsi): Gudang {
  const klien = new AwsClient({ ...kunciAkses, service: "s3", region: "auto" });
  const pangkal = `https://${akun}.r2.cloudflarestorage.com/${ember}`;
  const alamat = (kunci: string) => `${pangkal}/${kunci}`;
  const pastikan = (r: Response) => {
    if (!r.ok) throw new Error(`R2 menjawab ${r.status}`);
    return r;
  };
  return {
    async taruh(kunci, isi, jenis) {
      pastikan(
        await klien.fetch(alamat(kunci), { method: "PUT", body: isi, headers: { "content-type": jenis } }),
      );
    },
    async baca(kunci) {
      const r = await klien.fetch(alamat(kunci));
      return r.status === 404 ? null : pastikan(r).text();
    },
    async daftar(awalan) {
      const semua: Berkas[] = [];
      let lanjut: string | null = null;
      do {
        const u = new URL(pangkal);
        u.searchParams.set("list-type", "2");
        u.searchParams.set("prefix", awalan);
        if (lanjut) u.searchParams.set("continuation-token", lanjut);
        const hasil = uraiDaftar(await pastikan(await klien.fetch(u)).text());
        semua.push(...hasil.isi);
        lanjut = hasil.lanjut;
      } while (lanjut);
      return semua;
    },
    async hapus(kunci) {
      for (let i = 0; i < kunci.length; i += 25)
        await Promise.all(
          kunci
            .slice(i, i + 25)
            .map(async (k) => pastikan(await klien.fetch(alamat(k), { method: "DELETE" }))),
        );
    },
    async tautanUnggah(kunci, jenis, ukuran) {
      const kepala = { "content-type": jenis, "cache-control": SIMPAN };
      const r = await klien.sign(`${alamat(kunci)}?X-Amz-Expires=600`, {
        method: "PUT",
        headers: { ...kepala, "content-length": String(ukuran) },
        aws: { signQuery: true, allHeaders: true },
      });
      return { url: r.url, kepala };
    },
    async tautanUnduh(kunci) {
      const r = await klien.sign(`${alamat(kunci)}?X-Amz-Expires=${DUA_JAM}`, {
        aws: { signQuery: true, datetime: awalJam() },
      });
      return r.url;
    },
  };
}
