import { b } from "./dasar";

type Titik = readonly [number, number];
const JALUR: readonly [Titik, Titik, Titik, Titik] = [
  [26, 700],
  [18, 300],
  [66, 8],
  [238, 96],
];
const di = (t: number): Titik => {
  const u = 1 - t;
  const k = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
  return [0, 1].map((s) => k.reduce((n, x, i) => n + x * JALUR[i][s], 0)) as unknown as Titik;
};

export const KOTAK_PENJOR = "0 0 300 700";

export function penjor({ tangkai = "#C99A1A", muda = "#D9E27A", tua = "#F2C230" } = {}) {
  const [p0, p1, p2, p3] = JALUR.map((p) => p.join(" "));
  const helai = (n: number) => {
    const t = 0.36 + 0.62 * (n / 25);
    const [x, y] = di(t);
    const panjang = 30 + 34 * Math.sin((n / 25) * Math.PI) + (n % 3) * 5;
    const putar = (n % 2 ? -1 : 1) * (24 - n * 0.5) - 6;
    return `<path transform="translate(${b(x)} ${b(y)}) rotate(${b(putar)})" d="M0 0q11 ${b(panjang * 0.45)} 2 ${b(panjang)}q-12 ${b(-panjang * 0.4)} -2 ${b(-panjang)}z" fill="${n % 2 ? tua : muda}"/>`;
  };
  const [x, y] = di(1);
  const juntai = Array.from({ length: 7 }, (_, i) => {
    const s = i - 3;
    const l = 96 - Math.abs(s) * 13;
    return `<path d="M0 54q${s * 9} ${b(l * 0.4)} ${s * 11} ${l}q${-s * 2 - 6} ${b(-l * 0.4)} ${-s * 11} ${-l}z" fill="${i % 2 ? tua : muda}"/>`;
  }).join("");
  return (
    `<path d="M${p0.replace(/ .*/, "")} 2400L${p0}C${p1} ${p2} ${p3}" fill="none" stroke="${tangkai}" stroke-width="7" stroke-linecap="round"/>` +
    Array.from({ length: 26 }, (_, n) => helai(n)).join("") +
    `<g transform="translate(${b(x)} ${b(y)})"><path d="M0 0V42" stroke="${tangkai}" stroke-width="3"/>${juntai}<path d="M0 34l16 16l-16 16l-16 -16z" fill="${tua}"/><path d="M0 42l8 8l-8 8l-8 -8z" fill="${tangkai}"/></g>`
  );
}
