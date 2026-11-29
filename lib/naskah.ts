import { C } from "./seni/dasar";
import { di } from "./seni/dasar";
import { lebarAdegan, raih, type NamaGeng, type Pose } from "./seni/orang";
import { PROP, balon, tepiPutih } from "./seni/prop";

export type Adegan = {
  arahan: string;
  pose: readonly Pose[];
  latar: string;
  prop: (W: number) => string;
};

export type IdNaskah =
  | "pasfoto"
  | "bukber"
  | "wisuda"
  | "nongkrong"
  | "lebaran"
  | "berdua"
  | "konser"
  | "ultah"
  | "kantor"
  | "kos"
  | "sendiri"
  | "keluarga";

export type Naskah = {
  id: IdNaskah;
  nama: string;
  untuk: string;
  geng: NamaGeng;
  adegan: readonly [Adegan, Adegan, Adegan, Adegan];
};
const atur = (f: (W: number, k: number) => string) => (W: number) =>
  f(W, W < 100 ? 0.66 : W < 130 ? 0.82 : 1);
const taruh = (x: number, y: number, s: number, gambar: string, r = 0) => di(x, y, s, tepiPutih(gambar), r);

const M = C.merah;
const B = C.biru;

export const NASKAH: Record<IdNaskah, Naskah> = {
  pasfoto: {
    id: "pasfoto",
    nama: "Pas foto",
    untuk: "Cocok buat siapa saja, kapan saja",
    geng: "kampus",
    adegan: [
      {
        arahan: "Muka KTP. Jangan senyum.",
        latar: M,
        pose: [
          [0, 0, 0, "datar"],
          [0, -7, 0, "datar"],
          [0, 2, 0, "datar"],
        ],
        prop: (W) => PROP.ukur(W),
      },
      {
        arahan: "Ada lalat. Jangan gerak.",
        latar: B,
        pose: [
          [0, 0, -2, "tahan"],
          [0, -7, 0, "tahan"],
          [0, 2, 2, "meringis"],
        ],
        prop: atur((W, k) => taruh(W * 0.62, 26 * k + 4, 1.05 * k, PROP.lalat())),
      },
      {
        arahan: "Oke, boleh ketawa!",
        latar: M,
        pose: [
          [3, 8, 9, "ketawa"],
          [0, -12, 0, "ngakak"],
          [-3, 8, -9, "ketawa"],
        ],
        prop: atur(
          (W, k) =>
            di(20 * k + 4, 28, k, PROP.ha(), -14) +
            di(W - 24 * k, 26, 1.1 * k, PROP.ha("#fff"), 12) +
            di(W * 0.36, 17, 0.66 * k, PROP.ha("#fff"), 6),
        ),
      },
      {
        arahan: "Terakhir, gaya bebas.",
        latar: B,
        pose: [
          [-1, 2, -6, "kedip", "peaceKiri"],
          [2, -4, 5, "melet"],
          [1, 2, 6, "ngakak", "hati"],
        ],
        prop: atur((W, k) => PROP.konfeti(W) + taruh(W - 24 * k, 97, 0.92 * k, PROP.sah(), -14)),
      },
    ],
  },
  bukber: {
    id: "bukber",
    nama: "Bukber",
    untuk: "Buka bersama yang akhirnya jadi",
    geng: "kampus",
    adegan: [
      {
        arahan: "Muka jam empat sore.",
        latar: "#FF9E5E",
        pose: [
          [2, 6, -9, "lemes"],
          [0, 2, 4, "lemes"],
          [0, 8, 9, "lemes"],
        ],
        prop: atur((W, k) => taruh(W - 22 * k, 23 * k + 1, k, PROP.jam(), 8)),
      },
      {
        arahan: "Muka lihat es buah.",
        latar: "#F2B8C6",
        pose: [
          [4, 0, 6, "ngiler"],
          [0, -7, 0, "ngiler"],
          [-4, 2, -6, "haru"],
        ],
        prop: atur((W, k) => taruh(W / 2, 126, 1.12 * k, PROP.es())),
      },
      {
        arahan: "Muka kekenyangan.",
        latar: "#8FB8FF",
        pose: [
          [-2, 8, -10, "adem"],
          [0, 0, 0, "adem"],
          [2, 8, 10, "adem"],
        ],
        prop: atur(
          (W, k) =>
            taruh(22 * k, 114, 0.95 * k, PROP.piring(), -3) +
            taruh(W - 22 * k, 114, 0.95 * k, PROP.piring(), 3),
        ),
      },
      {
        arahan: "Muka lihat tagihan.",
        latar: "#FFD86B",
        pose: [
          [0, 0, 0, "syok"],
          [0, -9, 0, "meringis"],
          [0, 2, 0, "syok"],
        ],
        prop: atur((W, k) => taruh(W / 2 + 26 * k, 0, 0.92 * k, PROP.struk(k < 1 ? 78 : 98), 3)),
      },
    ],
  },
  wisuda: {
    id: "wisuda",
    nama: "Wisuda",
    untuk: "Buat yang lulus dan yang nemenin",
    geng: "wisuda",
    adegan: [
      {
        arahan: "Muka revisi bab empat.",
        latar: B,
        pose: [
          [0, 6, -8, "lemes"],
          [0, 2, 3, "lemes"],
          [0, 8, 8, "lemes"],
        ],
        prop: atur((W, k) => taruh(W / 2, 119, 1.14 * k, PROP.revisi())),
      },
      {
        arahan: "Muka ditanya kapan lulus.",
        latar: M,
        pose: [
          [0, 0, 0, "datar"],
          [0, -6, 0, "meringis"],
          [0, 2, 0, "datar"],
        ],
        prop: atur((W, k) =>
          k < 1
            ? balon(23, 13, 42, "Kapan lulus?", -1, 6.3) + balon(W - 21, 27, 38, "Kok belum?", 1, 6.3)
            : balon(34, 15, 60, "Kapan lulus?", -1) + balon(W - 31, 17, 54, "Kok belum?", 1),
        ),
      },
      {
        arahan: "Muka lulus juga!",
        latar: B,
        pose: [
          [0, 6, -6, "ngakak"],
          [0, -10, 0, "ketawa"],
          [0, 6, 6, "ngakak"],
        ],
        prop: atur(
          (W, k) =>
            taruh(21 * k, 20, 0.9 * k, PROP.toga(), -20) +
            taruh(W - 22 * k, 19, 0.9 * k, PROP.toga(), 18) +
            taruh(W / 2 + 26 * k, 12, 0.7 * k, PROP.toga(), -8),
        ),
      },
      {
        arahan: "Gandeng yang nemenin.",
        latar: M,
        pose: [
          [6, 3, 10, "haru"],
          [0, -2, 0, "ketawa"],
          [-6, 3, -10, "haru"],
        ],
        prop: atur((W, k) => taruh(W / 2, 110, 0.9 * k, PROP.bunga())),
      },
    ],
  },
  nongkrong: {
    id: "nongkrong",
    nama: "Nongkrong",
    untuk: "Kafe, warkop, atau teras minimarket",
    geng: "kantor",
    adegan: [
      {
        arahan: "Muka baca menu.",
        latar: "#FFD86B",
        pose: [
          [0, 0, 0, "haru"],
          [0, -7, 0, "ngiler"],
          [0, 2, 0, "haru"],
        ],
        prop: atur((W, k) => taruh(W / 2, 114, 0.98 * k, PROP.menu())),
      },
      {
        arahan: "Muka lihat harganya.",
        latar: "#8FD0FF",
        pose: [
          [0, 0, -3, "syok"],
          [0, -9, 0, "syok"],
          [0, 2, 3, "meringis"],
        ],
        prop: atur(
          (W, k) =>
            taruh(27 * k, 3, 0.94 * k, PROP.harga("Es kopi", "58rb"), -6) +
            taruh(W - 27 * k, 1, 0.94 * k, PROP.harga("Air putih", "25rb"), 7),
        ),
      },
      {
        arahan: "Muka patungan kurang.",
        latar: "#F2B8C6",
        pose: [
          [4, 2, 8, "datar"],
          [0, -4, 0, "meringis"],
          [-4, 2, -8, "melet"],
        ],
        prop: atur(
          (W, k) =>
            taruh(31 * k, 101, 0.92 * k, PROP.dompet(), -8) +
            taruh(W - 34 * k, 108, 0.95 * k, PROP.receh(), 4),
        ),
      },
      {
        arahan: "Muka ada yang kabur.",
        latar: "#D9E27A",
        pose: [
          [2, 0, 6, "syok"],
          [2, -6, 4, "kaget"],
          [2, 2, 8, "ngakak"],
        ],
        prop: atur((W, k) => taruh(W - 36 * k, 98, 0.98 * k, PROP.kabur())),
      },
    ],
  },
  lebaran: {
    id: "lebaran",
    nama: "Lebaran",
    untuk: "Ruang tamu penuh toples",
    geng: "lebaran",
    adegan: [
      {
        arahan: "Muka capek salaman.",
        latar: "#EAF4E4",
        pose: [
          [0, 4, -7, "lemes"],
          [0, 0, 3, "adem"],
          [0, 4, 6, "lemes"],
        ],
        prop: atur((W, k) =>
          k < 1
            ? balon(25, 13, 46, "Maaf lahir batin", -1, 5.6) +
              balon(W - 24, 27, 44, "Sama-sama, Tante", 1, 5.2)
            : balon(38, 15, 70, "Maaf lahir batin", -1, 8) +
              balon(W - 39, 19, 74, "Sama-sama, Tante", 1, 7.4),
        ),
      },
      {
        arahan: "Muka dikasih THR.",
        latar: "#FFE9A8",
        pose: [
          [0, 0, 0, "haru"],
          [0, -5, 0, "ngakak"],
          [0, 0, 0, "syok"],
        ],
        prop: atur(
          (W, k) =>
            taruh(27 * k, 98, 0.95 * k, PROP.amplop(), -10) +
            taruh(W - 25 * k, 100, 0.8 * k, PROP.amplop(), 12),
        ),
      },
      {
        arahan: "Muka nyomot nastar.",
        latar: "#BFE3D0",
        pose: [
          [3, 0, 7, "ngiler"],
          [0, -5, 0, "melet"],
          [-3, 0, -6, "ngiler"],
        ],
        prop: atur((W, k) => taruh(W / 2, 121, 0.98 * k, PROP.nastar())),
      },
      {
        arahan: "Rapat, foto sekeluarga!",
        latar: "#FFE9A8",
        pose: [
          [6, 3, 9, "ketawa"],
          [0, -4, 0, "ngakak"],
          [-6, 3, -9, "ketawa"],
        ],
        prop: atur(
          (W, k) =>
            taruh(23 * k, 28 * k, 0.72 * k, PROP.ketupat(), -6) +
            taruh(W - 23 * k, 28 * k, 0.72 * k, PROP.ketupat("#FFE08A", "#7CB342"), 6),
        ),
      },
    ],
  },
  berdua: {
    id: "berdua",
    nama: "Berdua",
    untuk: "Pacar, sahabat, atau kakak-adik",
    geng: "sahabat",
    adegan: [
      {
        arahan: "Pura-pura baru kenal.",
        latar: "#FFD86B",
        pose: [
          [-6, 0, 0, "datar"],
          [6, 0, 0, "datar"],
        ],
        prop: atur(
          (W, k) =>
            balon(26 * k + 2, 16, 40 * k, "Eh, halo", -1, 8.5 * k) +
            balon(W - 26 * k - 2, 22, 40 * k, "Iya, halo", 1, 8.5 * k),
        ),
      },
      {
        arahan: "Rebutan gorengan terakhir.",
        latar: "#8FD0FF",
        pose: [
          [4, 2, 8, "meringis"],
          [-4, 2, -8, "tahan"],
        ],
        prop: atur((W, k) => taruh(W / 2, 111, 1.05 * k, PROP.gorengan())),
      },
      {
        arahan: "Ngambek sebentar.",
        latar: "#F2B8C6",
        pose: [
          [-5, 2, -9, "manyun"],
          [5, 2, 9, "manyun"],
        ],
        prop: atur((W, k) => taruh(W / 2, 25 * k, 1.05 * k, PROP.awan())),
      },
      {
        arahan: "Baikan. Yang kompak!",
        latar: M,
        pose: [
          [7, 3, 10, "ketawa"],
          [-7, 0, -9, "ngakak"],
        ],
        prop: atur(
          (W, k) =>
            taruh(20 * k, 26, 1.7 * k, PROP.hati("#FF7F95"), -14) +
            taruh(W - 22 * k, 22, 2 * k, PROP.hati("#FF7F95"), 12) +
            taruh(W - 16 * k, 56, 1.1 * k, PROP.hati("#fff"), -8) +
            taruh(15 * k, 58, 0.9 * k, PROP.hati("#fff"), 10),
        ),
      },
    ],
  },
  konser: {
    id: "konser",
    nama: "Konser",
    untuk: "Sebelum suara habis dan sesudahnya",
    geng: "konser",
    adegan: [
      {
        arahan: "Muka antre dari subuh.",
        latar: "#FF7EB6",
        pose: [
          [0, 5, -8, "lemes"],
          [0, 0, 6, "lemes"],
        ],
        prop: atur((W, k) => taruh(W / 2, 100, 0.98 * k, PROP.tiket(), -7)),
      },
      {
        arahan: "Muka intro lagu favorit.",
        latar: "#7B2FF2",
        pose: [
          [0, 2, -4, "syok"],
          [0, -4, 4, "ngakak"],
        ],
        prop: atur(
          (W, k) =>
            taruh(20 * k, 106, 0.9 * k, PROP.lampu("#45D6C5"), -14) +
            taruh(W - 20 * k, 106, 0.9 * k, PROP.lampu("#FF7EB6"), 14),
        ),
      },
      {
        arahan: "Muka lupa liriknya.",
        latar: "#FFE94A",
        pose: [
          [0, 0, -4, "meringis"],
          [0, -4, 5, "datar"],
        ],
        prop: atur(
          (W, k) =>
            balon(34 * k + 2, 16, 58 * k, "na na na...", -1, 8.5 * k) +
            taruh(W - 24 * k, 26, 0.95 * k, PROP.nada(), 10),
        ),
      },
      {
        arahan: "Muka suara habis.",
        latar: "#45D6C5",
        pose: [
          [0, 4, 8, "manyun"],
          [0, 0, -7, "lemes"],
        ],
        prop: atur((W, k) => taruh(W / 2 + 4 * k, 86, 1.02 * k, PROP.mik())),
      },
    ],
  },
  ultah: {
    id: "ultah",
    nama: "Ulang tahun",
    untuk: "Ada yang tambah umur hari ini",
    geng: "kampus",
    adegan: [
      {
        arahan: "Pura-pura belum tahu.",
        latar: "#8FD0FF",
        pose: [
          [0, 0, 0, "datar"],
          [0, -7, 0, "adem"],
          [0, 2, 0, "datar"],
        ],
        prop: atur((W, k) =>
          [0.12, 0.31, 0.5, 0.69, 0.88]
            .map((x, i) =>
              taruh(
                W * x,
                123,
                0.86 * k,
                PROP.topiPesta([M, C.kuning, C.hijau, C.kuning, B][i], i % 2 ? M : "#fff"),
                [-8, 5, -3, 7, 6][i],
              ),
            )
            .join(""),
        ),
      },
      {
        arahan: "Tiup lilinnya!",
        latar: "#F2B8C6",
        pose: [
          [4, 2, 6, "manyun"],
          [0, -6, 0, "manyun"],
          [-4, 2, -6, "manyun"],
        ],
        prop: atur((W, k) => taruh(W / 2, 114, 1.02 * k, PROP.kue())),
      },
      {
        arahan: "Kena krim kue!",
        latar: "#FFD86B",
        pose: [
          [0, 0, -8, "kaget"],
          [0, -8, 0, "syok"],
          [0, 2, 8, "ketawa"],
        ],
        prop: atur(
          (W, k) =>
            taruh(26 * k, 24, 1.05 * k, PROP.krim(), -8) + taruh(W - 24 * k, 92, 0.82 * k, PROP.krim(), 160),
        ),
      },
      {
        arahan: "Muka dapat kado.",
        latar: M,
        pose: [
          [3, 3, 7, "haru"],
          [0, -8, 0, "ngakak"],
          [-3, 3, -7, "haru"],
        ],
        prop: atur((W, k) => PROP.konfeti(W) + taruh(W / 2, 119, 0.92 * k, PROP.kado())),
      },
    ],
  },
  kantor: {
    id: "kantor",
    nama: "Kantor",
    untuk: "Senin sampai gajian",
    geng: "kantor",
    adegan: [
      {
        arahan: "Muka Senin pagi.",
        latar: "#8FB8FF",
        pose: [
          [0, 5, -8, "lemes"],
          [0, 0, 2, "datar"],
          [0, 5, 7, "lemes"],
        ],
        prop: atur((W, k) => taruh(W / 2, 119, 1.05 * k, PROP.kopi())),
      },
      {
        arahan: "Muka rapat via kamera.",
        latar: "#D9DDE1",
        pose: [
          [0, 0, 0, "adem"],
          [0, -7, 0, "datar"],
          [0, 2, 0, "senyum"],
        ],
        prop: atur(
          (W, k) =>
            di(W / 2, 104, 0.84 * k, PROP.rapat()) +
            balon(35 * k + 2, 13, 62 * k, "Suaraku masuk?", -1, 7.6 * k),
        ),
      },
      {
        arahan: "Muka revisi jam lima.",
        latar: "#FFD86B",
        pose: [
          [0, 0, -4, "syok"],
          [0, -8, 0, "meringis"],
          [0, 2, 4, "tahan"],
        ],
        prop: atur(
          (W, k) =>
            balon(41 * k + 2, 15, 76 * k, "Revisi dikit ya", -1, 9 * k) +
            taruh(W - 20 * k, 23 * k, 0.92 * k, PROP.jam(), 8),
        ),
      },
      {
        arahan: "Muka gajian!",
        latar: "#BFE3D0",
        pose: [
          [-1, 2, -6, "ngakak"],
          [0, -10, 0, "ketawa"],
          [1, 2, 6, "ngakak"],
        ],
        prop: atur(
          (W, k) =>
            taruh(25 * k, 22, 0.8 * k, PROP.uang(), -18) +
            taruh(W - 26 * k, 20, 0.86 * k, PROP.uang(), 14) +
            taruh(W / 2 + 6 * k, 12, 0.62 * k, PROP.uang(), -6) +
            taruh(16 * k, 88, 0.68 * k, PROP.uang(), 24) +
            taruh(W - 17 * k, 84, 0.7 * k, PROP.uang(), -22),
        ),
      },
    ],
  },
  kos: {
    id: "kos",
    nama: "Anak kos",
    untuk: "Kamar 3 × 3, penghuninya empat",
    geng: "sahabat",
    adegan: [
      {
        arahan: "Muka tanggal tua.",
        latar: "#D9DDE1",
        pose: [
          [0, 5, -7, "lemes"],
          [0, 5, 7, "lemes"],
        ],
        prop: atur((W, k) => taruh(W - 28 * k, 32 * k + 2, 0.95 * k, PROP.kalender(), 7)),
      },
      {
        arahan: "Muka mi ketiga hari ini.",
        latar: "#FF9E5E",
        pose: [
          [3, 0, 6, "haru"],
          [-3, 0, -6, "lemes"],
        ],
        prop: atur((W, k) => taruh(W / 2, 117, 1.02 * k, PROP.mi())),
      },
      {
        arahan: "Muka ditagih ibu kos.",
        latar: "#8FD0FF",
        pose: [
          [2, 6, 5, "tahan"],
          [-2, 6, -5, "tahan"],
        ],
        prop: atur(
          (W, k) =>
            taruh(31 * k, 32 * k, 1.02 * k, PROP.tok()) +
            balon(W - 36 * k - 2, 18, 62 * k, "Dek, di dalam?", 1, 8 * k),
        ),
      },
      {
        arahan: "Muka dapat kiriman Ibu.",
        latar: "#FFD86B",
        pose: [
          [4, 0, 8, "ngakak"],
          [-4, 0, -8, "haru"],
        ],
        prop: atur((W, k) => taruh(W / 2, 119, 1.05 * k, PROP.paket())),
      },
    ],
  },
  sendiri: {
    id: "sendiri",
    nama: "Sendirian",
    untuk: "Kamera depan dan sedikit niat",
    geng: "sendiri",
    adegan: [
      {
        arahan: "Muka lamaran kerja.",
        latar: B,
        pose: [[0, 0, 0, "senyum"]],
        prop: atur((W, k) => taruh(W - 36 * k, 112, 0.92 * k, PROP.lamaran(), -7)),
      },
      {
        arahan: "Ada notif. Dari dia?",
        latar: "#F2B8C6",
        pose: [[0, 0, 0, "haru"]],
        prop: atur((W, k) =>
          di(
            W / 2,
            120 - 17 * Math.min(1.15, (W - 10) / 104),
            Math.min(1.15, (W - 10) / 104),
            tepiPutih(PROP.notif("1 pesan baru", "Ketuk untuk buka"), k),
          ),
        ),
      },
      {
        arahan: "Ternyata grup RT.",
        latar: "#D9DDE1",
        pose: [[0, 5, -5, "lemes"]],
        prop: atur((W, k) =>
          di(
            W / 2,
            120 - 17 * Math.min(1.15, (W - 10) / 104),
            Math.min(1.15, (W - 10) / 104),
            tepiPutih(PROP.notif("Grup RT 05", "Minggu kerja bakti ya"), k),
          ),
        ),
      },
      {
        arahan: "Ya sudah, gaya sendiri.",
        latar: M,
        pose: [[-6, 0, -8, "kedip", "peace"]],
        prop: atur(
          (W, k) =>
            taruh(22 * k, 26, 1.5 * k, PROP.kilau()) +
            taruh(W - 22 * k, 24, 1.1 * k, PROP.kilau("#fff")) +
            taruh(17 * k, 84, 0.85 * k, PROP.kilau("#fff")) +
            taruh(W - 15 * k, 92, 1.3 * k, PROP.kilau()),
        ),
      },
    ],
  },
  keluarga: {
    id: "keluarga",
    nama: "Keluarga",
    untuk: "Yang susah kumpul lengkap",
    geng: "lebaran",
    adegan: [
      {
        arahan: "Ayah, jangan merem.",
        latar: B,
        pose: [
          [0, 0, 0, "adem"],
          [0, -5, 0, "senyum"],
          [0, 0, 0, "senyum"],
        ],
        prop: atur((W, k) => taruh(W - 25 * k, 25 * k, 1.05 * k, PROP.kilat())),
      },
      {
        arahan: "Rapat dikit lagi.",
        latar: "#FFD86B",
        pose: [
          [8, 2, 9, "meringis"],
          [0, -5, 0, "senyum"],
          [-8, 0, -8, "manyun"],
        ],
        prop: atur(
          (W, k) =>
            taruh(20 * k, 40, 0.86 * k, PROP.panah()) + taruh(W - 20 * k, 40, 0.86 * k, PROP.panah(), 180),
        ),
      },
      {
        arahan: "Sekarang gaya paling jelek.",
        latar: "#8FD0FF",
        pose: [
          [0, 2, -8, "melet"],
          [0, -6, 4, "tahan"],
          [0, 0, 8, "melet"],
        ],
        prop: atur((W, k) => taruh(W - 25 * k, 112, 0.9 * k, PROP.piala("1"), 6)),
      },
      {
        arahan: "Semuanya bilang ciiis!",
        latar: M,
        pose: [
          [4, 2, 6, "ketawa"],
          [0, -6, 0, "ngakak"],
          [-4, 2, -6, "ketawa"],
        ],
        prop: atur((W, k) => di(W / 2, 113, 1.02 * k, PROP.ciiis(), -4)),
      },
    ],
  },
};

