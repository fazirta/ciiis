import type { KeyboardEvent } from "react";

const STEPS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function moveWithArrows(e: KeyboardEvent<HTMLElement>) {
  const items = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=tab], [role=radio]")];
  const current = items.findIndex((x) => x === document.activeElement);
  if (current < 0) return;
  let target = current;
  if (e.key === "Home") target = 0;
  else if (e.key === "End") target = items.length - 1;
  else if (STEPS[e.key]) target = (current + STEPS[e.key] + items.length) % items.length;
  else return;
  e.preventDefault();
  items[target].focus();
  items[target].click();
}
