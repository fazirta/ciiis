import { C, b } from "./dasar";

const huruf_i = (x: number, atas: number, r = 0, muka = "") =>
  `<g transform="translate(${x} 0) rotate(${r} 0 100)"><path d="M0 ${atas + 13.5}V86.5" stroke="currentColor" stroke-width="27" stroke-linecap="round" fill="none"/><circle cy="${atas - 24.5}" r="18.5" fill="currentColor"/>${muka ? `<g fill="${muka}"><circle cx="-6.4" cy="${atas - 27}" r="2.7"/><circle cx="6.4" cy="${atas - 27}" r="2.7"/><path d="M-6.5 ${atas - 19.5}q6.5 7.4 13 0" stroke="${muka}" stroke-width="3.1" fill="none" stroke-linecap="round"/></g>` : ""}</g>`;
export const LOGO_KOTAK = "0 -60 334 160";

export const isiLogo = (muka = "") =>
  `<path d="M77 25.2A36.5 36.5 0 1 0 77 74.8" fill="none" stroke="currentColor" stroke-width="27" stroke-linecap="round"/>${huruf_i(118, 5, 0, muka)}${huruf_i(165, -15, 0, muka)}${huruf_i(214, 9, 9, muka)}<path transform="translate(251 0)" d="M65 24C60 16.5 52.5 13.5 44 13.5H36.5A18.25 18.25 0 0 0 36.5 50H47A18.25 18.25 0 0 1 47 86.5H39C29.5 86.5 21 83 15.5 75.5" fill="none" stroke="currentColor" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`;
export function logoKecil(x: number, y: number, h: number, warna: string) {
  const k = h / 160;
  return `<g transform="translate(${b(x - 167 * k)} ${y}) scale(${b(k * 100) / 100}) translate(0 60)" color="${warna}">${isiLogo()}</g>`;
}
export const isiIkon = (muka = true) =>
  `<rect width="50" height="100" fill="${C.merah}"/><rect x="50" width="50" height="100" fill="${C.biru}"/><g transform="translate(-34.5 39) scale(.51)" color="#fff">${huruf_i(118, 30, -7, muka ? C.tinta : "")}${huruf_i(165, 6, 0, muka ? C.tinta : "")}${huruf_i(212, 30, 7, muka ? C.tinta : "")}</g>`;
