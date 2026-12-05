"use client";

import { useCallback, useState } from "react";

export function useUkuran() {
  const [ukuran, setUkuran] = useState({ w: 0, h: 0 });
  const ref = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const ukur = () => setUkuran({ w: el.clientWidth, h: el.clientHeight });
    const p = new ResizeObserver(ukur);
    p.observe(el);
    ukur();
    return () => p.disconnect();
  }, []);
  return [ref, ukuran] as const;
}
