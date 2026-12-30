"use client";

import Image from "next/image";
import { useDeferredValue, useState, type ReactNode } from "react";
import { FrameField } from "@/components/frame/frame-field";
import { TextField, ColorPicker } from "@/components/ui/fields";
import { notify } from "@/components/ui/toaster";
import { Button } from "@/components/ui/button";
import { EVENT_FRAMES, textsFromEvent, eventColor, type EventDraft } from "@/lib/event";
import { samplePath, sampleSize, sampleSizes } from "@/lib/samples";
import { DATE_TOKEN, FRAMES, initialTexts, longDate, type Field, type FrameId } from "@/lib/frames";
import { errorMessage } from "@/lib/request";
import { SampleStrip } from "./sample-strip";

const initialText = (field: Field) => {
  if (field.choices) return initialTexts({ fields: [field] }, longDate())[field.id];
  return field.initial === DATE_TOKEN ? "" : field.initial;
};
const changedFields = (a: Record<string, string>, b: Record<string, string>) =>
  Object.fromEntries(Object.entries(a).filter(([k, v]) => b[k] !== v));

export function EventForm({
  header,
  initial,
  submitLabel,
  onSend,
}: {
  header?: ReactNode;
  initial: EventDraft;
  submitLabel: string;
  onSend: (draft: EventDraft) => Promise<void>;
}) {
  const [name, setName] = useState(initial.name);
  const [details, setDetails] = useState(initial.details);
  const [frame, setFrame] = useState<FrameId>(initial.frame);
  const [color, setColor] = useState(initial.color);
  const [edits, setEdits] = useState<Partial<Record<FrameId, Record<string, string>>>>({
    [initial.frame]: changedFields(
      initial.texts,
      textsFromEvent(initial.frame, initial.name, initial.details),
    ),
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const f = FRAMES[frame];
  const texts = { ...textsFromEvent(frame, name, details), ...edits[frame] };
  const draft: EventDraft = { name: name.trim(), details: details.trim(), frame, color, texts };
  const shown = useDeferredValue(draft);
  const c = eventColor(shown);

  const next = async () => {
    if (!draft.name) {
      setError("Nama acaranya belum diisi.");
      document.getElementById("event-name")?.querySelector("input")?.focus();
      return;
    }
    setBusy(true);
    try {
      await onSend({ ...draft, color: eventColor(draft).id });
    } catch (e) {
      notify(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void next();
      }}
      className="md:grid md:grid-cols-[1.1fr_1fr] md:gap-x-[5vw]"
    >
      <div className="px-5 pt-7 md:col-start-1 md:px-0 md:pt-10">
        {header}
        <div className="grid gap-4 lg:grid-cols-2">
          <div id="event-name">
            <TextField
              label="Nama acara"
              placeholder="Rani & Dimas"
              value={name}
              maxLength={40}
              autoComplete="off"
              error={error}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
            />
          </div>
          <TextField
            label="Tempat dan tanggal"
            placeholder="Bandung, 12 Juni 2027"
            value={details}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => setDetails(e.target.value)}
          />
        </div>
        <fieldset className="mt-9 min-w-0">
          <legend className="font-heading text-2xl font-extrabold tracking-tight">Pilih frame</legend>
          <div className="-mx-5 mt-3 flex snap-x scroll-px-5 [scrollbar-width:none] gap-4 overflow-x-auto px-5 pt-1 pb-2 md:mx-0 md:flex-wrap md:gap-x-5 md:gap-y-5 md:overflow-visible md:px-0">
            {EVENT_FRAMES.map((id) => {
              const size = sampleSize(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === frame}
                  onClick={() => {
                    setFrame(id);
                    setColor(FRAMES[id].colors[0].id);
                  }}
                  className="group grid shrink-0 snap-start content-start justify-items-center gap-1.5 rounded-sm text-sm font-semibold text-charcoal aria-pressed:font-extrabold aria-pressed:text-ink"
                >
                  <Image
                    src={samplePath(id)}
                    alt=""
                    width={size.w}
                    height={size.h}
                    sizes={sampleSizes(id, 120, 136)}
                    className="h-30 w-auto max-w-none outline-3 outline-offset-3 outline-transparent transition-[outline-color] group-hover:outline-silver group-aria-pressed:outline-ink md:h-34"
                  />
                  {FRAMES[id].name}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div
        className="mt-9 grid place-items-center overflow-hidden px-5 py-9 transition-colors duration-300 md:sticky md:top-0 md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:h-svh md:min-h-120 md:py-0"
        style={{ background: c.text }}
      >
        <SampleStrip
          event={shown}
          className="h-[58svh] max-w-full -rotate-2 drop-shadow-[0_18px_30px_rgb(0_0_0/.3)] md:h-[80svh]"
        />
      </div>

      <div className="px-5 pt-9 pb-14 md:col-start-1 md:px-0">
        {f.colors.length > 1 ? (
          <ColorPicker
            label="Warna frame"
            colors={f.colors}
            value={eventColor(draft).id}
            onChange={setColor}
            className="mb-7"
          />
        ) : null}
        <h2 className="text-2xl">Tulisan di frame</h2>
        <div className="mt-3 grid gap-4 lg:grid-cols-2">
          {f.fields.map((x) => (
            <FrameField
              key={frame + x.id}
              field={x}
              placeholder={x.initial === DATE_TOKEN ? "Tanggal foto" : undefined}
              value={texts[x.id] ?? initialText(x)}
              onChange={(text) => setEdits((u) => ({ ...u, [frame]: { ...u[frame], [x.id]: text } }))}
            />
          ))}
        </div>
        <Button type="submit" variant="yellow" size="large" busy={busy} className="mt-8 w-full md:w-auto">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
