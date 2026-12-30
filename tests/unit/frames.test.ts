import { describe, expect, it, test } from "vitest";
import { EVENT_FRAMES, textsFromEvent } from "@/lib/event";
import { FRAME_LIST, FRAMES, initialTexts, type Frame } from "@/lib/frames";
import { drawCustomFrame, customPhotoCount, newCustomFrame, LAYOUTS, type Layout } from "@/lib/custom-frame";

const DATE = "29 Desember 2026";
const all = Object.values(FRAMES);
const render = (f: Frame, color = f.colors[0]) => f.draw(color, initialTexts(f, DATE), { watermark: true });

describe.each(all.map((f) => [f.id, f] as const))("frame %s", (_, f) => {
  test("keeps every photo on the paper", () => {
    const art = render(f);
    for (const s of art.slots) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.y).toBeGreaterThanOrEqual(0);
      expect(s.x + s.w).toBeLessThanOrEqual(art.w);
      expect(s.y + s.h).toBeLessThanOrEqual(art.h);
    }
  });

  test("has as many photos as it says", () => {
    expect(new Set(render(f).slots.map((s) => s.photo)).size).toBe(f.count);
  });

  test("draws in every color", () => {
    for (const color of f.colors) {
      const art = render(f, color);
      expect(art.back + art.front).not.toMatch(/undefined|NaN/);
    }
  });

  test("default texts fit their fields", () => {
    const texts = initialTexts(f, DATE);
    for (const field of f.fields) expect(texts[field.id].length).toBeLessThanOrEqual(field.max);
  });

  test("survives empty texts", () => {
    const empty = Object.fromEntries(f.fields.map((field) => [field.id, ""]));
    const art = f.draw(f.colors[0], empty, { watermark: false });
    expect(art.back + art.front).not.toMatch(/undefined|NaN/);
  });
});

test("no frame is listed twice", () => {
  expect(new Set(FRAME_LIST.map((f) => f.id)).size).toBe(FRAME_LIST.length);
});

describe("texts from an event", () => {
  test("the name and details land in the right fields", () => {
    expect(textsFromEvent("hajatan", "Rani & Dimas", "Bandung, 12 Juni 2027")).toEqual({
      name: "Rani & Dimas",
      time: "Bandung, 12 Juni 2027",
    });
  });

  test("follows the case and length limit of the field", () => {
    for (const id of EVENT_FRAMES)
      for (const [fieldId, value] of Object.entries(
        textsFromEvent(id, "Reuni akbar angkatan sembilan delapan", "Solo"),
      )) {
        const field = FRAMES[id].fields.find((f) => f.id === fieldId)!;
        expect(value.length).toBeLessThanOrEqual(field.max);
        if (field.initial === field.initial.toUpperCase()) expect(value).toBe(value.toUpperCase());
      }
  });
});

describe("custom frames", () => {
  it.each(Object.keys(LAYOUTS) as Layout[])("%s layout", (layout) => {
    const frame = { ...newCustomFrame(), layout };
    const art = drawCustomFrame(frame, true);
    expect(art.slots).toHaveLength(customPhotoCount(frame));
    for (const s of art.slots) expect(s.x + s.w <= art.w && s.y + s.h <= art.h).toBe(true);
  });
});
