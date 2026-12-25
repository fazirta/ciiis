"use client";

import { useState } from "react";
import { SceneSvg } from "@/components/drawing";
import { LinkButton } from "@/components/ui/button";
import { THEME_LIST, type ThemeId } from "@/lib/themes";
import { moveWithArrows } from "@/lib/arrow-keys";

export function ThemePicker() {
  const [id, setId] = useState<ThemeId>("bukber");
  const theme = THEME_LIST.find((x) => x.id === id)!;
  return (
    <>
      <div
        role="tablist"
        aria-label="Pilihan tema"
        onKeyDown={moveWithArrows}
        className="-mx-5 flex snap-x scroll-px-5 [scrollbar-width:none] gap-x-5 overflow-x-auto px-5 pb-2 font-heading text-2xl font-extrabold tracking-tight md:mx-0 md:flex-wrap md:gap-x-7 md:gap-y-1 md:px-0 md:text-[32px]"
      >
        {THEME_LIST.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            id={`tab-${x.id}`}
            aria-selected={x.id === id}
            aria-controls="theme-panel"
            tabIndex={x.id === id ? 0 : -1}
            onClick={() => setId(x.id)}
            className="shrink-0 snap-start py-1 text-ink/55 decoration-yellow decoration-[6px] underline-offset-8 transition-colors hover:text-ink aria-selected:text-ink aria-selected:underline"
          >
            {x.name}
          </button>
        ))}
      </div>
      <div id="theme-panel" role="tabpanel" aria-labelledby={`tab-${id}`} className="mt-6 md:mt-9">
        <ol className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-2.5">
          {theme.scenes.map((scene, i) => (
            <li key={id + i}>
              <div
                className="animate-[enter_.4s_var(--ease-bounce)_backwards]"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <SceneSvg
                  w={176}
                  h={140}
                  crew={theme.crew}
                  pose={scene.poses}
                  bg={scene.background}
                  prop={scene.prop}
                />
              </div>
              <p className="mt-2.5 font-heading text-lg leading-tight font-extrabold tracking-tight md:text-[22px]">
                {scene.prompt}
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <LinkButton href={`/foto/kamera?theme=${id}`} size="large">
            Foto pakai tema ini
          </LinkButton>
          <p className="text-charcoal">{theme.audience}</p>
        </div>
      </div>
    </>
  );
}
