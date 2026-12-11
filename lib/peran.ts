const kunci = (kode: string) => `ciiis-sisi-${kode}`;

export function catatPeran(kode: string, sisi: 0 | 1) {
  try {
    localStorage.setItem(kunci(kode), String(sisi));
  } catch {}
}
export function peranDi(kode: string): 0 | 1 | null {
  try {
    const s = localStorage.getItem(kunci(kode));
    return s === null ? null : s === "0" ? 0 : 1;
  } catch {
    return null;
  }
}
export function lupakanPeran(kode: string) {
  try {
    localStorage.removeItem(kunci(kode));
  } catch {}
}
