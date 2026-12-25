import { describe, expect, test } from "vitest";
import { FRAME_LIST } from "@/lib/frames";
import { THEME_LIST, DUO_THEME_LIST } from "@/lib/themes";
import { THEME_FRAMES } from "@/lib/theme-frames";

describe.each(THEME_LIST.map((theme) => [theme.id, theme] as const))("theme %s", (id, theme) => {
  test("prompts are short and unique", () => {
    const prompts = theme.scenes.map((scene) => scene.prompt);
    expect(new Set(prompts).size).toBe(4);
    for (const prompt of prompts) expect(prompt.length).toBeLessThanOrEqual(28);
  });

  test("props draw at any width", () => {
    for (const scene of theme.scenes)
      for (const width of [60, 100, 130, 176, 260]) expect(scene.prop(width)).not.toMatch(/undefined|NaN/);
  });

  test("has a matching frame", () => {
    expect(FRAME_LIST.map((f) => f.id)).toContain(THEME_FRAMES[id]);
  });
});

test.each(DUO_THEME_LIST.map((theme) => [theme.id, theme] as const))(
  "duo theme %s has prompts for both sides",
  (_, theme) => {
    expect(theme.scenes).toHaveLength(4);
    for (const scene of theme.scenes) {
      expect(scene.prompts).toHaveLength(2);
      expect(scene.prop(300)).not.toMatch(/undefined|NaN/);
    }
  },
);
