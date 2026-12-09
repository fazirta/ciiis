import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Berkas, Gudang } from "./gudang";
import { cap, FOLDER, samaKah } from "./rahasia";

const POLA_KUNCI = /^[a-z]+\/[\w~.-]+(\/[\w~.-]+)*$/;
const akar = join(FOLDER, "berkas");
const lipat = (kunci: string) => kunci.replace(/[^/]{200}(?=[^/])/g, "$&+/");
const bentang = (kunci: string) => kunci.replaceAll("+/", "");
const jalur = (kunci: string) => {
  if (!POLA_KUNCI.test(kunci) || kunci.split("/").includes("..")) throw new Error("Kunci tidak sah");
  return join(akar, lipat(kunci));
};

async function telusuri(folder: string, awalan: string): Promise<Berkas[]> {
  const isi = await readdir(folder, { withFileTypes: true }).catch(() => []);
  const hasil = await Promise.all(
    isi.map(async (x) => {
      const p = join(folder, x.name);
      if (x.isDirectory()) return telusuri(p, `${awalan}${x.name}/`);
      const s = await stat(p);
      return [{ kunci: bentang(awalan + x.name), ukuran: s.size, diubah: s.mtimeMs }];
    }),
  );
  return hasil.flat();
}

const JAM = 3600;
const kini = () => Math.floor(Date.now() / 1000);

export const lokal: Gudang = {
  async taruh(kunci, isi) {
    await mkdir(dirname(jalur(kunci)), { recursive: true });
    await writeFile(jalur(kunci), isi);
  },
  baca: (kunci) => readFile(jalur(kunci), "utf8").catch(() => null),
  async daftar(awalan) {
    const batas = awalan.lastIndexOf("/") + 1;
    const folder = awalan.slice(0, batas);
    const semua = await telusuri(join(akar, folder), folder);
    return semua.filter((b) => b.kunci.startsWith(awalan)).sort((a, b) => (a.kunci < b.kunci ? -1 : 1));
  },
  async hapus(kunci) {
    await Promise.all(kunci.map((k) => rm(jalur(k), { force: true })));
  },
  async tautanUnggah(kunci, jenis, ukuran) {
    const habis = kini() + 600;
    return {
      url: `/api/berkas/${kunci}?h=${habis}&u=${ukuran}&t=${cap("PUT", kunci, habis, ukuran)}`,
      kepala: { "content-type": jenis },
    };
  },
  async tautanUnduh(kunci) {
    const habis = (Math.floor(kini() / JAM) + 3) * JAM;
    return `/api/berkas/${kunci}?h=${habis}&t=${cap("GET", kunci, habis, "")}`;
  },
};

export function periksaTautan(cara: "GET" | "PUT", kunci: string, q: URLSearchParams) {
  const [habis, ukuran] = [q.get("h") ?? "", q.get("u") ?? ""];
  return Number(habis) > kini() && samaKah(q.get("t") ?? "", cap(cara, kunci, habis, ukuran));
}
export const tulisBerkas = async (kunci: string, isi: Uint8Array) => {
  await mkdir(dirname(jalur(kunci)), { recursive: true });
  await writeFile(jalur(kunci), isi);
};
export const bacaBerkas = (kunci: string) => readFile(jalur(kunci)).catch(() => null);
