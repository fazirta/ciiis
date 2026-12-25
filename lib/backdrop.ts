import { useSyncExternalStore } from "react";
import { BACKDROP_KEY } from "./backdrop-script";

export type Backdrop = "red" | "blue";
const listeners = new Set<() => void>();

export function setBackdrop(backdrop: Backdrop) {
  document.documentElement.dataset.backdrop = backdrop;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", backdrop === "blue" ? "#0090ff" : "#db1514");
  try {
    localStorage.setItem(BACKDROP_KEY, backdrop);
  } catch {}
  listeners.forEach((f) => f());
}

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};
export const useBackdrop = (): Backdrop =>
  useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.backdrop === "blue" ? "blue" : "red"),
    () => "red",
  );
