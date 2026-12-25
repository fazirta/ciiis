import { round } from "./base";

type Point = readonly [number, number];
const CURVE: readonly [Point, Point, Point, Point] = [
  [26, 700],
  [18, 300],
  [66, 8],
  [238, 96],
];
const pointAt = (t: number): Point => {
  const u = 1 - t;
  const k = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
  return [0, 1].map((axis) => k.reduce((n, x, i) => n + x * CURVE[i][axis], 0)) as unknown as Point;
};

export const PENJOR_BOX = "0 0 300 700";

export function penjor({ stem = "#C99A1A", light = "#D9E27A", dark = "#F2C230" } = {}) {
  const [p0, p1, p2, p3] = CURVE.map((p) => p.join(" "));
  const leaf = (n: number) => {
    const t = 0.36 + 0.62 * (n / 25);
    const [x, y] = pointAt(t);
    const length = 30 + 34 * Math.sin((n / 25) * Math.PI) + (n % 3) * 5;
    const angle = (n % 2 ? -1 : 1) * (24 - n * 0.5) - 6;
    return `<path transform="translate(${round(x)} ${round(y)}) rotate(${round(angle)})" d="M0 0q11 ${round(length * 0.45)} 2 ${round(length)}q-12 ${round(-length * 0.4)} -2 ${round(-length)}z" fill="${n % 2 ? dark : light}"/>`;
  };
  const [x, y] = pointAt(1);
  const fringe = Array.from({ length: 7 }, (_, i) => {
    const s = i - 3;
    const length = 96 - Math.abs(s) * 13;
    return `<path d="M0 54q${s * 9} ${round(length * 0.4)} ${s * 11} ${length}q${-s * 2 - 6} ${round(-length * 0.4)} ${-s * 11} ${-length}z" fill="${i % 2 ? dark : light}"/>`;
  }).join("");
  return (
    `<path d="M${p0.replace(/ .*/, "")} 2400L${p0}C${p1} ${p2} ${p3}" fill="none" stroke="${stem}" stroke-width="7" stroke-linecap="round"/>` +
    Array.from({ length: 26 }, (_, n) => leaf(n)).join("") +
    `<g transform="translate(${round(x)} ${round(y)})"><path d="M0 0V42" stroke="${stem}" stroke-width="3"/>${fringe}<path d="M0 34l16 16l-16 16l-16 -16z" fill="${dark}"/><path d="M0 42l8 8l-8 8l-8 -8z" fill="${stem}"/></g>`
  );
}
