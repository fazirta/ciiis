import { describe, expect, test } from "vitest";
import { frameNote } from "@/lib/frame-notes";
import { FRAME_LIST } from "@/lib/frames";

describe("frame notes", () => {
  test.each(FRAME_LIST.map((f) => [f.id, f] as const))(
    "%s has text ideas that fit its fields",
    (id, frame) => {
      const { about, alt, examples } = frameNote(id);
      expect(about.length).toBeGreaterThan(120);
      expect(alt).not.toBe("");
      expect(examples).toHaveLength(3);
      for (const [fieldId, text] of examples.flatMap(Object.entries)) {
        const field = frame.fields.find((f) => f.id === fieldId);
        expect(field, fieldId).toBeDefined();
        expect(text.length, text).toBeLessThanOrEqual(field!.max);
        if (field!.choices) expect(field!.choices).toContain(text);
      }
    },
  );

  test("no two frames share a description", () => {
    const all = FRAME_LIST.map((f) => frameNote(f.id));
    expect(new Set(all.map((n) => n.about)).size).toBe(all.length);
    expect(new Set(all.map((n) => n.alt)).size).toBe(all.length);
  });
});
