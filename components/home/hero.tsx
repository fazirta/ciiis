"use client";

import { useEffect, useRef, useState } from "react";
import { Drawing } from "@/components/drawing";
import { LinkButton } from "@/components/ui/button";
import { THEMES, type ThemeId } from "@/lib/themes";
import { samplePhoto, personArt, composeCrew } from "@/lib/art/people";
import { smallLogo } from "@/lib/art/logo";

const SHOWCASE = ["pasfoto", "bukber", "wisuda", "nongkrong"] as const satisfies readonly ThemeId[];
const W = 176;

function Character({ id, index }: { id: ThemeId; index: number }) {
  const theme = THEMES[id];
  const scene = theme.scenes[index];
  return composeCrew({ w: W, h: 120, crew: theme.crew, pose: scene.poses }).map((p) => (
    <g
      key={p.index}
      style={{
        transform: `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg) scale(${p.s})`,
        transition: "transform .5s var(--ease-bounce)",
        ["--delay" as string]: `${p.index * 1.3 + 0.8}s`,
      }}
      dangerouslySetInnerHTML={{ __html: personArt(p.person) }}
    />
  ));
}

const Snapshot = ({ id, index }: { id: ThemeId; index: number }) => {
  const theme = THEMES[id];
  const scene = theme.scenes[index];
  return (
    <Drawing
      box={`0 0 ${W} 120`}
      preserveAspectRatio="xMidYMid slice"
      content={
        samplePhoto({ w: W, h: 120, crew: theme.crew, pose: scene.poses, bg: scene.background }) +
        scene.prop(W)
      }
      className="block size-full animate-[enter_.35s_var(--ease-bounce)]"
    />
  );
};

export function Hero() {
  const [id, setId] = useState<ThemeId>("pasfoto");
  const [count, setCount] = useState(0);
  const [flash, setFlash] = useState(0);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const finished = count === 4;
  const index = Math.min(3, count);
  const scene = THEMES[id].scenes[index];

  const snap = () => {
    if (busy) return;
    if (finished) {
      setCount(0);
      return;
    }
    setBusy(true);
    setFlash((n) => n + 1);
    timer.current = setTimeout(() => {
      setCount((n) => n + 1);
      setBusy(false);
    }, 240);
  };
  const change = (next: ThemeId) => {
    clearTimeout(timer.current);
    setBusy(false);
    setId(next);
    setCount(0);
  };

  return (
    <div className="relative mt-7 flex flex-1 flex-col justify-end pt-1 md:absolute md:inset-0 md:mt-0">
      <span
        aria-hidden
        className="absolute inset-y-0 right-0 w-1/2 bg-opposite lg:w-[40%] xl:w-[43%] md:max-lg:landscape:w-[34%]"
      />
      <ol aria-hidden className="relative mx-5 mb-8 grid grid-cols-4 gap-1.5 bg-white p-1.5 md:hidden">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="aspect-[176/120] overflow-hidden bg-gray">
            {i < count ? <Snapshot id={id} index={i} /> : null}
          </li>
        ))}
      </ol>

      <div className="relative mx-auto w-full max-w-140 md:absolute md:bottom-0 md:left-1/2 md:w-[54vw] md:max-w-[min(860px,96svh)] md:-translate-x-1/2 lg:left-[60%] lg:w-[46vw] xl:left-[57%] xl:w-[52vw] md:max-lg:landscape:left-[66%] md:max-lg:landscape:w-[42vw]">
        <p
          aria-live="polite"
          className="absolute -top-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-yellow px-5 py-2 text-center font-heading text-lg leading-tight font-extrabold whitespace-nowrap text-ink md:-top-5 md:px-7 md:py-3 md:text-2xl"
        >
          {finished ? "Selesai! Gampang, kan?" : scene.prompt}
        </p>
        <svg viewBox={`0 0 ${W} 120`} aria-hidden className="alive block h-auto w-full overflow-visible">
          <Character id={id} index={index} />
          {finished ? null : (
            <g
              key={`${id}${index}`}
              className="animate-[enter_.4s_var(--ease-bounce)]"
              dangerouslySetInnerHTML={{ __html: scene.prop(W) }}
            />
          )}
        </svg>
        <div className="absolute inset-x-0 bottom-5 flex justify-center md:bottom-7">
          {count === 0 ? (
            <span
              aria-hidden
              className="absolute bottom-3 left-[calc(50%+54px)] rounded-full bg-white px-3.5 py-1.5 text-sm font-bold whitespace-nowrap text-ink md:bottom-9 md:left-[calc(50%+70px)] md:px-4 md:py-2 md:text-base md:max-lg:hidden"
            >
              Coba pencet
            </span>
          ) : null}
          <button
            type="button"
            onClick={snap}
            aria-label={finished ? "Ulangi contoh" : `Jepret contoh ke-${index + 1} dari 4`}
            className="grid size-22 place-items-center rounded-full border-[5px] border-white bg-ink text-white transition-[scale] duration-150 ease-exit hover:scale-104 active:scale-92 md:size-28 md:border-[6px]"
          >
            <Drawing
              box="-24 -56 48 48"
              className="size-14 md:size-18"
              content={
                finished
                  ? `<g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M-11 -38A13 13 0 1 1 -12 -28M-12 -46V-37H-3"/></g>`
                  : `<g fill="currentColor"><circle cx="-8.5" cy="-37" r="3.2"/><circle cx="8.5" cy="-37" r="3.2"/></g><path d="M-8.5 -27q8.5 9 17 0" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>`
              }
            />
          </button>
        </div>
      </div>

      <div
        aria-hidden
        className="absolute right-[4.5vw] bottom-0 hidden h-[78svh] w-[calc(78svh/3.05)] max-w-[13vw] md:block"
      >
        <div
          className="absolute inset-x-0 bottom-0 aspect-[200/610] bg-white transition-transform duration-600 ease-exit"
          style={{
            transform: `translateY(${[70, 50, 29, 9, -5][count]}%) rotate(${finished ? 2.5 : 0}deg)`,
          }}
        >
          <div className="grid gap-[3%] p-[6%] pb-0">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-[176/125] overflow-hidden bg-gray">
                {i < count ? <Snapshot id={id} index={i} /> : null}
              </div>
            ))}
          </div>
          <Drawing
            box="0 0 200 60"
            content={smallLogo(100, 8, 40, "#141414")}
            className="absolute inset-x-0 bottom-[2%]"
          />
        </div>
      </div>

      <div className="absolute bottom-6 left-10 z-10 hidden items-center gap-2 xl:flex">
        {finished ? (
          <LinkButton href="/foto" variant="light" size="medium">
            Sekarang giliran kamu
          </LinkButton>
        ) : (
          SHOWCASE.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === id}
              onClick={() => change(option)}
              className="h-11 rounded-full border-2 border-on-backdrop/80 px-4 text-[15px] font-bold text-on-backdrop transition-colors hover:bg-on-backdrop/15 aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-ink"
            >
              {THEMES[option].name}
            </button>
          ))
        )}
      </div>

      {flash ? (
        <span
          key={flash}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-50 animate-[flash_.45s_ease-out_forwards] bg-white"
        />
      ) : null}
    </div>
  );
}
