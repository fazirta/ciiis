import { beforeEach, describe, expect, test, vi } from "vitest";
import type { Foto } from "@/lib/rancangan";
import { useSesi } from "@/lib/sesi";

const foto = (id: string): Foto => ({
  id,
  blob: new Blob(),
  w: 4,
  h: 3,
  cermin: false,
  geser: { x: 0, y: 0, s: 1 },
  adegan: null,
});
const stiker = { id: "a", jenis: "mahkota", x: 100, y: 300, s: 1, r: 0 } as const;
const kini = () => useSesi.getState();

beforeEach(() => {
  vi.useFakeTimers();
  kini().mulaiBaru({ frame: "polos" });
});

describe("urungkan", () => {
  test("satu gerakan menyambung dihitung sekali", () => {
    kini().ubah({ kuat: 0.9 }, "kuat");
    vi.advanceTimersByTime(50);
    kini().ubah({ kuat: 0.5 }, "kuat");
    kini().urungkan();
    expect(kini().rancangan.kuat).toBe(1);
  });

  test("gerakan setelah jeda berdiri sendiri", () => {
    kini().ubah({ kuat: 0.9 }, "kuat");
    vi.advanceTimersByTime(1000);
    kini().ubah({ kuat: 0.5 }, "kuat");
    kini().urungkan();
    expect(kini().rancangan.kuat).toBe(0.9);
  });

  test("foto baru tidak bisa diurungkan", () => {
    kini().ubah({ tanda: false });
    kini().isiFoto([foto("1")]);
    kini().urungkan();
    expect(kini().rancangan.foto).toHaveLength(1);
  });
});

test("stiker ikut pindah waktu ukuran kertasnya berubah", () => {
  kini().ubah({ stiker: [{ ...stiker }] });
  kini().pilihFrame("ktp");
  const [s] = kini().rancangan.stiker;
  expect(s.x).toBeGreaterThan(100);
  expect(s.y).toBeLessThan(300);
});

test("mengganti frame sebelum memotret ikut mengganti naskahnya", () => {
  kini().pilihFrame("wisuda");
  expect(kini().rancangan.naskah).toBe("wisuda");
  kini().isiFoto([foto("1")]);
  kini().pilihFrame("bukber");
  expect(kini().rancangan.naskah).toBe("wisuda");
});
