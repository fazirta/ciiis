"use client";

import { useEffect } from "react";
import {
  DAFTAR_FRAME,
  FRAME,
  KOTAK_SEBELAHAN,
  WARNA_SEBELAHAN,
  frameSebelahan,
  isianAwal,
  type Frame,
} from "@/lib/frame";
import { cariFilter, penyaring } from "@/lib/mesin/filter";
import { jadiBlob, kanvas, lukis, muatHuruf } from "@/lib/mesin/kanvas";
import { rakitStrip, TENGAH, type FotoSiap } from "@/lib/mesin/strip";
import { NASKAH, SAMBUNG } from "@/lib/naskah";
import { C, T } from "@/lib/seni/dasar";
import { LOGO_KOTAK, isiIkon, isiLogo } from "@/lib/seni/merek";
import { fotoContoh, lebarAdegan, type OpsiAdegan } from "@/lib/seni/orang";

const SKALA = 5;

function potret(o: OpsiAdegan & { w: number; h: number }, filter = "asli"): FotoSiap {
  const [el, ctx] = kanvas(o.w * SKALA, o.h * SKALA);
  ctx.scale((o.h * SKALA) / 120, (o.h * SKALA) / 120);
  lukis(ctx, fotoContoh(o));
  const f = cariFilter(filter);
  if (f.resep) {
    const [saring, c] = kanvas(el.width, el.height);
    c.drawImage(penyaring()!.saring(el, el.width, el.height, f), 0, 0);
    return { gambar: saring, w: el.width, h: el.height, geser: TENGAH, cermin: false };
  }
  return { gambar: el, w: el.width, h: el.height, geser: TENGAH, cermin: false };
}

async function strip(f: Frame, skala: number, ubah: Record<string, string> = {}) {
  const g = f.buat(f.warna[0], { ...isianAwal(f, "14 Februari 2027"), ...ubah }, { tanda: true });
  const n = NASKAH[f.naskah];
  const foto = Array.from({ length: f.jumlah }, (_, i) => {
    const s = g.slot.find((x) => x.foto === i)!;
    return potret(
      {
        w: s.w,
        h: s.h,
        geng: n.geng,
        pose: n.adegan[i].pose,
        bg: f.latarContoh[i % f.latarContoh.length],
      },
      f.filter,
    );
  });
  return rakitStrip(
    { frame: g, foto, prop: (s) => n.adegan[s.foto % f.jumlah].prop(lebarAdegan(s.w, s.h)) },
    skala,
  );
}

async function sebelahan(id: keyof typeof SAMBUNG, skala: number) {
  const { w, h } = KOTAK_SEBELAHAN;
  const W = lebarAdegan(w, h);
  const n = SAMBUNG[id];
  const g = frameSebelahan(
    WARNA_SEBELAHAN[0],
    { kiri: "Yogyakarta", kanan: "Makassar", bawah: "Jaraknya 1.040 km, fotonya sebelahan." },
    { tanda: true },
  );
  const foto = Array.from({ length: 8 }, (_, i) =>
    potret({
      w,
      h,
      geng: i % 2 ? "dimas" : "rani",
      pose: [n.adegan[i >> 1].pose(i % 2 ? -1 : 1, w, h)],
      bg: i % 2 ? C.biru : C.merah,
    }),
  );
  return rakitStrip(
    {
      frame: g,
      foto,
      prop: (s) =>
        `<g transform="translate(${s.foto % 2 ? 0 : W} 0)">${n.adegan[s.foto >> 1].prop(W * 2)}</g>`,
    },
    skala,
  );
}

function ikon(ukuran: number) {
  const [el, ctx] = kanvas(ukuran, ukuran);
  ctx.scale(ukuran / 100, ukuran / 100);
  lukis(ctx, isiIkon(ukuran > 64));
  return el;
}

async function kartuBagikan() {
  const [el, ctx] = kanvas(1200, 630);
  const isi = `<rect width="700" height="630" fill="${C.merah}"/><rect x="700" width="500" height="630" fill="${C.biru}"/>`;
  lukis(ctx, isi);
  const [, , lw, lh] = LOGO_KOTAK.split(" ").map(Number);
  ctx.save();
  ctx.translate(64, 56);
  ctx.scale(104 / lh, 104 / lh);
  ctx.translate(0, 60);
  lukis(ctx, `<g color="#fff">${isiLogo(C.merah)}</g>`);
  ctx.restore();
  void lw;
  const judul = ["Pas foto,", "tapi boleh", "ketawa."]
    .map((t, i) => T(60, 300 + i * 112, t, 118, { f: "Gabarito", w: 800, c: "#fff", a: "start" }))
    .join("");
  await muatHuruf(judul);
  lukis(ctx, judul);
  const letak: [Frame, number, number, number][] = [
    [FRAME.bukber, 800, 330, -7],
    [FRAME.polos, 985, 310, 4],
  ];
  for (const [f, x, y, r] of letak) {
    const s = await strip(f, 2);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((r * Math.PI) / 180);
    ctx.shadowColor = "rgba(0,0,0,.28)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.drawImage(s, -115, -345, 230, 690);
    ctx.restore();
  }
  return el;
}

const alamatData = async (el: HTMLCanvasElement, jenis: string, mutu?: number) => {
  const b = await jadiBlob(el, jenis, mutu);
  return new Promise<string>((oke) => {
    const r = new FileReader();
    r.onload = () => oke(String(r.result));
    r.readAsDataURL(b);
  });
};

export function Pembuat() {
  useEffect(() => {
    const kerja: Record<string, () => Promise<string>> = {
      "app/icon.png": async () => alamatData(ikon(64), "image/png"),
      "app/apple-icon.png": async () => alamatData(ikon(180), "image/png"),
      "public/ikon-192.png": async () => alamatData(ikon(192), "image/png"),
      "public/ikon-512.png": async () => alamatData(ikon(512), "image/png"),
      "app/opengraph-image.png": async () => alamatData(await kartuBagikan(), "image/png"),
      "public/contoh/sebelahan.webp": async () =>
        alamatData(await sebelahan("kangen", 2.4), "image/webp", 0.86),
    };
    for (const f of DAFTAR_FRAME)
      kerja[`public/contoh/${f.id}.webp`] = async () =>
        alamatData(await strip(f, f.id === "ktp" ? 1.6 : 2.4), "image/webp", 0.86);
    Object.assign(window, { daftarContoh: Object.keys(kerja), buatContoh: (k: string) => kerja[k]() });
  }, []);
  return <p className="p-8">Jalankan npm run gambar.</p>;
}
