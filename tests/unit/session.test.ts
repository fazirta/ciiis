import { beforeEach, describe, expect, test, vi } from "vitest";
import type { Design, Photo } from "@/lib/design";
import { useSession } from "@/lib/session";

const photo = (id: string): Photo => ({
  id,
  blob: new Blob(),
  w: 4,
  h: 3,
  mirror: false,
  crop: { x: 0, y: 0, s: 1 },
  scene: null,
});
const sticker = { id: "a", kind: "crown", x: 100, y: 300, s: 1, r: 0 } as const;
const current = () => useSession.getState();

beforeEach(() => {
  vi.useFakeTimers();
  current().startNew({ frame: "polos" });
});

describe("undo", () => {
  test("one continuous drag is one step", () => {
    current().update({ strength: 0.9 }, "strength");
    vi.advanceTimersByTime(50);
    current().update({ strength: 0.5 }, "strength");
    current().undo();
    expect(current().design.strength).toBe(1);
  });

  test("a drag after a pause is its own step", () => {
    current().update({ strength: 0.9 }, "strength");
    vi.advanceTimersByTime(1000);
    current().update({ strength: 0.5 }, "strength");
    current().undo();
    expect(current().design.strength).toBe(0.9);
  });

  test("new photos cannot be undone", () => {
    current().update({ watermark: false });
    current().setPhotos([photo("1")]);
    current().undo();
    expect(current().design.photos).toHaveLength(1);
  });
});

test("stickers and doodles move along when the paper size changes", () => {
  const stroke = { id: "b", pen: "marker", color: "#DB1514", size: 3, points: [100, 300] } as const;
  current().update({ stickers: [{ ...sticker }], strokes: [stroke] });
  current().selectFrame("ktp");
  const { stickers, strokes } = current().design;
  expect(stickers[0].x).toBeGreaterThan(100);
  expect(stickers[0].y).toBeLessThan(300);
  expect(strokes[0].points).toEqual([stickers[0].x, stickers[0].y]);
});

test("opens photos saved before doodles existed", () => {
  const { strokes: _, ...saved } = current().design;
  current().open("old", 0, saved as Design);
  expect(current().design.strokes).toEqual([]);
});

test("changing the frame before taking photos also changes the theme", () => {
  current().selectFrame("wisuda");
  expect(current().design.theme).toBe("wisuda");
  current().setPhotos([photo("1")]);
  current().selectFrame("bukber");
  expect(current().design.theme).toBe("wisuda");
});
