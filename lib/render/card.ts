import { tableCard, CARD_SIZE, type CardContent } from "../art/cards";
import { toBlob, canvas, paint, loadFonts } from "./canvas";
import { createPdf } from "./pdf";

const A4 = { w: 2480, h: 3508 } as const;
const { w, h } = CARD_SIZE;

export async function cardJpeg(content: CardContent) {
  const svg = tableCard(content);
  await loadFonts(svg);
  const scale = 3;
  const [el, ctx] = canvas(w * scale, h * scale);
  ctx.scale(scale, scale);
  paint(ctx, svg);
  return toBlob(el, "image/jpeg", 0.94);
}

export async function cardPdf(content: CardContent, perSheet: 1 | 4, title: string) {
  const svg = tableCard(content);
  await loadFonts(svg);
  const [el, ctx] = canvas(A4.w, A4.h);
  ctx.fillStyle = content.paper;
  ctx.fillRect(0, 0, A4.w, A4.h);
  const columns = perSheet === 4 ? 2 : 1;
  const scale = Math.min(A4.w / columns / w, A4.h / columns / h);
  for (let i = 0; i < perSheet; i++) {
    ctx.save();
    ctx.translate(((i % columns) * A4.w) / columns, (Math.floor(i / columns) * A4.h) / columns);
    ctx.scale(scale, scale);
    paint(ctx, svg);
    ctx.restore();
  }
  if (perSheet === 4) {
    ctx.strokeStyle = content.text;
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
  const jpeg = new Uint8Array(await (await toBlob(el, "image/jpeg", 0.9)).arrayBuffer());
  const pdf = createPdf([{ jpeg, px: A4.w, py: A4.h, widthMm: 210, heightMm: 297 }], title);
  return new Blob([pdf], { type: "application/pdf" });
}
