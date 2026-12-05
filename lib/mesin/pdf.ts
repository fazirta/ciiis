export type HalamanPdf = { jpeg: Uint8Array; px: number; py: number; lebarMm: number; tinggiMm: number };

const pt = (mm: number) => Math.round((mm * 72 * 100) / 25.4) / 100;

export function buatPdf(halaman: readonly HalamanPdf[], judul: string): Uint8Array<ArrayBuffer> {
  const enk = new TextEncoder();
  const potongan: Uint8Array[] = [];
  const letak: number[] = [];
  let panjang = 0;
  const tulis = (x: string | Uint8Array) => {
    const u = typeof x === "string" ? enk.encode(x) : x;
    potongan.push(u);
    panjang += u.length;
  };
  const objek = (n: number, isi: () => void) => {
    letak[n] = panjang;
    tulis(`${n} 0 obj\n`);
    isi();
    tulis("\nendobj\n");
  };
  const judulHex = Array.from(judul, (c) => c.charCodeAt(0).toString(16).padStart(4, "0")).join("");

  tulis("%PDF-1.4\n");
  tulis(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  objek(1, () => tulis("<</Type/Catalog/Pages 2 0 R>>"));
  objek(2, () =>
    tulis(
      `<</Type/Pages/Count ${halaman.length}/Kids[${halaman.map((_, i) => `${4 + i * 3} 0 R`).join(" ")}]>>`,
    ),
  );
  objek(3, () => tulis(`<</Title<FEFF${judulHex}>/Producer(Ciiis)>>`));
  halaman.forEach((h, i) => {
    const n = 4 + i * 3;
    const [w, t] = [pt(h.lebarMm), pt(h.tinggiMm)];
    const gambar = `q ${w} 0 0 ${t} 0 0 cm /G Do Q`;
    objek(n, () =>
      tulis(
        `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${t}]/Resources<</XObject<</G ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`,
      ),
    );
    objek(n + 1, () => tulis(`<</Length ${gambar.length}>>stream\n${gambar}\nendstream`));
    objek(n + 2, () => {
      tulis(
        `<</Type/XObject/Subtype/Image/Width ${h.px}/Height ${h.py}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${h.jpeg.length}>>stream\n`,
      );
      tulis(h.jpeg);
      tulis("\nendstream");
    });
  });

  const awal = panjang;
  const total = 4 + halaman.length * 3;
  tulis(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let n = 1; n < total; n++) tulis(`${String(letak[n]).padStart(10, "0")} 00000 n \n`);
  tulis(`trailer<</Size ${total}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${awal}\n%%EOF\n`);

  const hasil = new Uint8Array(panjang);
  let i = 0;
  for (const p of potongan) {
    hasil.set(p, i);
    i += p.length;
  }
  return hasil;
}
