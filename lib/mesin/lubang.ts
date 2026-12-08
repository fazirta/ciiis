import type { Slot } from "../frame";

const SISI = 420;
const AMBANG = 40;

type Kotak = { x0: number; y0: number; x1: number; y1: number; luas: number; tepi: boolean };

export function cariLubang(alfa: Uint8ClampedArray, w: number, h: number): Kotak[] {
  const tanda = new Uint8Array(w * h);
  const hasil: Kotak[] = [];
  const antre: number[] = [];
  for (let awal = 0; awal < w * h; awal++) {
    if (tanda[awal] || alfa[awal * 4 + 3] >= AMBANG) continue;
    const k: Kotak = { x0: w, y0: h, x1: 0, y1: 0, luas: 0, tepi: false };
    tanda[awal] = 1;
    antre.push(awal);
    while (antre.length) {
      const i = antre.pop()!;
      const x = i % w;
      const y = (i - x) / w;
      k.luas++;
      k.x0 = Math.min(k.x0, x);
      k.x1 = Math.max(k.x1, x);
      k.y0 = Math.min(k.y0, y);
      k.y1 = Math.max(k.y1, y);
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) k.tepi = true;
      const tetangga = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w];
      for (const t of tetangga) {
        if (t < 0 || t >= w * h || tanda[t] || alfa[t * 4 + 3] >= AMBANG) continue;
        tanda[t] = 1;
        antre.push(t);
      }
    }
    hasil.push(k);
  }
  return hasil;
}

export function susunLubang(lubang: readonly Kotak[], w: number, h: number, lebar: number): Slot[] {
  const cukup = lubang.filter((k) => k.luas > w * h * 0.012);
  const dalam = cukup.filter((k) => !k.tepi);
  const pakai = (dalam.length ? dalam : cukup).sort((a, b) => b.luas - a.luas).slice(0, 6);
  const s = lebar / w;
  const slot = pakai.map((k) => ({
    x: Math.max(0, k.x0 - 1.5) * s,
    y: Math.max(0, k.y0 - 1.5) * s,
    w: (Math.min(w, k.x1 + 2.5) - Math.max(0, k.x0 - 1.5)) * s,
    h: (Math.min(h, k.y1 + 2.5) - Math.max(0, k.y0 - 1.5)) * s,
  }));
  slot.sort((a, b) =>
    Math.abs(a.y + a.h / 2 - b.y - b.h / 2) < Math.min(a.h, b.h) / 2 ? a.x - b.x : a.y - b.y,
  );
  return slot.map((x, foto) => ({ ...x, foto }));
}

export async function bacaHamparan(berkas: Blob) {
  const g = await createImageBitmap(berkas);
  const skala = Math.min(1, SISI / Math.max(g.width, g.height));
  const [w, h] = [Math.round(g.width * skala), Math.round(g.height * skala)];
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  const ctx = el.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(g, 0, 0, w, h);
  const lebar = g.width / g.height < 0.45 ? 200 : 400;
  const tinggi = Math.round((lebar * g.height) / g.width);
  g.close();
  const slot = susunLubang(cariLubang(ctx.getImageData(0, 0, w, h).data, w, h), w, h, lebar);
  return { gambar: berkas, w: lebar, h: tinggi, slot };
}
