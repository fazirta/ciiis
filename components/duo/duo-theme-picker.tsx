"use client";

import { useEffect, useState } from "react";
import { LinkButton } from "@/components/ui/button";
import { DUO_THEME_LIST, DUO_THEMES, type DuoThemeId } from "@/lib/themes";
import { personArt, composeCrew } from "@/lib/art/people";

const W = 106;
const H = 120;
const SEQUENCE = [0, 1, 2, 3, 1] as const;
const INTERVAL = 1200;

function Person({ id, index, side }: { id: DuoThemeId; index: number; side: 0 | 1 }) {
  const poses = DUO_THEMES[id].scenes[index].pose(side ? -1 : 1, W, H);
  const [p] = composeCrew({ w: W, h: H, crew: side ? "dimas" : "rani", pose: [poses] });
  return (
    <g
      style={{
        transform: `translate(${p.x - (side ? 0 : W)}px, ${p.y}px) rotate(${p.r}deg) scale(${p.s})`,
        transition: "transform .5s var(--ease-bounce)",
        ["--delay" as string]: `${side * 1.7 + 0.8}s`,
      }}
      dangerouslySetInnerHTML={{ __html: personArt(p.person) }}
    />
  );
}

const PromptBubble = ({ text, className }: { text: string; className: string }) => (
  <span
    className={`absolute top-0 -translate-x-1/2 rounded-lg bg-yellow px-3.5 py-2 text-center font-heading text-base leading-tight font-extrabold text-balance text-ink md:px-5 md:py-2.5 md:text-[22px] ${className}`}
  >
    {text}
  </span>
);

export function DuoThemePicker() {
  const [id, setId] = useState<DuoThemeId>("kangen");
  const [step, setStep] = useState(0);
  const index = SEQUENCE[step];
  const scene = DUO_THEMES[id].scenes[index];
  const [left, right] = scene.prompts;

  useEffect(() => {
    if (step === SEQUENCE.length - 1) return;
    const t = setTimeout(
      () => setStep((n) => Math.min(n + 1, SEQUENCE.length - 1)),
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : INTERVAL,
    );
    return () => clearTimeout(t);
  }, [id, step]);

  return (
    <div className="relative mt-5 flex flex-1 flex-col justify-end md:mt-0">
      <button
        type="button"
        onClick={() => setStep((n) => (n === SEQUENCE.length - 1 ? 2 : n + 1))}
        className="relative mx-auto block w-full max-w-140 pt-8 md:w-[min(100%,118svh)] md:max-w-275 md:pt-4"
      >
        {left === right ? (
          <PromptBubble text={left} className="left-1/2 whitespace-nowrap" />
        ) : (
          <>
            <PromptBubble text={left} className="left-1/4 w-max max-w-[44%]" />
            <PromptBubble text={right} className="left-3/4 w-max max-w-[44%]" />
          </>
        )}
        <span className="sr-only">Lihat pose berikutnya</span>
        <svg
          viewBox={`${-W} 0 ${W * 2} ${H}`}
          aria-hidden
          className="alive block h-auto w-full overflow-visible"
        >
          <Person id={id} index={index} side={0} />
          <Person id={id} index={index} side={1} />
          <g
            key={`${id}${index}`}
            className="animate-[enter_.4s_var(--ease-bounce)]"
            dangerouslySetInnerHTML={{ __html: scene.prop(W * 2) }}
          />
        </svg>
      </button>
      <div className="relative bg-white px-5 pt-4 pb-7 text-ink md:absolute md:right-10 md:bottom-10 md:bg-transparent md:p-0 md:text-on-opposite">
        <div className="flex justify-between gap-x-1 md:mb-5 md:grid md:justify-items-start">
          {DUO_THEME_LIST.map((theme) => (
            <button
              key={theme.id}
              type="button"
              aria-pressed={theme.id === id}
              onClick={() => {
                setId(theme.id);
                setStep(0);
              }}
              className="-mx-2.5 rounded-full px-2.5 py-1.5 font-heading text-lg leading-tight font-extrabold tracking-tight transition-colors hover:underline aria-pressed:bg-yellow aria-pressed:text-ink md:-mx-4 md:px-4 md:text-[28px]"
            >
              {theme.name}
            </button>
          ))}
        </div>
        <LinkButton
          href={`/sebelahan/foto?theme=${id}`}
          size="large"
          className="mt-3 w-full md:mt-0 md:w-auto"
        >
          Mulai foto berdua
        </LinkButton>
      </div>
    </div>
  );
}
