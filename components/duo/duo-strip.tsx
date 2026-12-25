"use client";

import { useEffect, useMemo, useState } from "react";
import { Preview } from "@/components/editor/preview";
import type { DuoThemeId } from "@/lib/themes";
import { placeholderPhotos } from "@/lib/render/placeholder";
import { newDesign, type Photo, type Design } from "@/lib/design";
import { interleave, type Part } from "@/lib/duo-client";

export const duoDesign = (a: Part, b: Part, date: string): Design => ({
  ...newDesign(date),
  frame: "duo",
  theme: null,
  texts: { duo: { left: a.name || "Kamu", right: b.name || "Dia" } },
  photos: interleave(a.photos, b.photos),
});

export function DuoStrip({
  duoTheme,
  a,
  b,
  date,
  printing,
  className,
}: {
  duoTheme: DuoThemeId;
  a: Part | null;
  b: Part | null;
  date: string;
  printing?: boolean;
  className?: string;
}) {
  const [placeholders, setPlaceholders] = useState<Photo[]>();
  const empty = !a ? 0 : !b ? 1 : null;
  useEffect(() => {
    if (empty === null) return;
    let cancelled = false;
    void placeholderPhotos(duoTheme, empty).then((photos) => !cancelled && setPlaceholders(photos));
    return () => {
      cancelled = true;
    };
  }, [empty, duoTheme]);
  const design = useMemo(() => {
    const fill = (part: Part | null, name: string) =>
      part ?? (placeholders ? { name, photos: placeholders } : null);
    const [left, right] = [fill(a, "Kamu"), fill(b, "Dia")];
    return left && right ? duoDesign(left, right, date) : null;
  }, [a, b, placeholders, date]);
  if (!design) return <div className={className} />;
  return <Preview design={design} className={className} printing={printing} />;
}
