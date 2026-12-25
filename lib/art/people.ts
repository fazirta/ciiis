import { C, SKIN, line } from "./base";

export type HairStyle =
  | "short"
  | "bangs"
  | "long"
  | "ponytail"
  | "bun"
  | "curly"
  | "hijab"
  | "peci"
  | "gradCap"
  | "cap"
  | "headband";
export type Hand = (shirt: string, skin: string) => string;
export type HandName = "peace" | "peaceLeft" | "raised" | "heart" | "chin";
export type Character = {
  style: HairStyle;
  skin?: string;
  shirt?: string;
  accessory?: string;
  hair?: string;
  glasses?: boolean;
  motif?: "stripes" | "buttoned";
  small?: boolean;
};

const HAIR_COLOR = "#2B1A15";

const EYES = {
  open: `<circle cx="-8.5" cy="-32" r="2.7"/><circle cx="8.5" cy="-32" r="2.7"/>`,
  closed: line("M-12.5 -31.5q4 -4.5 8 0M4.5 -31.5q4 -4.5 8 0", 2.7),
  flat: `<circle cx="-8.5" cy="-32" r="2.7"/><circle cx="8.5" cy="-32" r="2.7"/>`,
  tired:
    line("M-12.7 -32.5H-4.3M4.3 -32.5H12.7", 2.6) +
    `<path d="M-11 -32.5a2.7 2.7 0 0 0 5 0zM6 -32.5a2.7 2.7 0 0 0 5 0z"/>`,
  sparkly: `<circle cx="-8.5" cy="-32" r="4.6"/><circle cx="8.5" cy="-32" r="4.6"/><g fill="#fff"><circle cx="-7" cy="-33.6" r="1.6"/><circle cx="10" cy="-33.6" r="1.6"/></g>`,
  wide: `<g fill="#fff" stroke="${C.ink}" stroke-width="1.5"><circle cx="-8.5" cy="-32.5" r="5"/><circle cx="8.5" cy="-32.5" r="5"/></g><circle cx="-8.5" cy="-32.5" r="1.9"/><circle cx="8.5" cy="-32.5" r="1.9"/>`,
  wink: line("M-12.5 -31.5q4 -4.5 8 0", 2.7) + `<circle cx="8.5" cy="-32" r="2.7"/>`,
};
const MOUTHS = {
  smile: line("M-6.5 -23.5q6.5 7 13 0", 2.9),
  laugh: `<path d="M-9 -25.5H9A9 9.5 0 0 1 -9 -25.5Z" fill="#7C1420"/><path d="M-6.5 -25.5H6.5V-23H-6.5Z" fill="#fff"/><path d="M-4.5 -18.3Q0 -22 4.5 -18.3Q0 -15 -4.5 -18.3Z" fill="#F0777B"/>`,
  tongueOut:
    line("M-7 -24.5q7 5 14 0", 2.9) + `<path d="M0 -22.3h6.4v4.2a3.2 3.2 0 0 1 -6.4 0Z" fill="#F0777B"/>`,
  surprised: `<ellipse cx="0" cy="-21.5" rx="4.2" ry="5.2" fill="#7C1420"/>`,
  straight: line("M-5.5 -21H5.5", 2.9),
  crooked: line("M-6 -20.5Q0 -23.5 6 -22", 2.9),
  drooling: `<path d="M-7.5 -25H7.5A7.5 8 0 0 1 -7.5 -25Z" fill="#7C1420"/><path d="M4 -22.5q5.5 6.5 1.5 9q-4 0 -1.5 -9z" fill="#8FD0FF"/>`,
  teeth:
    `<rect x="-7" y="-24.5" width="14" height="6.5" rx="2" fill="#fff" stroke="${C.ink}" stroke-width="2"/>` +
    line("M-2.3 -24V-18.5M2.3 -24V-18.5", 1.2),
  pout: line("M-2.5 -25q4.5 1.5 0 3.3q4.5 1.5 0 3.3", 2.5),
};
const EXPRESSIONS = {
  smile: ["open", "smile"],
  laugh: ["closed", "laugh"],
  bigLaugh: ["open", "laugh"],
  wink: ["wink", "smile"],
  tongueOut: ["wink", "tongueOut"],
  surprised: ["open", "surprised"],
  pout: ["closed", "pout"],
  calm: ["closed", "smile"],
  flat: ["flat", "straight"],
  holdBreath: ["wide", "pout"],
  tired: ["tired", "crooked"],
  drooling: ["sparkly", "drooling"],
  shocked: ["wide", "surprised"],
  grimace: ["flat", "teeth"],
  touched: ["sparkly", "smile"],
} as const satisfies Record<string, readonly [keyof typeof EYES, keyof typeof MOUTHS]>;
export type Expression = keyof typeof EXPRESSIONS;
function hair(style: HairStyle, color: string, accessory: string): [back: string, front: string] {
  const cap = `<path d="M-24.5 -29A24.5 24.5 0 0 1 24.5 -29Q21 -40 9 -41Q-8 -42 -24.5 -29Z" fill="${color}"/>`;
  const bangs = `<path d="M-24.5 -30A24.5 24.5 0 0 1 24.5 -30Q22 -37.5 17 -38.5Q0 -36 -17 -38.5Q-22 -37.5 -24.5 -30Z" fill="${color}"/>`;
  switch (style) {
    case "short":
      return ["", cap];
    case "bangs":
      return [
        `<path d="M-28 -30A28 28 0 0 1 28 -30V-14A8 8 0 0 1 20 -6H-20A8 8 0 0 1 -28 -14Z" fill="${color}"/>`,
        bangs,
      ];
    case "long":
      return [
        `<path d="M-28 -30A28 28 0 0 1 28 -30L31 18Q0 30 -31 18Z" fill="${color}"/>`,
        `<path d="M-24.5 -28A24.5 24.5 0 0 1 24.5 -28Q18 -42 2 -45Q-14 -42 -24.5 -28Z" fill="${color}"/>`,
      ];
    case "ponytail":
      return [
        `<path d="M14 -50C40 -58 42 -26 31 -10C30 -24 26 -36 14 -40Z" fill="${color}"/>`,
        cap + `<circle cx="18" cy="-49" r="4.5" fill="${accessory}"/>`,
      ];
    case "bun":
      return [
        `<circle cx="0" cy="-58" r="11" fill="${color}"/>`,
        bangs +
          `<path d="M-9 -52Q0 -48 9 -52" stroke="${accessory}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      ];
    case "curly":
      return [
        [-22, -14, -26, 22, 14, 26]
          .map(
            (x, i) => `<circle cx="${x}" cy="${[-46, -54, -32, -46, -54, -32][i]}" r="10" fill="${color}"/>`,
          )
          .join("") + `<circle cy="-56" r="11" fill="${color}"/>`,
        [-16, -6, 5, 15]
          .map((x, i) => `<circle cx="${x}" cy="${[-46, -50, -50, -46][i]}" r="8" fill="${color}"/>`)
          .join(""),
      ];
    case "hijab":
      return [
        `<path d="M0 -60C-33 -60 -34 -30 -31 -8C-29 4 29 4 31 -8C34 -30 33 -60 0 -60Z" fill="${accessory}"/>`,
        `<path fill-rule="evenodd" d="M0 -60C-33 -60 -34 -30 -31 -8C-36 6 -32 18 -29 24Q0 38 29 24C32 18 36 6 31 -8C34 -30 33 -60 0 -60ZM0 -51.5C13 -51.5 19.5 -42 19.5 -31C19.5 -18 11 -9.5 0 -9.5C-11 -9.5 -19.5 -18 -19.5 -31C-19.5 -42 -13 -51.5 0 -51.5Z" fill="${accessory}"/>` +
          line("M-22 -6Q2 14 29 4", 2.2, "rgba(0,0,0,.18)"),
      ];
    case "peci":
      return [
        "",
        `<path d="M-24.5 -29A24.5 24.5 0 0 1 24.5 -29L22.5 -40H-22.5Z" fill="${color}"/><path d="M-23 -39L-20 -58Q0 -63 20 -58L23 -39Q0 -45 -23 -39Z" fill="#17171A"/>` +
          line("M-20 -57.5Q0 -52 20 -57.5", 1.6, "rgba(255,255,255,.22)"),
      ];
    case "gradCap":
      return [
        "",
        cap +
          `<path d="M-19 -45V-54H19V-45Q0 -50 -19 -45Z" fill="#17171A"/><path d="M0 -68L34 -56.5L0 -46L-34 -56.5Z" fill="#222226"/>` +
          line("M0 -57L25 -53V-40", 2.4, C.yellow) +
          `<circle cx="25" cy="-38" r="3.6" fill="${C.yellow}"/>`,
      ];
    case "cap":
      return [
        "",
        cap +
          `<path d="M-24.5 -38A24.5 22 0 0 1 24.5 -38Z" fill="${accessory}"/><path d="M4 -42H33A5 5 0 0 1 33 -35.5H4Z" fill="${accessory}"/>`,
      ];
    case "headband":
      return [
        `<path d="M-28 -30A28 28 0 0 1 28 -30V-14A8 8 0 0 1 20 -6H-20A8 8 0 0 1 -28 -14Z" fill="${color}"/>`,
        bangs +
          `<path d="M-23 -44L-20 -66L-5 -54ZM23 -44L20 -66L5 -54Z" fill="${accessory}"/>` +
          line("M-23 -42A25 25 0 0 1 23 -42", 4, accessory),
      ];
    default:
      return ["", ""];
  }
}
const HANDS: Record<HandName, Hand> = {
  peace: (shirt, skin) =>
    line("M19 26L38 2", 13, shirt) +
    `<circle cx="39" cy="-1" r="7.5" fill="${skin}"/>` +
    line("M37 -6L32 -20M42 -6L47 -19", 5.2, skin),
  peaceLeft: (shirt, skin) => `<g transform="scale(-1 1)">${HANDS.peace(shirt, skin)}</g>`,
  raised: (shirt, skin) =>
    line("M19 24L42 -34M-19 24L-42 -34", 13, shirt) +
    `<circle cx="43" cy="-38" r="7.5" fill="${skin}"/><circle cx="-43" cy="-38" r="7.5" fill="${skin}"/>`,
  heart: (shirt, skin) =>
    line("M19 26L36 4", 13, shirt) +
    `<circle cx="37" cy="1" r="7.5" fill="${skin}"/><path transform="translate(38 -17)" d="M0 7C-10 0 -8 -8 -3.5 -8C-1.5 -8 0 -6 0 -5C0 -6 1.5 -8 3.5 -8C8 -8 10 0 0 7Z" fill="${C.red}" stroke="#fff" stroke-width="1.6"/>`,
  chin: (shirt, skin) =>
    line("M19 28L31 2L14 -7", 12, shirt) + `<circle cx="13" cy="-8" r="7" fill="${skin}"/>`,
};
export const cracker = (x: number, y: number, r = 17) =>
  `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#FFF4DA" stroke="#D9BE86" stroke-width="1.6"/>${[0.72, 0.44, 0.18].map((k, i) => `<path d="M${-r * k} 0${[...Array(6)].map((_, j) => `a${(((r * k) / 6) * 1.15).toFixed(2)} ${((r * k) / 5).toFixed(2)} 0 0 ${j % 2} ${((r * k) / 3).toFixed(2)} 0`).join("")}" fill="none" stroke="#D9BE86" stroke-width="1.7" transform="rotate(${i * 55})"/>`).join("")}</g>`;
const HAND_ENDS = {
  heart: (x: number, y: number, skin: string) =>
    `<path d="M${x + 0.4} ${y + 15}C${x - 8} ${y + 9} ${x - 17} ${y + 1} ${x - 16} ${y - 8}C${x - 15} ${y - 17} ${x - 4} ${y - 17} ${x + 0.4} ${y - 8}Z" fill="#fff"/>` +
    line(
      `M${x} ${y + 15}C${x - 8} ${y + 9} ${x - 17} ${y + 1} ${x - 16} ${y - 8}C${x - 15} ${y - 17} ${x - 4} ${y - 17} ${x} ${y - 8}`,
      6,
      skin,
    ),
  highFive: (x: number, y: number, skin: string) =>
    line(`M${x - 4.2} ${y + 9}V${y - 13}`, 8.4, skin) +
    line(`M${x - 7} ${y + 5}L${x - 13} ${y - 3}`, 5, skin) +
    line(`M${x - 13} ${y - 19}l-6 -6M${x - 4} ${y - 23}v-8`, 2.8, C.yellow),
  grip: (x: number, y: number, skin: string) =>
    `<circle cx="${x - 13}" cy="${y + 2}" r="6.8" fill="${skin}"/>`,
  cracker: (x: number, y: number, skin: string) =>
    cracker(x, y - 6) + `<circle cx="${x - 15}" cy="${y + 2}" r="6.5" fill="${skin}"/>`,
};

export const reaching =
  (kind: keyof typeof HAND_ENDS, direction: 1 | -1, x: number, y: number): Hand =>
  (shirt, skin) => {
    const end = kind === "highFive" ? [x - 5, y + 8] : kind === "heart" ? [x - 12, y + 10] : [x - 16, y + 3];
    return `<g transform="scale(${direction} 1)">${line(`M17 30Q${(17 + end[0]) / 2 + 6} ${Math.max(30, end[1]) + 14} ${end[0]} ${end[1]}`, 12, shirt)}${HAND_ENDS[kind](x, y, skin)}</g>`;
  };

export type PersonOptions = Character & {
  x?: number;
  y?: number;
  s?: number;
  r?: number;
  expression?: Expression;
  hand?: HandName | Hand | "";
};

export type PersonArtOptions = Omit<PersonOptions, "x" | "y" | "s" | "r">;

export function personArt(o: PersonArtOptions) {
  const { skin = SKIN.b, shirt = C.ink, style, expression = "smile", hand, accessory = C.yellow } = o;
  const [back, front] = hair(style, o.hair ?? HAIR_COLOR, accessory);
  const [eyes, mouth] = EXPRESSIONS[expression];
  const motif =
    o.motif === "stripes"
      ? line("M-23 38H23M-23 52H23M-23 66H23", 5, "rgba(255,255,255,.85)")
      : o.motif === "buttoned"
        ? line("M-9 2L0 14L9 2M0 14V120", 2.4, "rgba(255,255,255,.55)")
        : "";
  const glasses = o.glasses
    ? line("M-1.5 -32H1.5", 2.3) +
      `<g fill="rgba(255,255,255,.25)" stroke="${C.ink}" stroke-width="2.3"><circle cx="-9" cy="-32" r="7.3"/><circle cx="9" cy="-32" r="7.3"/></g>`
    : "";
  const arm = typeof hand === "function" ? hand(shirt, skin) : hand ? HANDS[hand](shirt, skin) : "";
  return `${back}<path d="M-23 200V23A23 23 0 0 1 23 23V200Z" fill="${shirt}"/>${motif}<circle cy="-30" r="24" fill="${skin}"/><g fill="#F0777B" opacity=".42"><circle cx="-14.5" cy="-24.5" r="4"/><circle cx="14.5" cy="-24.5" r="4"/></g><g class="eyes" fill="${C.ink}">${EYES[eyes]}</g>${MOUTHS[mouth]}${front}${glasses}${arm}`;
}

export const person = ({ x = 0, y = 0, s = 1, r = 0, ...o }: PersonOptions) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${personArt(o)}</g>`;

const cream = "#F4F1EA";
export const CREWS = {
  campus: [
    { style: "hijab", accessory: cream, shirt: C.ink, skin: SKIN.b },
    { style: "short", glasses: true, shirt: cream, skin: SKIN.c },
    { style: "curly", shirt: C.yellow, skin: SKIN.d },
  ],
  couple: [
    { style: "bangs", accessory: C.red, shirt: cream, skin: SKIN.a },
    { style: "short", shirt: C.ink, skin: SKIN.b },
  ],
  lebaran: [
    { style: "peci", shirt: cream, skin: SKIN.c, motif: "buttoned" },
    { style: "hijab", accessory: "#BFD8C6", shirt: "#2F6B4F", skin: SKIN.b },
    { style: "ponytail", accessory: C.yellow, shirt: cream, skin: SKIN.b, small: true },
  ],
  graduation: [
    { style: "gradCap", shirt: "#222226", skin: SKIN.b },
    { style: "hijab", accessory: C.yellow, shirt: "#7A2230", skin: SKIN.c },
    { style: "gradCap", shirt: "#222226", skin: SKIN.a },
  ],
  office: [
    { style: "bun", accessory: C.yellow, shirt: cream, skin: SKIN.b, motif: "stripes" },
    { style: "cap", accessory: C.green, shirt: "#2B3A55", skin: SKIN.d },
    { style: "long", shirt: "#F2B8C6", skin: SKIN.a },
  ],
  concert: [
    { style: "headband", accessory: "#FF7EB6", shirt: C.ink, skin: SKIN.a },
    { style: "curly", shirt: cream, skin: SKIN.c, motif: "stripes" },
  ],
  besties: [
    { style: "ponytail", accessory: C.red, shirt: "#2B3A55", skin: SKIN.c },
    { style: "long", shirt: C.yellow, skin: SKIN.b },
  ],
  solo: [{ style: "bangs", accessory: C.yellow, shirt: C.ink, skin: SKIN.b, glasses: true }],
  dimas: [{ style: "short", shirt: "#2B3A55", skin: SKIN.c }],
  rani: [{ style: "hijab", accessory: "#F2B8C6", shirt: cream, skin: SKIN.b }],
} as const satisfies Record<string, readonly Character[]>;
export type CrewName = keyof typeof CREWS;
export type Pose = readonly [number, number, number, Expression, (HandName | Hand)?];
export const POSE: Record<1 | 2 | 3, readonly (readonly Pose[])[]> = {
  3: [
    [
      [0, 0, 0, "smile"],
      [0, -7, 0, "smile"],
      [0, 2, 0, "smile"],
    ],
    [
      [-1, 2, -6, "wink", "peaceLeft"],
      [0, -3, 0, "bigLaugh"],
      [1, 2, 6, "smile", "peace"],
    ],
    [
      [3, 8, 9, "laugh"],
      [0, -15, 0, "bigLaugh"],
      [-3, 8, -9, "laugh"],
    ],
    [
      [5, 5, 9, "pout"],
      [2, -4, 5, "tongueOut"],
      [-3, 2, -10, "laugh", "heart"],
    ],
  ],
  2: [
    [
      [0, 0, 0, "smile"],
      [0, -5, 0, "smile"],
    ],
    [
      [-1, 0, -6, "wink", "peaceLeft"],
      [1, 0, 6, "bigLaugh", "peace"],
    ],
    [
      [6, 3, 10, "laugh"],
      [-6, -2, -9, "laugh"],
    ],
    [
      [1, 4, 6, "pout"],
      [3, -4, 2, "surprised"],
    ],
  ],
  1: [
    [[0, 0, 0, "smile"]],
    [[-8, 0, -8, "wink", "peace"]],
    [[0, 6, 0, "bigLaugh", "raised"]],
    [[-4, 2, 8, "tongueOut", "heart"]],
  ],
};

export type SceneOptions = {
  w?: number;
  h?: number;
  crew?: CrewName | readonly Character[];
  pose?: number | readonly Pose[];
  bg?: string;
  zoom?: number;
};
export const sceneWidth = (w: number, h: number) => (120 * w) / h;
export type Placement = {
  index: number;
  x: number;
  y: number;
  r: number;
  s: number;
  person: PersonArtOptions;
};

export function composeCrew({
  w = 160,
  h = 120,
  crew = "campus",
  pose = 0,
  zoom = 1,
}: SceneOptions): Placement[] {
  const people: readonly Character[] = typeof crew === "string" ? CREWS[crew] : crew;
  const n = Math.min(3, people.length) as 1 | 2 | 3;
  const P = typeof pose === "number" ? POSE[n][pose % 4] : pose;
  const H = 120;
  const W = sceneWidth(w, h);
  const z = Math.min({ 1: 1.16, 2: 1.1, 3: 0.93 }[n], W / { 1: 78, 2: 122, 3: 176 }[n]) * zoom;
  const gap = (n === 3 ? 50 : 55) * z;
  const y0 = Math.max(H - 34 * z - 4 + (1 - z) * 10, 9 + 62 * z);
  const indexes = n === 3 ? [1, 0, 2] : n === 2 ? [0, 1] : [0];
  return indexes.map((i) => {
    const [dx, dy, r, expression, hand] = P[i];
    const character = people[i];
    return {
      index: i,
      x: W / 2 + (i - (n - 1) / 2) * gap + dx * z,
      y: y0 + dy * z + (character.small ? 20 * z : 0),
      s: z * (character.small ? 0.8 : 1),
      r,
      person: { ...character, expression, hand },
    };
  });
}

export function samplePhoto({ bg = C.blue, ...o }: SceneOptions = {}) {
  const W = sceneWidth(o.w ?? 160, o.h ?? 120);
  const content = composeCrew(o)
    .map(({ person: options, x, y, s, r }) => person({ ...options, x, y, s, r }))
    .join("");
  return `<rect x="-10" y="-10" width="${W + 20}" height="140" fill="${bg}"/>${content}`;
}
