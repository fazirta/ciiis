const encoder = new TextEncoder();
const decoder = new TextDecoder();

export const toBase64 = (bytes: Uint8Array) =>
  btoa(Array.from(bytes, (x) => String.fromCharCode(x)).join(""))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

export const newKey = () => toBase64(crypto.getRandomValues(new Uint8Array(18)));

const digest = async (purpose: string, key: string) =>
  new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(`ciiis/${purpose}/${key}`)));

export const accessTokenFrom = async (key: string) => toBase64(await digest("access", key));
const aesKey = async (key: string) =>
  crypto.subtle.importKey("raw", await digest("content", key), "AES-GCM", false, ["encrypt", "decrypt"]);

export async function pack<T>(key: string, header: T, files: readonly Blob[]) {
  const parts = await Promise.all(files.map(async (blob) => new Uint8Array(await blob.arrayBuffer())));
  const info = encoder.encode(JSON.stringify({ header, sizes: parts.map((x) => x.length) }));
  const plain = new Uint8Array(4 + info.length + parts.reduce((n, x) => n + x.length, 0));
  new DataView(plain.buffer).setUint32(0, info.length);
  plain.set(info, 4);
  let i = 4 + info.length;
  for (const x of parts) {
    plain.set(x, i);
    i += x.length;
  }
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey(key), plain);
  return new Blob([iv, cipher], { type: "application/octet-stream" });
}

export async function unpack<T>(key: string, data: ArrayBuffer): Promise<{ header: T; files: Blob[] }> {
  const iv = data.slice(0, 12);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, await aesKey(key), data.slice(12));
  const n = new DataView(plain).getUint32(0);
  const { header, sizes } = JSON.parse(decoder.decode(plain.slice(4, 4 + n))) as {
    header: T;
    sizes: number[];
  };
  let i = 4 + n;
  const files = sizes.map((size) => {
    const blob = new Blob([plain.slice(i, i + size)], { type: "image/jpeg" });
    i += size;
    return blob;
  });
  return { header, files };
}
