import { NASKAH } from "../naskah";
import type { Klip, Rancangan } from "../rancangan";
import { C } from "../seni/dasar";
import { logoKecil } from "../seni/merek";
import { nadaBip, nadaCekrek } from "../suara";
import { tunggu } from "../tunggu";
import { isiRancangan, letakStory, lukisBerbayang, lukisLatar, type IdLatar } from "./keluaran";
import { kanvas, keluargaHuruf, lukis, type Ctx } from "./kanvas";
import { areaPotong, rakitStrip, TENGAH } from "./strip";

const [LEBAR, TINGGI, FPS, BITRATE] = [1080, 1920, 30, 7_000_000];
const [MAKS_KLIP, JEDA_KLIP, BEKU, TANPA_KLIP, AKHIR] = [12, 0.1, 0.8, 1.15, 2.6];
const TENGAH_Y = 890;

type Jendela = { x: number; y: number; w: number; h: number; r: number };
type Babak = {
  mulai: number;
  cekrek: number;
  usai: number;
  klip: ImageBitmap[];
  cermin: boolean;
  jendela: Jendela;
  tepi: number;
  beku: HTMLCanvasElement;
  arahan: string;
};
type Film = { lama: number; babak: Babak[]; lukis: (ctx: Ctx, t: number) => void; tutup: () => void };
export type OpsiVideo = { latar: IdLatar; sinyal: AbortSignal; maju: (n: number) => void };

const pantul = (p: number) => 1 + 2.3 * (p - 1) ** 3 + 1.3 * (p - 1) ** 2;
const bagian = (t: number, mulai: number, lama: number) => Math.min(1, Math.max(0, (t - mulai) / lama));

const bukaKlip = async (k: Klip | undefined) =>
  k ? Promise.all(k.gambar.slice(-MAKS_KLIP).map((b) => createImageBitmap(b))) : [];

function lukisArahan(ctx: Ctx, teks: string, y: number, besar: number) {
  if (!teks) return;
  ctx.save();
  let ukuran = 68;
  const huruf = () => `900 ${ukuran}px ${keluargaHuruf("Gabarito")}`;
  ctx.font = huruf();
  const muat = ctx.measureText(teks).width;
  if (muat > 850) {
    ukuran *= 850 / muat;
    ctx.font = huruf();
  }
  const w = ctx.measureText(teks).width + 88;
  ctx.translate(LEBAR / 2, y);
  ctx.scale(besar, besar);
  ctx.fillStyle = C.kuning;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -60, w, 120, 60);
  ctx.fill();
  ctx.fillStyle = C.tinta;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(teks, 0, 4);
  ctx.restore();
}

