"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Drawing } from "@/components/drawing";
import { eventColor, type EventInfo, type EventStrip } from "@/lib/event";
import { cn } from "@/lib/cn";
import { qrPath } from "@/lib/art/cards";

const INTERVAL = 6500;
const PEG_COLORS = ["#DB1514", "#0090FF", "#FFC414", "#141414"];
const TILTS = [-1.6, 1.3, -0.8, 1.7, -1.2];

const columnsFor = (s?: EventStrip) => {
  const ratio = s ? s.w / s.h : 0.33;
  return ratio < 0.45 ? 4 : ratio < 1 ? 3 : 2;
};

function useRotation(strips: readonly EventStrip[], columns: number) {
  const [shown, setShown] = useState<string[]>([]);
  const latest = useRef(strips);
  const known = useRef(new Set<string>());
  const cursor = useRef(0);
  const hasStrips = strips.length > 0;

  useEffect(() => {
    latest.current = strips;
  }, [strips]);
  useEffect(() => {
    if (!hasStrips) return;
    const advance = () =>
      setShown((previous) => {
        const all = latest.current;
        const existing = previous.filter((id) => all.some((s) => s.id === id));
        if (!existing.length) {
          all.forEach((s) => known.current.add(s.id));
          cursor.current = columns;
          return all.slice(0, columns).map((s) => s.id);
        }
        const fresh = all.findLast((s) => !known.current.has(s.id));
        if (fresh) {
          known.current.add(fresh.id);
          return [fresh.id, ...existing].slice(0, columns + 1);
        }
        if (all.length <= columns)
          return [...existing, ...all.map((s) => s.id).filter((id) => !existing.includes(id))];
        for (let n = 0; n < all.length; n++) {
          const s = all[cursor.current++ % all.length];
          if (!existing.includes(s.id)) return [s.id, ...existing].slice(0, columns + 1);
        }
        return existing;
      });
    const initial = setTimeout(advance);
    const t = setInterval(advance, INTERVAL);
    return () => {
      clearTimeout(initial);
      clearInterval(t);
    };
  }, [hasStrips, columns]);

  return shown.flatMap((id) => strips.find((s) => s.id === id) ?? []);
}

export function BigScreen({
  event,
  strips,
  link,
}: {
  event: EventInfo;
  strips: readonly EventStrip[];
  link: string;
}) {
  const color = eventColor(event);
  const columns = columnsFor(strips[0]);
  const width = 66 / columns;
  const shown = useRotation(strips, columns);
  const qr = useMemo(() => qrPath(link || "https://"), [link]);
  const front = shown[0];

  return (
    <div className="[container-type:size] size-full">
      <div
        className="relative size-full overflow-hidden"
        style={{ background: color.text, color: color.paper }}
      >
        <span aria-hidden className="absolute top-[5cqh] left-0 h-[.3cqw] w-[70cqw] bg-current" />
        {shown.map((s, i) => (
          <div
            key={s.id}
            className="absolute top-[5cqh] left-[2.4cqw] transition-[translate] duration-1000 ease-exit"
            style={{ translate: `${i * width}cqw 0`, width: `${width - 1.8}cqw` }}
          >
            <div
              className={cn(
                "origin-top",
                i === 0 && "animate-[hang_1.1s_var(--ease-bounce)]",
                i >= columns && "animate-[drop_1s_ease-in_forwards]",
              )}
              style={{ rotate: `${TILTS[s.time % 5]}deg` }}
            >
              <span
                aria-hidden
                className="absolute -top-[1.6cqh] left-1/2 z-1 h-[4.4cqh] w-[.9cqw] -translate-x-1/2 rounded-[.2cqw]"
                style={{ background: PEG_COLORS[s.time % 4] }}
              />
              <img
                src={s.full}
                alt=""
                className="mx-auto block max-h-[75cqh] w-auto max-w-full shadow-[0_.6cqw_1.6cqw_rgb(0_0_0/.25)]"
              />
            </div>
          </div>
        ))}
        {front && (front.note || front.name) ? (
          <p
            key={front.id}
            className="absolute bottom-[3.4cqh] left-[2.8cqw] line-clamp-2 w-[64cqw] animate-[enter_.6s_var(--ease-exit)] text-[2.1cqw] leading-tight font-semibold break-words"
          >
            {front.note ? `“${front.note}” ` : null}
            <span className="font-extrabold">{front.name}</span>
          </p>
        ) : null}
        {strips.length ? null : (
          <p className="absolute inset-y-0 left-[5cqw] flex w-[58cqw] items-center font-heading text-[8.4cqw] leading-[.95] font-extrabold tracking-tight">
            Belum ada foto. Yuk, jadi yang pertama!
          </p>
        )}
        <div className="absolute inset-y-0 right-0 flex w-[29cqw] flex-col justify-center pr-[3cqw] pl-[1cqw]">
          <p className="line-clamp-3 font-heading text-[4.2cqw] leading-none font-extrabold tracking-tight break-words">
            {event.name}
          </p>
          {event.details ? (
            <p className="mt-[1cqw] text-[1.5cqw] leading-snug font-semibold">{event.details}</p>
          ) : null}
          <div className="mt-[2.4cqw] aspect-square w-full bg-white p-[1.5cqw]">
            <Drawing
              box={`0 0 ${qr.size} ${qr.size}`}
              content={`<path d="${qr.d}" fill="#141414"/>`}
              title="QR buat foto di acara ini"
              shapeRendering="crispEdges"
              className="size-full"
            />
          </div>
          <p className="mt-[1.4cqw] text-[1.8cqw] leading-tight font-bold">
            Scan buat foto. Hasilnya muncul di layar ini.
          </p>
        </div>
      </div>
    </div>
  );
}
