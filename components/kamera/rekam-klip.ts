import type { Klip } from "@/lib/rancangan";

const JARAK = 100;
const MAKS = 18;
const SISI_PENDEK = 432;

export function rekamKlip(v: HTMLVideoElement) {
  const { videoWidth: vw, videoHeight: vh } = v;
  const skala = Math.min(1, SISI_PENDEK / Math.min(vw, vh));
  const el = document.createElement("canvas");
  el.width = Math.round(vw * skala);
  el.height = Math.round(vh * skala);
  const ctx = el.getContext("2d");
  const isi: { urut: number; b: Blob }[] = [];
  let urut = 0;
  let sibuk = false;
  const ambil = () => {
    if (sibuk || !ctx || v.paused) return;
    sibuk = true;
    const ini = urut++;
    ctx.drawImage(v, 0, 0, el.width, el.height);
    el.toBlob(
      (b) => {
        sibuk = false;
        if (!b) return;
        isi.push({ urut: ini, b });
        if (isi.length > MAKS) isi.shift();
      },
      "image/jpeg",
      0.68,
    );
  };
  const t = setInterval(ambil, JARAK);
  return {
    selesai(): Klip | undefined {
      clearInterval(t);
      return isi.length > 4 ? { w: el.width, h: el.height, gambar: isi.map((x) => x.b) } : undefined;
    },
    batal: () => clearInterval(t),
  };
}
