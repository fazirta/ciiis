"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SceneSvg } from "@/components/drawing";
import { THEMES, type ThemeId } from "@/lib/themes";

export function ThemeCard({ id }: { id: ThemeId }) {
  const theme = THEMES[id];
  const [playing, setPlaying] = useState(false);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setI((x) => (x + 1) % 4), 620);
    return () => clearInterval(t);
  }, [playing]);
  const scene = theme.scenes[i];
  return (
    <Link
      href={`/foto/kamera?theme=${theme.id}`}
      onPointerEnter={() => setPlaying(true)}
      onPointerLeave={() => {
        setPlaying(false);
        setI(0);
      }}
      onFocus={() => setPlaying(true)}
      onBlur={() => setPlaying(false)}
      className="group block rounded-sm"
    >
      <span className="relative block overflow-hidden">
        <SceneSvg
          w={176}
          h={136}
          crew={theme.crew}
          pose={scene.poses}
          bg={scene.background}
          prop={scene.prop}
        />
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 flex h-1.5 opacity-0 group-hover:opacity-100"
        >
          {[0, 1, 2, 3].map((x) => (
            <span key={x} className={x <= i ? "flex-1 bg-yellow" : "flex-1 bg-white/50"} />
          ))}
        </span>
      </span>
      <span className="mt-2.5 block font-heading text-xl leading-tight font-extrabold tracking-tight group-hover:underline md:text-[26px]">
        {theme.name}
      </span>
      <span className="mt-0.5 block text-[15px] leading-snug text-charcoal">{theme.audience}</span>
    </Link>
  );
}