export const DAFTAR_NASKAH = Object.values(NASKAH);
export const cariNaskah = (id: string | null | undefined) =>
  id && id in NASKAH ? NASKAH[id as IdNaskah] : null;

export type AdeganSambung = {
  arahan: readonly [kiri: string, kanan: string];
  pose: (sisi: 1 | -1, w: number, h: number) => Pose;
  prop: (W: number) => string;
};
export type IdSambung = "kangen" | "payung" | "ngopi" | "adu";
export type NaskahSambung = {
  id: IdSambung;
  nama: string;
  untuk: string;
  adegan: readonly [AdeganSambung, AdeganSambung, AdeganSambung, AdeganSambung];
};
function meraih(jenis: "genggam" | "tos", geser: number, y: number, muka: readonly [Pose[3], Pose[3]]) {
  return (sisi: 1 | -1, w: number, h: number): Pose => {
    const W = lebarAdegan(w, h);
    const z = Math.min(1.16, W / 78);
    const paruh = W / 2 / z;
    const d = Math.max(geser, paruh - 72);
    return [sisi * d, 0, 0, sisi > 0 ? muka[0] : muka[1], raih(jenis, sisi, paruh - d, y)];
  };
}
const diam =
  (dx: number, putar: number, kiri: Pose[3], kanan: Pose[3], dy = 0) =>
  (sisi: 1 | -1): Pose => [sisi * dx, dy, sisi * putar, sisi > 0 ? kiri : kanan];

