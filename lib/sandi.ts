const enk = new TextEncoder();
const dek = new TextDecoder();

export const keBase64 = (b: Uint8Array) =>
  btoa(Array.from(b, (x) => String.fromCharCode(x)).join(""))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

export const kunciBaru = () => keBase64(crypto.getRandomValues(new Uint8Array(18)));

const cerna = async (tujuan: string, kunci: string) =>
  new Uint8Array(await crypto.subtle.digest("SHA-256", enk.encode(`ciiis/${tujuan}/${kunci}`)));

export const aksesDari = async (kunci: string) => keBase64(await cerna("akses", kunci));
const kunciAes = async (kunci: string) =>
  crypto.subtle.importKey("raw", await cerna("isi", kunci), "AES-GCM", false, ["encrypt", "decrypt"]);

export async function kemas<T>(kunci: string, kepala: T, berkas: readonly Blob[]) {
  const isi = await Promise.all(berkas.map(async (b) => new Uint8Array(await b.arrayBuffer())));
  const info = enk.encode(JSON.stringify({ kepala, ukuran: isi.map((x) => x.length) }));
  const polos = new Uint8Array(4 + info.length + isi.reduce((n, x) => n + x.length, 0));
  new DataView(polos.buffer).setUint32(0, info.length);
  polos.set(info, 4);
  let i = 4 + info.length;
  for (const x of isi) {
    polos.set(x, i);
    i += x.length;
  }
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sandi = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await kunciAes(kunci), polos);
  return new Blob([iv, sandi], { type: "application/octet-stream" });
}

export async function bongkar<T>(kunci: string, data: ArrayBuffer): Promise<{ kepala: T; berkas: Blob[] }> {
  const iv = data.slice(0, 12);
  const polos = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, await kunciAes(kunci), data.slice(12));
  const n = new DataView(polos).getUint32(0);
  const { kepala, ukuran } = JSON.parse(dek.decode(polos.slice(4, 4 + n))) as {
    kepala: T;
    ukuran: number[];
  };
  let i = 4 + n;
  const berkas = ukuran.map((u) => {
    const b = new Blob([polos.slice(i, i + u)], { type: "image/jpeg" });
    i += u;
    return b;
  });
  return { kepala, berkas };
}
