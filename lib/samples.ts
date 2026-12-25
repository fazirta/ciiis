import type { FrameId } from "./frames";

export const sampleSize = (id: FrameId) =>
  id === "ktp"
    ? { w: 960, h: 608 }
    : ["koran", "rapor", "pasfoto"].includes(id)
      ? { w: 960, h: 1440 }
      : { w: 480, h: 1440 };
