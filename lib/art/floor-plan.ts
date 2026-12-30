import { T, line } from "./base";
import { rect, times } from "./shapes";

const MAROON = "#7A2230";
const FLOOR = "#FFF7DF";
const WOOD = "#E9D9A6";
const YELLOW = "#FFC414";

export const FLOOR_PLAN_BOX = "0 0 640 560";

const marker = (x: number, y: number, n: number) =>
  `<circle cx="${x}" cy="${y}" r="21" fill="${YELLOW}" stroke="${MAROON}" stroke-width="4"/>` +
  T(x, y + 8.5, String(n), 25, { f: "Gabarito", w: 800, c: MAROON });

const card = (x: number, y: number) =>
  `<g transform="translate(${x} ${y}) rotate(-8)">${rect(-8, -11, 16, 22, YELLOW, ' rx="1.5"')}${rect(-4.5, -5, 9, 9, MAROON)}</g>`;

const table = (x: number, y: number) =>
  times(6, (i) => {
    const angle = (i / 6) * Math.PI * 2;
    return `<circle cx="${Math.round(x + Math.cos(angle) * 41)}" cy="${Math.round(y + Math.sin(angle) * 41)}" r="9" fill="${WOOD}"/>`;
  }).join("") +
  `<circle cx="${x}" cy="${y}" r="31" fill="#FFFFFF" stroke="${MAROON}" stroke-width="3"/>` +
  card(x, y);

const label = (x: number, y: number, text: string) => T(x, y, text, 17, { w: 700, c: MAROON });

export const floorPlan = () =>
  rect(0, 0, 640, 560, FLOOR) +
  line("M70 540H20V20H620V540H570M190 540H450", 8, MAROON) +
  rect(190, 24, 260, 74, "#F2B8C6") +
  `<circle cx="298" cy="56" r="13" fill="${MAROON}"/><circle cx="342" cy="56" r="13" fill="${MAROON}"/>` +
  label(320, 90, "Pelaminan") +
  `<path d="M130 520V330Q130 160 176 122M466 122Q520 150 520 250V520" fill="none" stroke="${MAROON}" stroke-width="3" stroke-dasharray="2 11" stroke-linecap="round"/>` +
  rect(564, 150, 34, 210, "#FFFFFF", ` stroke="${MAROON}" stroke-width="3"`) +
  `<g transform="rotate(90 581 255)">${label(581, 261, "Prasmanan")}</g>` +
  [
    [240, 200],
    [400, 200],
    [240, 320],
    [400, 320],
    [320, 430],
  ]
    .map(([x, y]) => table(x, y))
    .join("") +
  rect(36, 420, 52, 84, "#FFFFFF", ` stroke="${MAROON}" stroke-width="3"`) +
  card(62, 448) +
  rect(552, 420, 52, 84, "#FFFFFF", ` stroke="${MAROON}" stroke-width="3"`) +
  card(578, 448) +
  card(168, 60) +
  marker(62, 486, 1) +
  marker(320, 320, 2) +
  marker(126, 60, 3) +
  marker(578, 486, 4) +
  label(130, 550, "Masuk") +
  label(510, 550, "Keluar");