const sama = (s: string) => [s, s] as const;

export const SAMBUNG: Record<IdSambung, NaskahSambung> = {
  kangen: {
    id: "kangen",
    nama: "Kangen",
    untuk: "Buat yang beda kota",
    adegan: [
      {
        arahan: sama("Muka kangen."),
        pose: diam(0, 0, "lemes", "manyun"),
        prop: (W) => PROP.jarak(W),
      },
      {
        arahan: ["Pegang hatinya dari kiri.", "Pegang hatinya dari kanan."],
        pose: meraih("genggam", 8, 2, ["senyum", "kedip"]),
        prop: () => di(0, 58, 0.9, tepiPutih(PROP.hatiBesar())),
      },
      {
        arahan: ["Tos ke kanan!", "Tos ke kiri!"],
        pose: meraih("tos", 6, -10, ["ngakak", "ketawa"]),
        prop: () => di(0, 48, 0.9, tepiPutih(PROP.percik(), 1.4)),
      },
      {
        arahan: ["Gigit kerupuk dari kiri.", "Gigit kerupuk dari kanan."],
        pose: diam(16, 12, "kaget", "ngakak"),
        prop: () => di(0, 70, 1.05, tepiPutih(PROP.kerupuk(), 1.2)),
      },
    ],
  },
  payung: {
    id: "payung",
    nama: "Sepayung",
    untuk: "Hujannya beda, payungnya satu",
    adegan: [
      {
        arahan: sama("Hujan. Muka nyesel."),
        pose: diam(0, 0, "meringis", "lemes"),
        prop: (W) => tepiPutih(PROP.hujan(W), 1.2),
      },
      {
        arahan: ["Geser, masuk satu payung.", "Geser, masuk satu payung."],
        pose: diam(16, 8, "senyum", "senyum", 6),
        prop: () => di(0, 49, 0.8, tepiPutih(PROP.payung())),
      },
      {
        arahan: ["Jilat es krim dari kiri.", "Jilat es krim dari kanan."],
        pose: diam(15, 10, "melet", "melet"),
        prop: () => di(0, 98, 1.12, tepiPutih(PROP.esKrim())),
      },
      {
        arahan: ["Senderan ke kanan.", "Senderan ke kiri."],
        pose: diam(18, 16, "adem", "adem"),
        prop: (W) => di(0, 30, 1, tepiPutih(PROP.bulan(W), 1.2)),
      },
    ],
  },
  ngopi: {
    id: "ngopi",
    nama: "Ngobrol",
    untuk: "Sahabat yang lama nggak ketemu",
    adegan: [
      {
        arahan: sama("Halo, kedengeran?"),
        pose: diam(2, 0, "kaget", "senyum"),
        prop: (W) => di(0, 66, 1, tepiPutih(PROP.kaleng(W), 1.2)),
      },
      {
        arahan: ["Bersulang ke kanan.", "Bersulang ke kiri."],
        pose: meraih("genggam", 10, 4, ["ketawa", "ngakak"]),
        prop: () => di(0, 62, 0.98, tepiPutih(PROP.gelas())),
      },
      {
        arahan: ["Bisikin rahasia ke kanan.", "Dekatkan telinga ke kiri."],
        pose: diam(12, 8, "kedip", "syok"),
        prop: () => di(0, 24, 1, tepiPutih(PROP.psst(), 1.2)),
      },
      { arahan: sama("Ngakak bareng!"), pose: diam(8, 9, "ngakak", "ketawa"), prop: (W) => PROP.hahaha(W) },
    ],
  },
  adu: {
    id: "adu",
    nama: "Adu gaya",
    untuk: "Yang nggak mau kalah",
    adegan: [
      {
        arahan: ["Pelototin yang di kanan.", "Pelototin yang di kiri."],
        pose: diam(10, 4, "tahan", "tahan"),
        prop: () => di(0, 60, 0.96, tepiPutih(PROP.petir())),
      },
      {
        arahan: ["Dorong garisnya ke kanan!", "Dorong garisnya ke kiri!"],
        pose: meraih("tos", 8, 2, ["meringis", "meringis"]),
        prop: () => di(0, 60, 1, tepiPutih(PROP.retak(), 1.6)),
      },
      {
        arahan: sama("Seri. Senyum dulu."),
        pose: diam(4, 0, "senyum", "datar"),
        prop: () => di(0, 101, 1, tepiPutih(PROP.damai())),
      },
      {
        arahan: ["Pegang piala dari kiri.", "Pegang piala dari kanan."],
        pose: diam(12, 7, "ngakak", "ngakak"),
        prop: () => di(0, 112, 1.24, tepiPutih(PROP.piala("1"))),
      },
    ],
  },
};
export const DAFTAR_SAMBUNG = Object.values(SAMBUNG);
