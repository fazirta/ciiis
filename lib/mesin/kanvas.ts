import type { Huruf } from "../seni/dasar";

type Simpul = { tag: string; attr: Record<string, string>; anak: Simpul[]; teks: string };
type Gaya = {
  fill: string;
  stroke: string;
  tebal: number;
  ujung: CanvasLineCap;
  sudut: CanvasLineJoin;
  warna: string;
};
export type Ctx = CanvasRenderingContext2D;

const POLA_TAG = /<(\/?)([a-zA-Z]+)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>|([^<]+)/g;
const POLA_ATTR = /([\w:-]+)="([^"]*)"/g;
const POLA_UBAH = /(translate|rotate|scale)\(([^)]*)\)/g;

const PRESISI = 16;

const ingatan = new Map<string, Simpul[]>();
const jalur = new Map<string, Path2D>();

const lepas = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

export function urai(svg: string): Simpul[] {
  const ada = ingatan.get(svg);
  if (ada) return ada;
  const akar: Simpul = { tag: "", attr: {}, anak: [], teks: "" };
  const tumpuk = [akar];
  for (const [, tutup, tag, attr, sendiri, teks] of svg.matchAll(POLA_TAG)) {
    const induk = tumpuk[tumpuk.length - 1];
    if (teks !== undefined) {
      induk.teks += lepas(teks);
    } else if (tutup) {
      tumpuk.pop();
    } else {
      const simpul: Simpul = {
        tag,
        attr: Object.fromEntries(Array.from(attr.matchAll(POLA_ATTR), (m) => [m[1], m[2]])),
        anak: [],
        teks: "",
      };
      induk.anak.push(simpul);
      if (!sendiri) tumpuk.push(simpul);
    }
  }
  if (ingatan.size > 400) ingatan.clear();
  ingatan.set(svg, akar.anak);
  return akar.anak;
}

const VARIABEL: Record<Huruf, string> = {
  Gabarito: "--font-gabarito",
  Jakarta: "--font-jakarta",
  Mono: "--font-mono",
  Spidol: "--font-spidol",
  Ketik: "--font-ketik",
};
const keluarga = new Map<string, string>();

export function keluargaHuruf(nama: string) {
  let f = keluarga.get(nama);
  if (!f) {
    const v = VARIABEL[nama as Huruf];
    f = (v && getComputedStyle(document.documentElement).getPropertyValue(v).trim()) || "sans-serif";
    keluarga.set(nama, f);
  }
  return f;
}

export async function muatHuruf(svg: string) {
  const perlu = new Set<string>();
  for (const m of svg.matchAll(/font-family="(\w+)" font-weight="(\d+)"/g)) perlu.add(`${m[2]}|${m[1]}`);
  await Promise.all(
    Array.from(perlu, (p) => {
      const [tebal, nama] = p.split("|");
      const utama = keluargaHuruf(nama).split(",")[0];
      return document.fonts.load(`${tebal} 24px ${utama}`, "Aa1").catch(() => []);
    }),
  );
}

const jalurDari = (d: string) => {
  let p = jalur.get(d);
  if (!p) {
    p = new Path2D(d);
    if (jalur.size > 3000) jalur.clear();
    jalur.set(d, p);
  }
  return p;
};
const angka = (s: string | undefined, awal = 0) => (s === undefined ? awal : Number(s));

function ubah(ctx: Ctx, t: string | undefined) {
  if (!t) return;
  for (const [, jenis, isi] of t.matchAll(POLA_UBAH)) {
    const [a, b, c] = isi
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (jenis === "translate") ctx.translate(a, b || 0);
    else if (jenis === "scale") ctx.scale(a, b ?? a);
    else {
      if (c !== undefined) ctx.translate(b, c);
      ctx.rotate((a * Math.PI) / 180);
      if (c !== undefined) ctx.translate(-b, -c);
    }
  }
}

