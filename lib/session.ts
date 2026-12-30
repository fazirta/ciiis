import { create } from "zustand";
import { findFrame, longDate, type FrameId } from "./frames";
import type { CustomFrame } from "./custom-frame";
import { resizeStroke } from "./art/doodle";
import { clearPhotoCache } from "./render/photo";
import type { ThemeId } from "./themes";
import { isDuo, drawFrame, newDesign, type Photo, type Design } from "./design";
import { loadSession, clearSession, saveSession } from "./storage";

type SessionState = {
  id: string;
  createdAt: number;
  ready: boolean;
  design: Design;
  past: Design[];
  changeKey: string;
  changedAt: number;
  update: (patch: Partial<Design>, key?: string) => void;
  updatePhoto: (id: string, patch: Partial<Photo>, key?: string) => void;
  undo: () => void;
  selectFrame: (id: FrameId, patch?: Partial<Design>) => void;
  selectCustomFrame: (custom: CustomFrame) => void;
  selectTheme: (id: ThemeId | null) => void;
  setPhotos: (photos: Photo[]) => void;
  startNew: (initial?: Partial<Design>) => void;
  open: (id: string, createdAt: number, design: Design) => void;
  restore: () => Promise<void>;
};

const newId = () => crypto.randomUUID();
const MAX_HISTORY = 40;
const MERGE_WINDOW = 600;

function rescaleDecorations(previous: Design, patch: Partial<Design>): Partial<Design> {
  if (!previous.stickers.length && !previous.strokes.length) return patch;
  const a = drawFrame(previous);
  const b = drawFrame({ ...previous, ...patch });
  if (a.w === b.w && a.h === b.h) return patch;
  const [kx, ky] = [b.w / a.w, b.h / a.h];
  return {
    ...patch,
    stickers: previous.stickers.map((sticker) => ({
      ...sticker,
      x: sticker.x * kx,
      y: sticker.y * ky,
      s: sticker.s * Math.sqrt(kx * ky),
    })),
    strokes: previous.strokes.map((stroke) => resizeStroke(stroke, kx, ky)),
  };
}

export const useSession = create<SessionState>()((set, get) => ({
  id: "",
  createdAt: 0,
  ready: false,
  design: newDesign(""),
  past: [],
  changeKey: "",
  changedAt: 0,

  update: (patch, key = "") =>
    set((s) => {
      const now = Date.now();
      const merging = key && key === s.changeKey && now - s.changedAt < MERGE_WINDOW;
      return {
        design: { ...s.design, ...patch },
        past: merging ? s.past : [...s.past.slice(1 - MAX_HISTORY), s.design],
        changeKey: key,
        changedAt: now,
      };
    }),
  updatePhoto: (id, patch, key) =>
    get().update(
      { photos: get().design.photos.map((photo) => (photo.id === id ? { ...photo, ...patch } : photo)) },
      key,
    ),
  undo: () =>
    set((s) =>
      s.past.length ? { design: s.past[s.past.length - 1], past: s.past.slice(0, -1), changeKey: "" } : s,
    ),
  selectFrame: (id, patch) => {
    const previous = get().design;
    const theme = previous.photos.length ? previous.theme : (findFrame(id)?.theme ?? previous.theme);
    get().update(rescaleDecorations(previous, { frame: id, theme, ...patch }));
  },
  selectCustomFrame: (custom) => get().update(rescaleDecorations(get().design, { frame: "custom", custom })),
  selectTheme: (theme) => get().update({ theme }),
  setPhotos: (photos) => set((s) => ({ design: { ...s.design, photos }, past: [], changeKey: "" })),
  startNew: (initial) => {
    clearPhotoCache();
    const previous = get().design;
    set({
      id: newId(),
      createdAt: Date.now(),
      ready: true,
      past: [],
      changeKey: "",
      design: {
        ...newDesign(longDate()),
        frame: isDuo(previous) ? "polos" : previous.frame,
        custom: previous.custom,
        theme: previous.theme,
        watermark: previous.watermark,
        ...initial,
      },
    });
  },
  open: (id, createdAt, design) => {
    clearPhotoCache();
    set({
      id,
      createdAt,
      design: { ...newDesign(design.date), ...design },
      ready: true,
      past: [],
      changeKey: "",
    });
  },
  restore: async () => {
    if (get().ready) return;
    const previous = await loadSession();
    if (get().ready) return;
    if (previous) get().open(previous.id, previous.createdAt, previous.design);
    else get().startNew();
  },
}));

export async function forgetSession(id?: string) {
  await useSession.getState().restore();
  const session = useSession.getState();
  if (id && session.id !== id) return;
  session.startNew();
  await clearSession();
}

let timer: ReturnType<typeof setTimeout> | undefined;
const save = () => {
  clearTimeout(timer);
  timer = undefined;
  const { id, createdAt, design, ready } = useSession.getState();
  if (!ready) return;
  if (design.photos.length || design.event) void saveSession({ id, createdAt, design });
  else void clearSession();
};
const flush = () => {
  if (timer !== undefined) save();
};
if (typeof window !== "undefined") {
  useSession.subscribe((s, previous) => {
    if (!s.ready || s.design === previous.design) return;
    clearTimeout(timer);
    timer = setTimeout(save, s.design.photos !== previous.design.photos ? 0 : 300);
  });
  addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
}
