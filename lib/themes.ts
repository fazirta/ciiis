import { C, place } from "./art/base";
import { sceneWidth, reaching, type CrewName, type Pose } from "./art/people";
import { PROP, bubble, whiteOutline } from "./art/props";

export type Scene = {
  prompt: string;
  poses: readonly Pose[];
  background: string;
  prop: (W: number) => string;
};

export type ThemeId =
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
  | "keluarga"
  | "halalbihalal";

export type Theme = {
  id: ThemeId;
  name: string;
  audience: string;
  crew: CrewName;
  scenes: readonly [Scene, Scene, Scene, Scene];
};
const scaled = (f: (W: number, k: number) => string) => (W: number) =>
  f(W, W < 100 ? 0.66 : W < 130 ? 0.82 : 1);
const placeOutlined = (x: number, y: number, s: number, image: string, r = 0) =>
  place(x, y, s, whiteOutline(image), r);

const RED = C.red;
const BLUE = C.blue;

export const THEMES: Record<ThemeId, Theme> = {
  pasfoto: {
    id: "pasfoto",
    name: "Pas foto",
    audience: "Buat sendiri atau rame-rame",
    crew: "campus",
    scenes: [
      {
        prompt: "Jangan senyum dulu",
        background: RED,
        poses: [
          [0, 0, 0, "flat"],
          [0, -7, 0, "flat"],
          [0, 2, 0, "flat"],
        ],
        prop: (W) => PROP.heightChart(W),
      },
      {
        prompt: "Eh, ada lalat!",
        background: BLUE,
        poses: [
          [0, 0, -2, "holdBreath"],
          [0, -7, 0, "holdBreath"],
          [0, 2, 2, "grimace"],
        ],
        prop: scaled((W, k) => placeOutlined(W * 0.62, 26 * k + 4, 1.05 * k, PROP.fly())),
      },
      {
        prompt: "Nah, boleh ketawa",
        background: RED,
        poses: [
          [3, 8, 9, "laugh"],
          [0, -12, 0, "bigLaugh"],
          [-3, 8, -9, "laugh"],
        ],
        prop: scaled(
          (W, k) =>
            place(20 * k + 4, 28, k, PROP.ha(), -14) +
            place(W - 24 * k, 26, 1.1 * k, PROP.ha("#fff"), 12) +
            place(W * 0.36, 17, 0.66 * k, PROP.ha("#fff"), 6),
        ),
      },
      {
        prompt: "Terakhir, gaya bebas!",
        background: BLUE,
        poses: [
          [-1, 2, -6, "wink", "peaceLeft"],
          [2, -4, 5, "tongueOut"],
          [1, 2, 6, "bigLaugh", "heart"],
        ],
        prop: scaled(
          (W, k) => PROP.confetti(W) + placeOutlined(W - 24 * k, 97, 0.92 * k, PROP.approved(), -14),
        ),
      },
    ],
  },
  bukber: {
    id: "bukber",
    name: "Bukber",
    audience: "Buat yang lagi buka bareng",
    crew: "campus",
    scenes: [
      {
        prompt: "Lemes nunggu magrib",
        background: "#FF9E5E",
        poses: [
          [2, 6, -9, "tired"],
          [0, 2, 4, "tired"],
          [0, 8, 9, "tired"],
        ],
        prop: scaled((W, k) => placeOutlined(W - 22 * k, 23 * k + 1, k, PROP.clock(), 8)),
      },
      {
        prompt: "Ngiler lihat es buah",
        background: "#F2B8C6",
        poses: [
          [4, 0, 6, "drooling"],
          [0, -7, 0, "drooling"],
          [-4, 2, -6, "touched"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 126, 1.12 * k, PROP.fruitIce())),
      },
      {
        prompt: "Kekenyangan",
        background: "#8FB8FF",
        poses: [
          [-2, 8, -10, "calm"],
          [0, 0, 0, "calm"],
          [2, 8, 10, "calm"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(22 * k, 114, 0.95 * k, PROP.plate(), -3) +
            placeOutlined(W - 22 * k, 114, 0.95 * k, PROP.plate(), 3),
        ),
      },
      {
        prompt: "Kaget lihat totalnya",
        background: "#FFD86B",
        poses: [
          [0, 0, 0, "shocked"],
          [0, -9, 0, "grimace"],
          [0, 2, 0, "shocked"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2 + 26 * k, 0, 0.92 * k, PROP.receipt(k < 1 ? 78 : 98), 3)),
      },
    ],
  },
  wisuda: {
    id: "wisuda",
    name: "Wisuda",
    audience: "Buat yang lulus dan yang nemenin",
    crew: "graduation",
    scenes: [
      {
        prompt: "Pusing revisi bab 4",
        background: BLUE,
        poses: [
          [0, 6, -8, "tired"],
          [0, 2, 3, "tired"],
          [0, 8, 8, "tired"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 119, 1.14 * k, PROP.revision())),
      },
      {
        prompt: "Ditanya kapan lulus",
        background: RED,
        poses: [
          [0, 0, 0, "flat"],
          [0, -6, 0, "grimace"],
          [0, 2, 0, "flat"],
        ],
        prop: scaled((W, k) =>
          k < 1
            ? bubble(23, 13, 42, "Kapan lulus?", -1, 6.3) + bubble(W - 21, 27, 38, "Kok belum?", 1, 6.3)
            : bubble(34, 15, 60, "Kapan lulus?", -1) + bubble(W - 31, 17, 54, "Kok belum?", 1),
        ),
      },
      {
        prompt: "Akhirnya lulus!",
        background: BLUE,
        poses: [
          [0, 6, -6, "bigLaugh"],
          [0, -10, 0, "laugh"],
          [0, 6, 6, "bigLaugh"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(21 * k, 20, 0.9 * k, PROP.gradCap(), -20) +
            placeOutlined(W - 22 * k, 19, 0.9 * k, PROP.gradCap(), 18) +
            placeOutlined(W / 2 + 26 * k, 12, 0.7 * k, PROP.gradCap(), -8),
        ),
      },
      {
        prompt: "Rangkul yang nemenin",
        background: RED,
        poses: [
          [6, 3, 10, "touched"],
          [0, -2, 0, "laugh"],
          [-6, 3, -10, "touched"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 110, 0.9 * k, PROP.flowers())),
      },
    ],
  },
  nongkrong: {
    id: "nongkrong",
    name: "Nongkrong",
    audience: "Lagi di kafe atau warkop",
    crew: "office",
    scenes: [
      {
        prompt: "Pura-pura baca menu",
        background: "#FFD86B",
        poses: [
          [0, 0, 0, "touched"],
          [0, -7, 0, "drooling"],
          [0, 2, 0, "touched"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 114, 0.98 * k, PROP.menu())),
      },
      {
        prompt: "Kaget lihat harganya",
        background: "#8FD0FF",
        poses: [
          [0, 0, -3, "shocked"],
          [0, -9, 0, "shocked"],
          [0, 2, 3, "grimace"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(27 * k, 3, 0.94 * k, PROP.priceTag("Es kopi", "58rb"), -6) +
            placeOutlined(W - 27 * k, 1, 0.94 * k, PROP.priceTag("Air putih", "25rb"), 7),
        ),
      },
      {
        prompt: "Patungannya kurang",
        background: "#F2B8C6",
        poses: [
          [4, 2, 8, "flat"],
          [0, -4, 0, "grimace"],
          [-4, 2, -8, "tongueOut"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(31 * k, 101, 0.92 * k, PROP.wallet(), -8) +
            placeOutlined(W - 34 * k, 108, 0.95 * k, PROP.coins(), 4),
        ),
      },
      {
        prompt: "Eh, ada yang kabur!",
        background: "#D9E27A",
        poses: [
          [2, 0, 6, "shocked"],
          [2, -6, 4, "surprised"],
          [2, 2, 8, "bigLaugh"],
        ],
        prop: scaled((W, k) => placeOutlined(W - 36 * k, 98, 0.98 * k, PROP.dust())),
      },
    ],
  },
  lebaran: {
    id: "lebaran",
    name: "Lebaran",
    audience: "Kumpul keluarga pas lebaran",
    crew: "lebaran",
    scenes: [
      {
        prompt: "Capek salaman terus",
        background: "#EAF4E4",
        poses: [
          [0, 4, -7, "tired"],
          [0, 0, 3, "calm"],
          [0, 4, 6, "tired"],
        ],
        prop: scaled((W, k) =>
          k < 1
            ? bubble(25, 13, 46, "Maaf lahir batin", -1, 5.6) +
              bubble(W - 24, 27, 44, "Sama-sama, Tante", 1, 5.2)
            : bubble(38, 15, 70, "Maaf lahir batin", -1, 8) +
              bubble(W - 39, 19, 74, "Sama-sama, Tante", 1, 7.4),
        ),
      },
      {
        prompt: "Yes, dapat THR!",
        background: "#FFE9A8",
        poses: [
          [0, 0, 0, "touched"],
          [0, -5, 0, "bigLaugh"],
          [0, 0, 0, "shocked"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(27 * k, 98, 0.95 * k, PROP.envelope(), -10) +
            placeOutlined(W - 25 * k, 100, 0.8 * k, PROP.envelope(), 12),
        ),
      },
      {
        prompt: "Nyomot nastar dulu",
        background: "#BFE3D0",
        poses: [
          [3, 0, 7, "drooling"],
          [0, -5, 0, "tongueOut"],
          [-3, 0, -6, "drooling"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 121, 0.98 * k, PROP.pineappleTart())),
      },
      {
        prompt: "Merapat, senyum!",
        background: "#FFE9A8",
        poses: [
          [6, 3, 9, "laugh"],
          [0, -4, 0, "bigLaugh"],
          [-6, 3, -9, "laugh"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(23 * k, 28 * k, 0.72 * k, PROP.ketupat(), -6) +
            placeOutlined(W - 23 * k, 28 * k, 0.72 * k, PROP.ketupat("#FFE08A", "#7CB342"), 6),
        ),
      },
    ],
  },
  berdua: {
    id: "berdua",
    name: "Berdua",
    audience: "Sama pacar, sahabat, atau saudara",
    crew: "besties",
    scenes: [
      {
        prompt: "Pura-pura baru kenal",
        background: "#FFD86B",
        poses: [
          [-6, 0, 0, "flat"],
          [6, 0, 0, "flat"],
        ],
        prop: scaled(
          (W, k) =>
            bubble(26 * k + 2, 16, 40 * k, "Eh, halo", -1, 8.5 * k) +
            bubble(W - 26 * k - 2, 22, 40 * k, "Iya, halo", 1, 8.5 * k),
        ),
      },
      {
        prompt: "Rebutan gorengan",
        background: "#8FD0FF",
        poses: [
          [4, 2, 8, "grimace"],
          [-4, 2, -8, "holdBreath"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 111, 1.05 * k, PROP.fritters())),
      },
      {
        prompt: "Pura-pura ngambek",
        background: "#F2B8C6",
        poses: [
          [-5, 2, -9, "pout"],
          [5, 2, 9, "pout"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 25 * k, 1.05 * k, PROP.cloud())),
      },
      {
        prompt: "Udah, baikan!",
        background: RED,
        poses: [
          [7, 3, 10, "laugh"],
          [-7, 0, -9, "bigLaugh"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(20 * k, 26, 1.7 * k, PROP.heart("#FF7F95"), -14) +
            placeOutlined(W - 22 * k, 22, 2 * k, PROP.heart("#FF7F95"), 12) +
            placeOutlined(W - 16 * k, 56, 1.1 * k, PROP.heart("#fff"), -8) +
            placeOutlined(15 * k, 58, 0.9 * k, PROP.heart("#fff"), 10),
        ),
      },
    ],
  },
  konser: {
    id: "konser",
    name: "Konser",
    audience: "Sebelum atau sesudah konser",
    crew: "concert",
    scenes: [
      {
        prompt: "Ngantuk habis antre",
        background: "#FF7EB6",
        poses: [
          [0, 5, -8, "tired"],
          [0, 0, 6, "tired"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 100, 0.98 * k, PROP.ticket(), -7)),
      },
      {
        prompt: "Lagu favorit mulai!",
        background: "#7B2FF2",
        poses: [
          [0, 2, -4, "shocked"],
          [0, -4, 4, "bigLaugh"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(20 * k, 106, 0.9 * k, PROP.stageLight("#45D6C5"), -14) +
            placeOutlined(W - 20 * k, 106, 0.9 * k, PROP.stageLight("#FF7EB6"), 14),
        ),
      },
      {
        prompt: "Lupa lirik, gas aja",
        background: "#FFE94A",
        poses: [
          [0, 0, -4, "grimace"],
          [0, -4, 5, "flat"],
        ],
        prop: scaled(
          (W, k) =>
            bubble(34 * k + 2, 16, 58 * k, "na na na...", -1, 8.5 * k) +
            placeOutlined(W - 24 * k, 26, 0.95 * k, PROP.musicNote(), 10),
        ),
      },
      {
        prompt: "Suara habis, tapi puas",
        background: "#45D6C5",
        poses: [
          [0, 4, 8, "pout"],
          [0, 0, -7, "tired"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2 + 4 * k, 86, 1.02 * k, PROP.mic())),
      },
    ],
  },
  ultah: {
    id: "ultah",
    name: "Ulang tahun",
    audience: "Buat yang lagi ulang tahun",
    crew: "campus",
    scenes: [
      {
        prompt: "Pura-pura nggak tahu",
        background: "#8FD0FF",
        poses: [
          [0, 0, 0, "flat"],
          [0, -7, 0, "calm"],
          [0, 2, 0, "flat"],
        ],
        prop: scaled((W, k) =>
          [0.12, 0.31, 0.5, 0.69, 0.88]
            .map((x, i) =>
              placeOutlined(
                W * x,
                123,
                0.86 * k,
                PROP.partyHat([RED, C.yellow, C.green, C.yellow, BLUE][i], i % 2 ? RED : "#fff"),
                [-8, 5, -3, 7, 6][i],
              ),
            )
            .join(""),
        ),
      },
      {
        prompt: "Tiup lilinnya!",
        background: "#F2B8C6",
        poses: [
          [4, 2, 6, "pout"],
          [0, -6, 0, "pout"],
          [-4, 2, -6, "pout"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 114, 1.02 * k, PROP.cake())),
      },
      {
        prompt: "Yah, kena krim!",
        background: "#FFD86B",
        poses: [
          [0, 0, -8, "surprised"],
          [0, -8, 0, "shocked"],
          [0, 2, 8, "laugh"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(26 * k, 24, 1.05 * k, PROP.frosting(), -8) +
            placeOutlined(W - 24 * k, 92, 0.82 * k, PROP.frosting(), 160),
        ),
      },
      {
        prompt: "Asyik, dapat kado!",
        background: RED,
        poses: [
          [3, 3, 7, "touched"],
          [0, -8, 0, "bigLaugh"],
          [-3, 3, -7, "touched"],
        ],
        prop: scaled((W, k) => PROP.confetti(W) + placeOutlined(W / 2, 119, 0.92 * k, PROP.gift())),
      },
    ],
  },
  kantor: {
    id: "kantor",
    name: "Kantor",
    audience: "Bareng temen kantor",
    crew: "office",
    scenes: [
      {
        prompt: "Ngantuk, masih Senin",
        background: "#8FB8FF",
        poses: [
          [0, 5, -8, "tired"],
          [0, 0, 2, "flat"],
          [0, 5, 7, "tired"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 119, 1.05 * k, PROP.coffee())),
      },
      {
        prompt: "Senyum, lagi meeting",
        background: "#D9DDE1",
        poses: [
          [0, 0, 0, "calm"],
          [0, -7, 0, "flat"],
          [0, 2, 0, "smile"],
        ],
        prop: scaled(
          (W, k) =>
            place(W / 2, 104, 0.84 * k, PROP.meetingBar()) +
            bubble(35 * k + 2, 13, 62 * k, "Suaraku masuk?", -1, 7.6 * k),
        ),
      },
      {
        prompt: "Kesel revisi terus",
        background: "#FFD86B",
        poses: [
          [0, 0, -4, "shocked"],
          [0, -8, 0, "grimace"],
          [0, 2, 4, "holdBreath"],
        ],
        prop: scaled(
          (W, k) =>
            bubble(41 * k + 2, 15, 76 * k, "Revisi dikit ya", -1, 9 * k) +
            placeOutlined(W - 20 * k, 23 * k, 0.92 * k, PROP.clock(), 8),
        ),
      },
      {
        prompt: "Akhirnya gajian!",
        background: "#BFE3D0",
        poses: [
          [-1, 2, -6, "bigLaugh"],
          [0, -10, 0, "laugh"],
          [1, 2, 6, "bigLaugh"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(25 * k, 22, 0.8 * k, PROP.money(), -18) +
            placeOutlined(W - 26 * k, 20, 0.86 * k, PROP.money(), 14) +
            placeOutlined(W / 2 + 6 * k, 12, 0.62 * k, PROP.money(), -6) +
            placeOutlined(16 * k, 88, 0.68 * k, PROP.money(), 24) +
            placeOutlined(W - 17 * k, 84, 0.7 * k, PROP.money(), -22),
        ),
      },
    ],
  },
  kos: {
    id: "kos",
    name: "Anak kos",
    audience: "Bareng temen kos",
    crew: "besties",
    scenes: [
      {
        prompt: "Melas, tanggal tua",
        background: "#D9DDE1",
        poses: [
          [0, 5, -7, "tired"],
          [0, 5, 7, "tired"],
        ],
        prop: scaled((W, k) => placeOutlined(W - 28 * k, 32 * k + 2, 0.95 * k, PROP.calendar(), 7)),
      },
      {
        prompt: "Mi instan lagi",
        background: "#FF9E5E",
        poses: [
          [3, 0, 6, "touched"],
          [-3, 0, -6, "tired"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 117, 1.02 * k, PROP.noodles())),
      },
      {
        prompt: "Ngumpet, ada ibu kos",
        background: "#8FD0FF",
        poses: [
          [2, 6, 5, "holdBreath"],
          [-2, 6, -5, "holdBreath"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(31 * k, 32 * k, 1.02 * k, PROP.knock()) +
            bubble(W - 36 * k - 2, 18, 62 * k, "Dek, di dalam?", 1, 8 * k),
        ),
      },
      {
        prompt: "Asyik, kiriman Ibu!",
        background: "#FFD86B",
        poses: [
          [4, 0, 8, "bigLaugh"],
          [-4, 0, -8, "touched"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 119, 1.05 * k, PROP.parcel())),
      },
    ],
  },
  sendiri: {
    id: "sendiri",
    name: "Sendirian",
    audience: "Buat foto sendiri",
    crew: "solo",
    scenes: [
      {
        prompt: "Pose foto lamaran",
        background: BLUE,
        poses: [[0, 0, 0, "smile"]],
        prop: scaled((W, k) => placeOutlined(W - 36 * k, 112, 0.92 * k, PROP.jobLetter(), -7)),
      },
      {
        prompt: "Eh, ada chat masuk!",
        background: "#F2B8C6",
        poses: [[0, 0, 0, "touched"]],
        prop: scaled((W, k) =>
          place(
            W / 2,
            120 - 17 * Math.min(1.15, (W - 10) / 104),
            Math.min(1.15, (W - 10) / 104),
            whiteOutline(PROP.notification("1 pesan baru", "Ketuk untuk buka"), k),
          ),
        ),
      },
      {
        prompt: "Yah, ternyata grup RT",
        background: "#D9DDE1",
        poses: [[0, 5, -5, "tired"]],
        prop: scaled((W, k) =>
          place(
            W / 2,
            120 - 17 * Math.min(1.15, (W - 10) / 104),
            Math.min(1.15, (W - 10) / 104),
            whiteOutline(PROP.notification("Grup RT 05", "Minggu kerja bakti ya"), k),
          ),
        ),
      },
      {
        prompt: "Ya udah, gaya bebas",
        background: RED,
        poses: [[-6, 0, -8, "wink", "peace"]],
        prop: scaled(
          (W, k) =>
            placeOutlined(22 * k, 26, 1.5 * k, PROP.sparkle()) +
            placeOutlined(W - 22 * k, 24, 1.1 * k, PROP.sparkle("#fff")) +
            placeOutlined(17 * k, 84, 0.85 * k, PROP.sparkle("#fff")) +
            placeOutlined(W - 15 * k, 92, 1.3 * k, PROP.sparkle()),
        ),
      },
    ],
  },
  keluarga: {
    id: "keluarga",
    name: "Keluarga",
    audience: "Mumpung lagi kumpul",
    crew: "lebaran",
    scenes: [
      {
        prompt: "Ayah, jangan merem!",
        background: BLUE,
        poses: [
          [0, 0, 0, "calm"],
          [0, -5, 0, "smile"],
          [0, 0, 0, "smile"],
        ],
        prop: scaled((W, k) => placeOutlined(W - 25 * k, 25 * k, 1.05 * k, PROP.flash())),
      },
      {
        prompt: "Rapat dikit lagi",
        background: "#FFD86B",
        poses: [
          [8, 2, 9, "grimace"],
          [0, -5, 0, "smile"],
          [-8, 0, -8, "pout"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(20 * k, 40, 0.86 * k, PROP.arrow()) +
            placeOutlined(W - 20 * k, 40, 0.86 * k, PROP.arrow(), 180),
        ),
      },
      {
        prompt: "Sekarang gaya jelek!",
        background: "#8FD0FF",
        poses: [
          [0, 2, -8, "tongueOut"],
          [0, -6, 4, "holdBreath"],
          [0, 0, 8, "tongueOut"],
        ],
        prop: scaled((W, k) => placeOutlined(W - 25 * k, 112, 0.9 * k, PROP.trophy("1"), 6)),
      },
      {
        prompt: "Semua bilang ciiis!",
        background: RED,
        poses: [
          [4, 2, 6, "laugh"],
          [0, -6, 0, "bigLaugh"],
          [-4, 2, -6, "laugh"],
        ],
        prop: scaled((W, k) => place(W / 2, 113, 1.02 * k, PROP.ciiis(), -4)),
      },
    ],
  },
  halalbihalal: {
    id: "halalbihalal",
    name: "Halal bihalal",
    audience: "Salaman sama keluarga besar",
    crew: "lebaran",
    scenes: [
      {
        prompt: "Capek salaman terus",
        background: "#EAF4E4",
        poses: [
          [0, 4, -7, "tired"],
          [0, 0, 3, "calm"],
          [0, 4, 6, "tired"],
        ],
        prop: scaled((W, k) =>
          k < 1
            ? bubble(25, 13, 46, "Mohon maaf ya", -1, 5.6) + bubble(W - 24, 27, 44, "Sama-sama, Om", 1, 5.2)
            : bubble(38, 15, 70, "Mohon maaf ya", -1, 8) + bubble(W - 39, 19, 74, "Sama-sama, Om", 1, 7.4),
        ),
      },
      {
        prompt: "Salam-salaman dulu",
        background: "#BFE3D0",
        poses: [
          [4, 0, 7, "calm"],
          [0, -5, 0, "smile"],
          [-4, 0, -7, "touched"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 30, 1.05 * k, PROP.ketupat(), -6)),
      },
      {
        prompt: "Nyomot nastar dulu",
        background: "#FFE9A8",
        poses: [
          [3, 0, 7, "drooling"],
          [0, -5, 0, "tongueOut"],
          [-3, 0, -6, "drooling"],
        ],
        prop: scaled((W, k) => placeOutlined(W / 2, 121, 0.98 * k, PROP.pineappleTart())),
      },
      {
        prompt: "Merapat, senyum!",
        background: "#EAF4E4",
        poses: [
          [6, 3, 9, "laugh"],
          [0, -4, 0, "bigLaugh"],
          [-6, 3, -9, "laugh"],
        ],
        prop: scaled(
          (W, k) =>
            placeOutlined(23 * k, 28 * k, 0.72 * k, PROP.ketupat(), -6) +
            placeOutlined(W - 23 * k, 28 * k, 0.72 * k, PROP.ketupat("#FFE08A", "#7CB342"), 6),
        ),
      },
    ],
  },
};

export const THEME_LIST = Object.values(THEMES);
export const findTheme = (id: string | null | undefined) =>
  id && id in THEMES ? THEMES[id as ThemeId] : null;

export type DuoScene = {
  prompts: readonly [left: string, right: string];
  pose: (side: 1 | -1, w: number, h: number) => Pose;
  prop: (W: number) => string;
};
export type DuoThemeId = "kangen" | "payung" | "ngopi" | "adu";
export type DuoTheme = {
  id: DuoThemeId;
  name: string;
  audience: string;
  scenes: readonly [DuoScene, DuoScene, DuoScene, DuoScene];
};
function reach(
  kind: "grip" | "highFive",
  shift: number,
  y: number,
  expressions: readonly [Pose[3], Pose[3]],
) {
  return (side: 1 | -1, w: number, h: number): Pose => {
    const W = sceneWidth(w, h);
    const z = Math.min(1.16, W / 78);
    const half = W / 2 / z;
    const d = Math.max(shift, half - 72);
    return [side * d, 0, 0, side > 0 ? expressions[0] : expressions[1], reaching(kind, side, half - d, y)];
  };
}
const still =
  (dx: number, rotation: number, left: Pose[3], right: Pose[3], dy = 0) =>
  (side: 1 | -1): Pose => [side * dx, dy, side * rotation, side > 0 ? left : right];

const both = (s: string) => [s, s] as const;

export const DUO_THEMES: Record<DuoThemeId, DuoTheme> = {
  kangen: {
    id: "kangen",
    name: "Kangen",
    audience: "Buat yang lagi LDR",
    scenes: [
      {
        prompts: both("Pasang muka kangen"),
        pose: still(0, 0, "tired", "pout"),
        prop: (W) => PROP.distance(W),
      },
      {
        prompts: ["Pegang hatinya dari kiri", "Pegang hatinya dari kanan"],
        pose: reach("grip", 8, 2, ["smile", "wink"]),
        prop: () => place(0, 58, 0.9, whiteOutline(PROP.bigHeart())),
      },
      {
        prompts: ["Tos ke kanan!", "Tos ke kiri!"],
        pose: reach("highFive", 6, -10, ["bigLaugh", "laugh"]),
        prop: () => place(0, 48, 0.9, whiteOutline(PROP.burst(), 1.4)),
      },
      {
        prompts: ["Gigit kerupuk dari kiri", "Gigit kerupuk dari kanan"],
        pose: still(16, 12, "surprised", "bigLaugh"),
        prop: () => place(0, 70, 1.05, whiteOutline(PROP.cracker(), 1.2)),
      },
    ],
  },
  payung: {
    id: "payung",
    name: "Sepayung",
    audience: "Pura-pura satu payung",
    scenes: [
      {
        prompts: both("Yah, kehujanan!"),
        pose: still(0, 0, "grimace", "tired"),
        prop: (W) => whiteOutline(PROP.rain(W), 1.2),
      },
      {
        prompts: ["Geser, sepayung berdua", "Geser, sepayung berdua"],
        pose: still(16, 8, "smile", "smile", 6),
        prop: () => place(0, 49, 0.8, whiteOutline(PROP.umbrella())),
      },
      {
        prompts: ["Jilat es krim dari kiri", "Jilat es krim dari kanan"],
        pose: still(15, 10, "tongueOut", "tongueOut"),
        prop: () => place(0, 98, 1.12, whiteOutline(PROP.iceCream())),
      },
      {
        prompts: ["Senderan ke kanan", "Senderan ke kiri"],
        pose: still(18, 16, "calm", "calm"),
        prop: (W) => place(0, 30, 1, whiteOutline(PROP.moon(W), 1.2)),
      },
    ],
  },
  ngopi: {
    id: "ngopi",
    name: "Ngobrol",
    audience: "Buat sahabat yang jarang ketemu",
    scenes: [
      {
        prompts: both("Halo, kedengeran?"),
        pose: still(2, 0, "surprised", "smile"),
        prop: (W) => place(0, 66, 1, whiteOutline(PROP.tinCan(W), 1.2)),
      },
      {
        prompts: ["Cheers ke kanan!", "Cheers ke kiri!"],
        pose: reach("grip", 10, 4, ["laugh", "bigLaugh"]),
        prop: () => place(0, 62, 0.98, whiteOutline(PROP.glass())),
      },
      {
        prompts: ["Bisikin rahasia ke kanan", "Dengerin dari kiri"],
        pose: still(12, 8, "wink", "shocked"),
        prop: () => place(0, 24, 1, whiteOutline(PROP.psst(), 1.2)),
      },
      {
        prompts: both("Ngakak bareng!"),
        pose: still(8, 9, "bigLaugh", "laugh"),
        prop: (W) => PROP.hahaha(W),
      },
    ],
  },
  adu: {
    id: "adu",
    name: "Adu gaya",
    audience: "Buat yang nggak mau kalah",
    scenes: [
      {
        prompts: ["Pelototin yang di kanan", "Pelototin yang di kiri"],
        pose: still(10, 4, "holdBreath", "holdBreath"),
        prop: () => place(0, 60, 0.96, whiteOutline(PROP.lightning())),
      },
      {
        prompts: ["Dorong garisnya ke kanan!", "Dorong garisnya ke kiri!"],
        pose: reach("highFive", 8, 2, ["grimace", "grimace"]),
        prop: () => place(0, 60, 1, whiteOutline(PROP.crack(), 1.6)),
      },
      {
        prompts: both("Seri, damai dulu"),
        pose: still(4, 0, "smile", "flat"),
        prop: () => place(0, 101, 1, whiteOutline(PROP.truce())),
      },
      {
        prompts: ["Pegang piala dari kiri", "Pegang piala dari kanan"],
        pose: still(12, 7, "bigLaugh", "bigLaugh"),
        prop: () => place(0, 112, 1.24, whiteOutline(PROP.trophy("1"))),
      },
    ],
  },
};
export const DUO_THEME_LIST = Object.values(DUO_THEMES);
