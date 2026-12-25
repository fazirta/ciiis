const JFIF = [0x4a, 0x46, 0x49, 0x46, 0x00];

export function setDpi(data: Uint8Array, dpi: number): Uint8Array {
  if (data[0] !== 0xff || data[1] !== 0xd8) return data;
  const [hi, lo] = [dpi >> 8, dpi & 255];
  const hasJfif = data[2] === 0xff && data[3] === 0xe0 && JFIF.every((v, i) => data[6 + i] === v);
  if (hasJfif) {
    const result = data.slice();
    result.set([1, hi, lo, hi, lo], 13);
    return result;
  }
  const header = [0xff, 0xe0, 0x00, 0x10, ...JFIF, 0x01, 0x01, 0x01, hi, lo, hi, lo, 0x00, 0x00];
  const result = new Uint8Array(data.length + header.length);
  result.set(data.subarray(0, 2));
  result.set(header, 2);
  result.set(data.subarray(2), 2 + header.length);
  return result;
}

export const jpegWithDpi = async (blob: Blob, dpi: number) =>
  new Blob([setDpi(new Uint8Array(await blob.arrayBuffer()), dpi) as BlobPart], { type: "image/jpeg" });
