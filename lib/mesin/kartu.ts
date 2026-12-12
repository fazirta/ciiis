import { kartuMeja, UKURAN_KARTU, type IsiKartu } from "../seni/kartu";
import { jadiBlob, kanvas, lukis, muatHuruf } from "./kanvas";
import { buatPdf } from "./pdf";

const A4 = { w: 2480, h: 3508 } as const;
const { w, h } = UKURAN_KARTU;

export async function jpegKartu(isi: IsiKartu) {
  const svg = kartuMeja(isi);
  await muatHuruf(svg);
  const skala = 3;
  const [el, ctx] = kanvas(w * skala, h * skala);
  ctx.scale(skala, skala);
  lukis(ctx, svg);
  return jadiBlob(el, "image/jpeg", 0.94);
}

export async function pdfKartu(isi: IsiKartu, per: 1 | 4, judul: string) {
  const svg = kartuMeja(isi);
  await muatHuruf(svg);
  const [el, ctx] = kanvas(A4.w, A4.h);
  ctx.fillStyle = isi.kertas;
  ctx.fillRect(0, 0, A4.w, A4.h);
  const kolom = per === 4 ? 2 : 1;
  const skala = Math.min(A4.w / kolom / w, A4.h / kolom / h);
  for (let i = 0; i < per; i++) {
    ctx.save();
    ctx.translate(((i % kolom) * A4.w) / kolom, (Math.floor(i / kolom) * A4.h) / kolom);
    ctx.scale(skala, skala);
    lukis(ctx, svg);
    ctx.restore();
  }
  if (per === 4) {
    ctx.strokeStyle = isi.teks;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 3;
    ctx.setLineDash([24, 24]);
    ctx.beginPath();
    ctx.moveTo(A4.w / 2, 0);
    ctx.lineTo(A4.w / 2, A4.h);
    ctx.moveTo(0, A4.h / 2);
    ctx.lineTo(A4.w, A4.h / 2);
    ctx.stroke();
  }
  const jpeg = new Uint8Array(await (await jadiBlob(el, "image/jpeg", 0.9)).arrayBuffer());
  const pdf = buatPdf([{ jpeg, px: A4.w, py: A4.h, lebarMm: 210, tinggiMm: 297 }], judul);
  return new Blob([pdf], { type: "application/pdf" });
}
