const JFIF = [0x4a, 0x46, 0x49, 0x46, 0x00];

export function tandaiDpi(data: Uint8Array, dpi: number): Uint8Array {
  if (data[0] !== 0xff || data[1] !== 0xd8) return data;
  const [hi, lo] = [dpi >> 8, dpi & 255];
  const punya = data[2] === 0xff && data[3] === 0xe0 && JFIF.every((v, i) => data[6 + i] === v);
  if (punya) {
    const hasil = data.slice();
    hasil.set([1, hi, lo, hi, lo], 13);
    return hasil;
  }
  const kepala = [0xff, 0xe0, 0x00, 0x10, ...JFIF, 0x01, 0x01, 0x01, hi, lo, hi, lo, 0x00, 0x00];
  const hasil = new Uint8Array(data.length + kepala.length);
  hasil.set(data.subarray(0, 2));
  hasil.set(kepala, 2);
  hasil.set(data.subarray(2), 2 + kepala.length);
  return hasil;
}

export const jpegDpi = async (b: Blob, dpi: number) =>
  new Blob([tandaiDpi(new Uint8Array(await b.arrayBuffer()), dpi) as BlobPart], { type: "image/jpeg" });
