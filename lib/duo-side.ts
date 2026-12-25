const storageKey = (code: string) => `ciiis-side-${code}`;

export function saveSide(code: string, side: 0 | 1) {
  try {
    localStorage.setItem(storageKey(code), String(side));
  } catch {}
}
export function savedSide(code: string): 0 | 1 | null {
  try {
    const s = localStorage.getItem(storageKey(code));
    return s === null ? null : s === "0" ? 0 : 1;
  } catch {
    return null;
  }
}
export function forgetSide(code: string) {
  try {
    localStorage.removeItem(storageKey(code));
  } catch {}
}
