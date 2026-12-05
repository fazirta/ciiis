import { KOTAK_SEBELAHAN, WARNA_SEBELAHAN, frameSebelahan } from "../frame";
import { SAMBUNG, type IdSambung } from "../naskah";
import { C } from "./dasar";
import { fotoContoh, lebarAdegan } from "./orang";

const potong = (id: string, s: { x: number; y: number; w: number; h: number; r?: number }, isi: string) =>
  `<clipPath id="${id}"><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r ?? 0}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${s.x} ${s.y}) scale(${s.h / 120})">${isi}</g></g>`;

export function stripSebelahanSvg(
  id: IdSambung,
  t: { kiri: string; kanan: string; bawah: string },
  sisi?: "kiri" | "kanan",
) {
  const { w, h } = KOTAK_SEBELAHAN;
  const W = lebarAdegan(w, h);
  const g = frameSebelahan(WARNA_SEBELAHAN[0], t, { tanda: true });
  const foto = g.slot
    .map((s, i) => {
      const kiri = i % 2 === 0;
      if (sisi && kiri !== (sisi === "kiri")) return "";
      const a = SAMBUNG[id].adegan[i >> 1];
      return potong(
        `${id}${sisi ?? ""}${i}`,
        s,
        fotoContoh({
          w,
          h,
          geng: kiri ? "rani" : "dimas",
          pose: [a.pose(kiri ? 1 : -1, w, h)],
          bg: kiri ? C.merah : C.biru,
        }) + `<g transform="translate(${kiri ? W : 0} 0)">${a.prop(W * 2)}</g>`,
      );
    })
    .join("");
  return { w: g.w, h: g.h, isi: g.bawah + foto + g.atas };
}
