import { encode } from "uqr";
import { C, T, b } from "./dasar";
import { logoKecil } from "./merek";

export function jalurQr(teks: string) {
  const { data, size } = encode(teks, { ecc: "M", border: 0 });
  let d = "";
  data.forEach((baris, y) => {
    for (let x = 0; x < size; x++) {
      if (!baris[x]) continue;
      const awal = x;
      while (x + 1 < size && baris[x + 1]) x++;
      const n = x - awal + 1;
      d += `M${awal} ${y}h${n}v1h${-n}z`;
    }
  });
  return { d, ukuran: size };
}

export const qr = (teks: string, x: number, y: number, sisi: number, warna: string = C.tinta) => {
  const { d, ukuran } = jalurQr(teks);
  return `<path transform="translate(${x} ${y}) scale(${b((sisi / ukuran) * 1000) / 1000})" d="${d}" fill="${warna}"/>`;
};

export const AJAKAN = [
  "Foto dulu, baru prasmanan.",
  "Jangan pulang sebelum foto.",
  "Antrenya di HP masing-masing.",
  "Mejanya boleh ditinggal, fotonya jangan.",
] as const;

export type IsiKartu = {
  tautan: string;
  ajakan: string;
  nama: string;
  keterangan: string;
  kertas: string;
  teks: string;
  jumlah: number;
};
const KALI: Record<number, string> = {
  1: "Pindai, lalu pasang gaya.",
  3: "Pindai, lalu ganti gaya tiga kali.",
};
export const UKURAN_KARTU = { w: 420, h: 592 } as const;

function potongBaris(s: string, maks: number) {
  const baris: string[] = [""];
  for (const kata of s.split(" ")) {
    const akhir = baris.length - 1;
    if (baris[akhir] && (baris[akhir] + " " + kata).length > maks) baris.push(kata);
    else baris[akhir] = baris[akhir] ? `${baris[akhir]} ${kata}` : kata;
  }
  return baris;
}

export function kartuMeja(k: IsiKartu) {
  const { w, h } = UKURAN_KARTU;
  const baris = potongBaris(k.ajakan, 15).slice(0, 3);
  const besar = baris.length > 2 ? 38 : 46;
  const y0 = baris.length > 2 ? 62 : 74;
  const yQr = y0 + (baris.length - 1) * besar * 1.02 + 26;
  const sisi = 262;
  return (
    `<rect width="${w}" height="${h}" fill="${k.kertas}"/>` +
    baris
      .map((t, i) =>
        T(w / 2, y0 + i * besar * 1.02, t, besar, { f: "Gabarito", w: 900, c: k.teks, maks: w - 44 }),
      )
      .join("") +
    `<rect x="${(w - sisi) / 2}" y="${yQr}" width="${sisi}" height="${sisi}" fill="#fff"/>` +
    qr(k.tautan, (w - sisi) / 2 + 20, yQr + 20, sisi - 40) +
    T(w / 2, yQr + sisi + 34, KALI[k.jumlah] ?? "Pindai, lalu ganti gaya empat kali.", 18, {
      w: 700,
      c: k.teks,
      maks: w - 44,
    }) +
    T(w / 2, h - 62, k.nama, 22, { f: "Gabarito", w: 800, c: k.teks, maks: w - 44 }) +
    T(w / 2, h - 42, k.keterangan, 13, { w: 600, c: k.teks, maks: w - 44 }) +
    logoKecil(w / 2, h - 34, 22, k.teks)
  );
}