async function siapkanFilm(r: Rancangan, latar: IdLatar): Promise<Film> {
  const isi = await isiRancangan(r, 1400);
  const alas = kanvas(LEBAR, TINGGI);
  const { logo } = lukisLatar(alas[1], latar, LEBAR, TINGGI);
  const l = letakStory(isi.frame);
  const strip = await rakitStrip(isi, l.skala);

  const babak: Babak[] = [];
  let t = 0;
  for (let i = 0; i < isi.foto.length; i++) {
    const asal = r.foto[i];
    const s = isi.frame.slot.find((x) => x.foto === i) ?? isi.frame.slot[0];
    const skala = Math.min(960 / s.w, 1000 / s.h);
    const m = s.h * 0.16;
    const [w, h] = [s.w * skala, s.h * skala];
    const beku = await rakitStrip(
      {
        frame: { w: s.w + m * 2, h: s.h + m * 2, bawah: "", atas: "", slot: [{ ...s, x: m, y: m, foto: 0 }] },
        foto: [isi.foto[i]],
        prop: () => isi.prop?.({ ...s, foto: i }) ?? "",
      },
      skala,
    );
    const klip = await bukaKlip(asal.klip);
    const cekrek = t + klip.length * JEDA_KLIP;
    const usai = cekrek + (klip.length ? BEKU : TANPA_KLIP);
    babak.push({
      mulai: t,
      cekrek,
      usai,
      klip,
      cermin: asal.cermin,
      jendela: { x: (LEBAR - w) / 2, y: TENGAH_Y - h / 2, w, h, r: (s.r ?? 0) * skala },
      tepi: m * skala,
      beku,
      arahan: asal.adegan ? NASKAH[asal.adegan.naskah].adegan[asal.adegan.i].arahan : "",
    });
    t = usai;
  }

  const kecil = { w: 150, h: 112, jarak: 18 };
  const lebarBaris = babak.length * (kecil.w + kecil.jarak) - kecil.jarak;
  const lukisBaris = (ctx: Ctx, kini: number) => {
    if (babak.length < 2) return;
    babak.forEach((b, i) => {
      const x = (LEBAR - lebarBaris) / 2 + i * (kecil.w + kecil.jarak);
      const sudah = kini >= b.cekrek;
      ctx.fillStyle = "rgba(20,20,20,.28)";
      ctx.fillRect(x, 1470, kecil.w, kecil.h);
      if (!sudah) return;
      const p = pantul(bagian(kini, b.cekrek, 0.3));
      const a = areaPotong(b.jendela.w, b.jendela.h, kecil.w, kecil.h, TENGAH);
      const [w, h] = [kecil.w * p, kecil.h * p];
      ctx.drawImage(
        b.beku,
        b.tepi + a.x,
        b.tepi + a.y,
        a.w,
        a.h,
        x + (kecil.w - w) / 2,
        1470 + (kecil.h - h) / 2,
        w,
        h,
      );
    });
  };

  const lukisBabak = (ctx: Ctx, b: Babak, kini: number) => {
    const j = b.jendela;
    if (kini < b.cekrek) {
      const g = b.klip[Math.min(b.klip.length - 1, Math.floor((kini - b.mulai) / JEDA_KLIP))];
      const a = areaPotong(g.width, g.height, j.w, j.h, TENGAH);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(j.x, j.y, j.w, j.h, Math.min(j.r, j.w / 2, j.h / 2));
      ctx.clip();
      if (b.cermin) {
        ctx.translate(LEBAR, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(g, a.x, a.y, a.w, a.h, j.x, j.y, j.w, j.h);
      ctx.restore();
    } else {
      ctx.drawImage(b.beku, j.x - b.tepi, j.y - b.tepi);
      const kilat = 1 - bagian(kini, b.cekrek, 0.28);
      if (kilat > 0) {
        ctx.save();
        ctx.globalAlpha = kilat;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.roundRect(j.x, j.y, j.w, j.h, Math.min(j.r, j.w / 2, j.h / 2));
        ctx.fill();
        ctx.restore();
      }
    }
    lukisArahan(ctx, b.arahan, j.y - 110, 0.7 + 0.3 * pantul(bagian(kini, b.mulai, 0.26)));
  };

  const miring = isi.frame.w === 200 ? -2 : 0;
  return {
    lama: t + AKHIR,
    babak,
    lukis: (ctx, kini) => {
      ctx.drawImage(alas[0], 0, 0);
      const b = babak.find((x) => kini < x.usai);
      if (b) {
        lukisBabak(ctx, b, kini);
        lukisBaris(ctx, kini);
        return;
      }
      const p = pantul(bagian(kini, t, 0.55));
      lukisBerbayang(ctx, strip, l.x, l.y - (1 - p) * TINGGI, l.w, l.h, miring);
      if (r.tanda) lukis(ctx, logoKecil(540, 1770, 84, logo));
    },
    tutup: () => babak.forEach((b) => b.klip.forEach((k) => k.close())),
  };
}

async function buatBunyi(f: Film) {
  if (typeof AudioEncoder === "undefined") return null;
  const c = new OfflineAudioContext(1, Math.ceil(f.lama * 48000), 48000);
  for (const b of f.babak) {
    if (b.klip.length) nadaBip(c, b.mulai + 0.02, 1180);
    nadaCekrek(c, b.cekrek);
  }
  return c.startRendering();
}

async function sandikan(f: Film, el: HTMLCanvasElement, ctx: Ctx, { sinyal, maju }: OpsiVideo) {
  const m = await import("mediabunny");
  const codec = await m.getFirstEncodableVideoCodec(["avc", "hevc", "vp9", "av1"], {
    width: LEBAR,
    height: TINGGI,
    quality: new m.Quality({ bitrate: BITRATE }),
  });
  if (!codec) return null;
  const keluar = new m.Output({
    format: new m.Mp4OutputFormat({ fastStart: "in-memory" }),
    target: new m.BufferTarget(),
  });
  const gambar = new m.CanvasSource(el, { codec, quality: new m.Quality({ bitrate: BITRATE }) });
  keluar.addVideoTrack(gambar, { frameRate: FPS });
  const isiBunyi = (await m.canEncodeAudio("aac", { numberOfChannels: 1, sampleRate: 48000 }))
    ? await buatBunyi(f)
    : null;
  const bunyi = isiBunyi
    ? new m.AudioBufferSource({ codec: "aac", quality: new m.Quality({ bitrate: 96_000 }) })
    : null;
  if (bunyi) keluar.addAudioTrack(bunyi);
  try {
    await keluar.start();
    if (bunyi && isiBunyi) await bunyi.add(isiBunyi);
    const jumlah = Math.round(f.lama * FPS);
    for (let i = 0; i < jumlah; i++) {
      sinyal.throwIfAborted();
      f.lukis(ctx, i / FPS);
      await gambar.add(i / FPS, 1 / FPS);
      if (i % 6 === 0) maju(i / jumlah);
    }
    await keluar.finalize();
  } catch (e) {
    await keluar.cancel().catch(() => {});
    throw e;
  }
  return new Blob([keluar.target.buffer!], { type: "video/mp4" });
}

async function rekamLangsung(f: Film, el: HTMLCanvasElement, ctx: Ctx, { sinyal, maju }: OpsiVideo) {
  const jenis = ["video/mp4", "video/webm"].find((x) => MediaRecorder.isTypeSupported(x));
  if (!jenis || !el.captureStream) throw new Error("Peramban ini belum bisa membuat video");
  f.lukis(ctx, 0);
  const alat = new MediaRecorder(el.captureStream(FPS), { mimeType: jenis, videoBitsPerSecond: BITRATE });
  const isi: Blob[] = [];
  alat.ondataavailable = (e) => isi.push(e.data);
  const usai = new Promise<void>((oke) => (alat.onstop = () => oke()));
  alat.start();
  const awal = performance.now();
  try {
    for (;;) {
      const t = (performance.now() - awal) / 1000;
      if (t >= f.lama) break;
      f.lukis(ctx, t);
      maju(t / f.lama);
      await tunggu(1000 / FPS, sinyal);
    }
  } finally {
    alat.stop();
  }
  await usai;
  return new Blob(isi, { type: jenis });
}

export async function buatVideo(r: Rancangan, o: OpsiVideo): Promise<Blob> {
  const film = await siapkanFilm(r, o.latar);
  const [el, ctx] = kanvas(LEBAR, TINGGI);
  try {
    const hasil = typeof VideoEncoder === "undefined" ? null : await sandikan(film, el, ctx, o);
    return hasil ?? (await rekamLangsung(film, el, ctx, o));
  } finally {
    film.tutup();
  }
}
