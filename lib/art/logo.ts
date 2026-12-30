import { C, round } from "./base";

const letterI = (x: number, top: number, r = 0, expression = "") =>
  `<g transform="translate(${x} 0) rotate(${r} 0 100)"><path d="M0 ${top + 13.5}V86.5" stroke="currentColor" stroke-width="27" stroke-linecap="round" fill="none"/><circle cy="${top - 24.5}" r="18.5" fill="currentColor"/>${expression ? `<g fill="${expression}"><circle cx="-6.4" cy="${top - 27}" r="2.7"/><circle cx="6.4" cy="${top - 27}" r="2.7"/><path d="M-6.5 ${top - 19.5}q6.5 7.4 13 0" stroke="${expression}" stroke-width="3.1" fill="none" stroke-linecap="round"/></g>` : ""}</g>`;
export const LOGO_BOX = "0 -60 334 160";

export const logoArt = (expression = "") =>
  `<path d="M77 25.2A36.5 36.5 0 1 0 77 74.8" fill="none" stroke="currentColor" stroke-width="27" stroke-linecap="round"/>${letterI(118, 5, 0, expression)}${letterI(165, -15, 0, expression)}${letterI(214, 9, 9, expression)}<path transform="translate(251 0)" d="M65 24C60 16.5 52.5 13.5 44 13.5H36.5A18.25 18.25 0 0 0 36.5 50H47A18.25 18.25 0 0 1 47 86.5H39C29.5 86.5 21 83 15.5 75.5" fill="none" stroke="currentColor" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`;
const DOMAIN_ART = `<circle cx="355" cy="85" r="15" fill="currentColor"/>${letterI(399, 5)}<path d="M504.5 50A36.5 36.5 0 1 1 431.5 50A36.5 36.5 0 1 1 504.5 50ZM504.5 -40V86.5" transform="translate(12 0)" fill="none" stroke="currentColor" stroke-width="27" stroke-linecap="round"/>`;
const ADDRESS_WIDTH = 530;
export function smallLogo(x: number, y: number, h: number, color: string) {
  const k = h / 160;
  return `<g transform="translate(${round(x - (ADDRESS_WIDTH / 2) * k)} ${y}) scale(${Math.round(k * 10000) / 10000}) translate(0 60)" color="${color}">${logoArt()}${DOMAIN_ART}</g>`;
}
export const iconArt = (expression = true) =>
  `<rect width="50" height="100" fill="${C.red}"/><rect x="50" width="50" height="100" fill="${C.blue}"/><g transform="translate(-34.5 39) scale(.51)" color="#fff">${letterI(118, 30, -7, expression ? C.ink : "")}${letterI(165, 6, 0, expression ? C.ink : "")}${letterI(212, 30, 7, expression ? C.ink : "")}</g>`;