function lukisTeks(ctx: Ctx, n: Simpul, g: Gaya) {
  const a = n.attr;
  const ukuran = angka(a["font-size"], 12) * PRESISI;
  const susun = (u: number) =>
    `${a["font-weight"] ?? 500} ${u}px ${keluargaHuruf(a["font-family"] ?? "Jakarta")}`;
  ctx.font = susun(ukuran);
  ctx.textAlign = a["text-anchor"] === "middle" ? "center" : a["text-anchor"] === "end" ? "right" : "left";
  ctx.textBaseline = "alphabetic";
  const maks = angka(a["data-maks"], Infinity) * PRESISI;
  const lebar = ctx.measureText(n.teks).width;
  if (lebar > maks) ctx.font = susun((ukuran * maks) / lebar);
  const x = angka(a.x) * PRESISI;
  const y = angka(a.y) * PRESISI;
  ctx.scale(1 / PRESISI, 1 / PRESISI);
  if (g.stroke !== "none") {
    ctx.lineWidth = g.tebal * PRESISI;
    ctx.lineJoin = "round";
    ctx.strokeStyle = g.stroke;
    ctx.strokeText(n.teks, x, y);
  }
  if (g.fill !== "none") {
    ctx.fillStyle = g.fill;
    ctx.fillText(n.teks, x, y);
  }
}

function bentuk(n: Simpul): Path2D | null {
  const a = n.attr;
  if (n.tag === "path") return jalurDari(a.d);
  const p = new Path2D();
  if (n.tag === "circle") p.arc(angka(a.cx), angka(a.cy), angka(a.r), 0, Math.PI * 2);
  else if (n.tag === "ellipse")
    p.ellipse(angka(a.cx), angka(a.cy), angka(a.rx), angka(a.ry), 0, 0, Math.PI * 2);
  else if (n.tag === "rect") {
    const [w, h] = [angka(a.width), angka(a.height)];
    const r = Math.min(angka(a.rx), w / 2, h / 2);
    if (r > 0) p.roundRect(angka(a.x), angka(a.y), w, h, r);
    else p.rect(angka(a.x), angka(a.y), w, h);
  } else return null;
  return p;
}

function lukisSimpul(ctx: Ctx, n: Simpul, w: Gaya) {
  const a = n.attr;
  const warna = a.color ?? w.warna;
  const pakai = (s: string) => (s === "currentColor" ? warna : s);
  const g: Gaya = {
    warna,
    fill: pakai(a.fill ?? w.fill),
    stroke: pakai(a.stroke ?? w.stroke),
    tebal: angka(a["stroke-width"], w.tebal),
    ujung: (a["stroke-linecap"] as CanvasLineCap) ?? w.ujung,
    sudut: (a["stroke-linejoin"] as CanvasLineJoin) ?? w.sudut,
  };
  ctx.save();
  ubah(ctx, a.transform);
  if (a.opacity) ctx.globalAlpha *= Number(a.opacity);
  if (n.tag === "g") {
    for (const anak of n.anak) lukisSimpul(ctx, anak, g);
  } else if (n.tag === "text") {
    lukisTeks(ctx, n, g);
  } else {
    const p = bentuk(n);
    if (p) {
      if (g.fill !== "none") {
        ctx.fillStyle = g.fill;
        ctx.fill(p, a["fill-rule"] === "evenodd" ? "evenodd" : "nonzero");
      }
      if (g.stroke !== "none") {
        ctx.strokeStyle = g.stroke;
        ctx.lineWidth = g.tebal;
        ctx.lineCap = g.ujung;
        ctx.lineJoin = g.sudut;
        ctx.setLineDash(a["stroke-dasharray"] ? a["stroke-dasharray"].split(/[\s,]+/).map(Number) : []);
        ctx.stroke(p);
      }
    }
  }
  ctx.restore();
}

export function lukis(ctx: Ctx, svg: string) {
  const awal: Gaya = { fill: "#000", stroke: "none", tebal: 1, ujung: "butt", sudut: "miter", warna: "#000" };
  for (const n of urai(svg)) lukisSimpul(ctx, n, awal);
}

export function kanvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = Math.round(w);
  el.height = Math.round(h);
  const ctx = el.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia");
  ctx.imageSmoothingQuality = "high";
  return [el, ctx] as const;
}

export const jadiBlob = (el: HTMLCanvasElement, jenis = "image/jpeg", mutu = 0.92) =>
  new Promise<Blob>((oke, gagal) =>
    el.toBlob((b) => (b ? oke(b) : gagal(new Error("Gambar gagal dibuat"))), jenis, mutu),
  );
