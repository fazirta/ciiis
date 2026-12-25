"use client";

import { CanvasThumb } from "@/components/editor/canvas-thumb";
import { eventColor, type EventDraft } from "@/lib/event";
import { sampleSize } from "@/lib/samples";
import { FRAMES, initialTexts, longDate } from "@/lib/frames";
import { sampleContent } from "@/lib/render/sample-photos";
import { composeStrip } from "@/lib/render/strip";
import { cn } from "@/lib/cn";

type Shape = Pick<EventDraft, "frame" | "color" | "texts">;

export function SampleStrip({ event, className }: { event: Shape; className?: string }) {
  const f = FRAMES[event.frame];
  const { w, h } = sampleSize(event.frame);
  return (
    <div className={cn("relative", className)} style={{ aspectRatio: `${w}/${h}` }}>
      <CanvasThumb
        cacheKey={JSON.stringify([event.frame, event.color, event.texts])}
        render={() => {
          const text = { ...initialTexts(f, longDate()), ...event.texts };
          return composeStrip(sampleContent(f.draw(eventColor(event), text, { watermark: true }), f), 2.6);
        }}
        className="size-full bg-transparent"
      />
    </div>
  );
}
