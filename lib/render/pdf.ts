export type PdfPage = { jpeg: Uint8Array; px: number; py: number; widthMm: number; heightMm: number };

const pt = (mm: number) => Math.round((mm * 72 * 100) / 25.4) / 100;

export function createPdf(pages: readonly PdfPage[], title: string): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const write = (data: string | Uint8Array) => {
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    chunks.push(bytes);
    length += bytes.length;
  };
  const addObject = (n: number, body: () => void) => {
    offsets[n] = length;
    write(`${n} 0 obj\n`);
    body();
    write("\nendobj\n");
  };
  const titleHex = Array.from(title, (c) => c.charCodeAt(0).toString(16).padStart(4, "0")).join("");

  write("%PDF-1.4\n");
  write(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  addObject(1, () => write("<</Type/Catalog/Pages 2 0 R>>"));
  addObject(2, () =>
    write(`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => `${4 + i * 3} 0 R`).join(" ")}]>>`),
  );
  addObject(3, () => write(`<</Title<FEFF${titleHex}>/Producer(Ciiis)>>`));
  pages.forEach((page, i) => {
    const n = 4 + i * 3;
    const [w, h] = [pt(page.widthMm), pt(page.heightMm)];
    const image = `q ${w} 0 0 ${h} 0 0 cm /G Do Q`;
    addObject(n, () =>
      write(
        `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</G ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`,
      ),
    );
    addObject(n + 1, () => write(`<</Length ${image.length}>>stream\n${image}\nendstream`));
    addObject(n + 2, () => {
      write(
        `<</Type/XObject/Subtype/Image/Width ${page.px}/Height ${page.py}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${page.jpeg.length}>>stream\n`,
      );
      write(page.jpeg);
      write("\nendstream");
    });
  });

  const start = length;
  const total = 4 + pages.length * 3;
  write(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let n = 1; n < total; n++) write(`${String(offsets[n]).padStart(10, "0")} 00000 n \n`);
  write(`trailer<</Size ${total}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${start}\n%%EOF\n`);

  const result = new Uint8Array(length);
  let i = 0;
  for (const chunk of chunks) {
    result.set(chunk, i);
    i += chunk.length;
  }
  return result;
}
