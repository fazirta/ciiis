import { C, T, line, place, sanitize } from "./base";
import { circle, estimateWidth, rect, stampPath, times } from "./shapes";

export const airmail = (w: number, h: number, colors: readonly [string, string]) =>
  rect(0, 0, w, h, "#FFFFFF") +
  times(Math.ceil((w + h) / 19.8), (i) => {
    const x = i * 19.8;
    return `<path d="M${x} 0h9.9l${-h} ${h}h-9.9Z" fill="${colors[i % 2]}"/>`;
  }).join("");

export const gingham = (w: number, h: number, size: number, paper: string, check: string) =>
  rect(0, 0, w, h, paper) +
  times(Math.ceil(w / size / 2), (i) => rect(i * size * 2, 0, size, h, check, ' opacity=".34"')).join("") +
  times(Math.ceil(h / size / 2), (i) => rect(0, i * size * 2, w, size, check, ' opacity=".34"')).join("");

export const DAISY = (outline: string, petal = "#FFFFFF", center: string = C.yellow) =>
  times(
    8,
    (i) =>
      `<ellipse cx="0" cy="-9" rx="4.2" ry="7" fill="${petal}" stroke="${outline}" stroke-width="1.1" transform="rotate(${i * 45})"/>`,
  ).join("") + circle(0, 0, 5, center, ` stroke="${outline}" stroke-width="1.1"`);

export const LEAF = `<path d="M0 0C6 -12 24 -14 34 -4C26 8 8 10 0 0Z" fill="#2F8F5B"/><path d="M3 -.6C12 -4 22 -5 31 -4" fill="none" stroke="#BFE3B4" stroke-width="1.6" stroke-linecap="round"/>`;

export const stamp = (w: number, h: number, shadow: string) => {
  const path = stampPath(w, h);
  return `<g transform="translate(${-w / 2} ${-h / 2})"><path d="${path}" transform="translate(1.6 2.4)" fill="${shadow}" opacity=".16"/><path d="${path}" fill="#FFFFFF"/></g>`;
};

export const postmark = (city: string, date: string, color: string) =>
  `<g opacity=".85"><g fill="none" stroke="${color}"><circle cx="0" cy="0" r="23" stroke-width="1.5"/><circle cx="0" cy="0" r="17.5"/><path d="M25 8q4 -4.5 8 0t8 0M24 14q4 -4.5 8 0t8 0M21 20q4 -4.5 8 0t8 0" stroke-width="1.4"/></g>${T(0, -4.6, city, 5.6, { f: "Gabarito", w: 800, c: color, max: 27 })}${T(0, 3.6, date, 7, { f: "Gabarito", w: 900, c: color, max: 31 })}${T(0, 10.6, "19.00", 5.4, { f: "Gabarito", w: 800, c: color })}</g>`;

export const STAR = "M0 -9L2.7 -3L9 -2.6L4.2 1.6L5.8 8L0 4.4L-5.8 8L-4.2 1.6L-9 -2.6L-2.7 -3Z";

export function lyric(
  x: number,
  y: number,
  text: string,
  colors: { sung: string; rest: string; edge: string },
) {
  const words = text.trim().split(/\s+/);
  const last = words.length > 1 ? words.pop()! : "";
  const sung = words.join(" ") + (last ? " " : "");
  return `<text x="${x}" y="${y}" font-size="13.5" font-family="Gabarito" font-weight="800" text-anchor="middle" data-max-width="162" stroke="${colors.edge}" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke"><tspan fill="${colors.sung}">${sanitize(sung)}</tspan><tspan fill="${colors.rest}">${sanitize(last)}</tspan></text>`;
}

const DOODLES = [
  `<circle cx="0" cy="0" r="5"/><path d="M-2 1q2 2 4 0"/>`,
  `<path d="M0 5C-9 -2 -4 -8 0 -3C4 -8 9 -2 0 5Z"/>`,
  `<rect x="-6" y="-4" width="12" height="9" rx="2"/><circle cx="0" cy=".5" r="2.4"/>`,
];
export const chatPaper = (paper: string, ink: string) =>
  rect(0, 0, 200, 600, paper) +
  `<g fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${times(
    54,
    (i) => {
      const row = Math.floor(i / 6);
      return `<g transform="translate(${(i % 6) * 36 + (row % 2) * 18 + 6} ${row * 60 + 66}) rotate(${((i * 47) % 60) - 30})">${DOODLES[i % 3]}</g>`;
    },
  ).join("")}</g>`;

export const ticks = (x: number, y: number, color: string) =>
  line(`M${x} ${y}l2.2 2.4l4.4 -5.2M${x + 3.6} ${y + 1.6}l.8 .8l4.4 -5.2`, 1.3, color);

export function chatBubble(
  y: number,
  message: string,
  color: { bubble: string; text: string; name: string },
) {
  const colon = message.indexOf(":");
  const name = colon > 0 ? message.slice(0, colon).trim() : "";
  const text = message.slice(colon > 0 ? colon + 1 : 0).trim();
  if (!text) return "";
  const width = Math.min(
    178,
    Math.max(48, 24 + Math.max(estimateWidth(text, 9.4), estimateWidth(name, 7.6))),
  );
  const max = width - 20;
  return (
    `<path d="M8 ${y}h${width - 7}a7 7 0 0 1 7 7v14a7 7 0 0 1 -7 7h${14 - width}a7 7 0 0 1 -7 -7v-14Z" fill="${color.bubble}"/>` +
    (name
      ? T(20, y + 10.5, name, 7.4, { a: "start", w: 800, c: color.name, max }) +
        T(20, y + 21.5, text, 9.4, { a: "start", w: 600, c: color.text, max })
      : T(20, y + 17.4, text, 9.4, { a: "start", w: 600, c: color.text, max }))
  );
}

export const daisies = (
  spots: readonly (readonly [x: number, y: number, size: number, turn: number])[],
  outline: string,
  petal?: string,
  center?: string,
) => spots.map(([x, y, s, r]) => place(x, y, s, DAISY(outline, petal, center), r)).join("");
