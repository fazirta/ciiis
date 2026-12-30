import { describe, expect, test } from "vitest";
import { drawStroke, PENS, resizeStroke, strokePath, touchesStroke, type Stroke } from "@/lib/art/doodle";

const stroke: Stroke = {
  id: "a",
  pen: "marker",
  color: "#DB1514",
  size: 4,
  points: [10, 10, 50, 10, 50, 60],
};

describe("drawing a stroke", () => {
  test("a tap leaves a dot", () => {
    expect(strokePath([5, 6])).toBe("M5 6l.01 0");
  });

  test("starts and ends where the finger did", () => {
    const d = strokePath(stroke.points);
    expect(d.startsWith("M10 10")).toBe(true);
    expect(d.endsWith("L50 60")).toBe(true);
  });

  test("every pen draws something", () => {
    for (const { id } of PENS) expect(drawStroke({ ...stroke, pen: id })).toContain("<path");
  });
});

describe("eraser", () => {
  test("hits the line between two points", () => {
    expect(touchesStroke(stroke, 30, 12, 1)).toBe(true);
  });

  test("misses strokes that are far away", () => {
    expect(touchesStroke(stroke, 20, 40, 5)).toBe(false);
  });

  test("hits a dot", () => {
    expect(touchesStroke({ ...stroke, points: [5, 6] }, 6, 7, 2)).toBe(true);
  });
});

test("resizing moves every point", () => {
  expect(resizeStroke(stroke, 2, 0.5)).toMatchObject({ size: 4, points: [20, 5, 100, 5, 100, 30] });
});
