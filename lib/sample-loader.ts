"use client";

import { sampleWidths } from "./samples";

export default function sampleLoader({ src, width }: { src: string; width: number }) {
  const file = src.split("/").at(-1)!;
  const widths = sampleWidths(file.replace(".webp", ""));
  return `/samples/${widths.find((w) => w >= width) ?? widths.at(-1)}/${file}`;
}
