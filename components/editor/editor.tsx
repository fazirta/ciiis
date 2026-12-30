"use client";

import {
  ArrowLeft,
  Blend,
  Download,
  GalleryVertical,
  Images,
  PenLine,
  Send,
  Shuffle,
  Sticker,
  Type,
  Undo2,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Drawing } from "@/components/drawing";
import { SendToAlbum } from "@/components/event/send-to-album";
import { TabBar } from "@/components/ui/tabs";
import { buttonClass, LinkButton, Button } from "@/components/ui/button";
import { FRAME_LIST } from "@/lib/frames";
import { describeStrip, isDuo, photoCount } from "@/lib/design";
import { PEN_SIZES } from "@/lib/art/doodle";
import { personArt } from "@/lib/art/people";
import { useSession } from "@/lib/session";
import { whir } from "@/lib/sound";
import { track } from "@/lib/track";
import { DoodleLayer } from "./doodle-layer";
import { DoodleTab, INITIAL_BRUSH } from "./doodle-tab";
import { PhotoLayer } from "./photo-layer";
import { StickerLayer } from "./sticker-layer";
import { SaveSheet } from "./save-sheet";
import { Preview } from "./preview";
import { FilterTab } from "./filter-tab";
import { PhotoTab } from "./photo-tab";
import { FrameTab } from "./frame-tab";
import { StickerTab } from "./sticker-tab";
import { TextTab } from "./text-tab";

const TABS = [
  { id: "frame", name: "Frame", Icon: GalleryVertical },
  { id: "filter", name: "Filter", Icon: Blend },
  { id: "stickers", name: "Stiker", Icon: Sticker },
  { id: "doodle", name: "Coret", Icon: PenLine },
  { id: "text", name: "Tulisan", Icon: Type },
  { id: "photos", name: "Foto", Icon: Images },
] as const;
type TabId = (typeof TABS)[number]["id"];
const EVENT_TABS: readonly TabId[] = ["filter", "stickers", "doodle", "photos"];

const pickRandom = <X,>(x: readonly X[]) => x[Math.floor(Math.random() * x.length)];

function EmptyEditor() {
  return (
    <main className="fixed inset-0 grid place-content-center justify-items-center bg-gray px-6 text-center">
      <Drawing
        box="-60 -62 120 92"
        content={personArt({ style: "curly", shirt: "#0090FF", expression: "tired" })}
        className="alive h-32 w-auto"
      />
      <h1 className="mt-2 text-4xl">Belum ada foto</h1>
      <p className="mt-3 max-w-80 text-charcoal">Foto dulu, nanti hasilnya muncul di sini.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <LinkButton href="/foto" size="large">
          Mulai foto
        </LinkButton>
        <LinkButton href="/riwayat" variant="outline" size="large">
          Buka Fotoku
        </LinkButton>
      </div>
    </main>
  );
}

export function Editor() {
  const router = useRouter();
  const query = useSearchParams();
  const ready = useSession((s) => s.ready);
  const design = useSession((s) => s.design);
  const canUndo = useSession((s) => s.past.length > 0);
  const { update, updatePhoto, undo, selectFrame, restore } = useSession.getState();
  const [pickedTab, setPickedTab] = useState<TabId>();
  const [sticker, setSticker] = useState<string | null>(null);
  const [photo, setPhoto] = useState(0);
  const [brush, setBrush] = useState(INITIAL_BRUSH);
  const center = useRef(0.5);
  const [sheet, setSheet] = useState<"save" | "album">();
  const [printing, setPrinting] = useState(() => query.has("new"));

  useEffect(() => void restore(), [restore]);
  useEffect(() => {
    if (!printing || !ready) return;
    router.replace("/foto/hasil", { scroll: false });
    whir(1.5);
    const t = setTimeout(() => setPrinting(false), 1900);
    return () => clearTimeout(t);
  }, [printing, router, ready]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !(e.target as Element).matches("input, textarea")) {
        e.preventDefault();
        useSession.getState().undo();
      }
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, []);

  if (!ready) return <main className="fixed inset-0 bg-gray" />;
  if (!design.photos.length) return <EmptyEditor />;

  const { event } = design;
  const tab = pickedTab ?? (event ? "filter" : "frame");
  const selectedPhoto = Math.min(photo, design.photos.length - 1);
  const inUse = selectedPhoto < photoCount(design);
  const openSave = () => {
    track("save_opened", describeStrip(design));
    setSheet("save");
  };
  const shuffle = () => {
    const f = pickRandom(FRAME_LIST.filter((x) => x.id !== design.frame));
    selectFrame(f.id, {
      color: { ...design.color, [f.id]: pickRandom(f.colors).id },
      filter: null,
      strength: 1,
    });
  };

  return (
    <main className="fixed inset-0 grid grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-gray md:grid-cols-[minmax(0,1fr)_clamp(360px,34vw,460px)] md:grid-rows-[auto_minmax(0,1fr)]">
      <header className="flex h-14 items-center gap-1 px-2 md:col-span-2 md:h-18 md:px-5">
        <LinkButton
          href={event ? `/h/${event.id}` : "/foto"}
          variant="plain"
          size="icon"
          aria-label={event ? "Kembali ke halaman acara" : "Kembali ke daftar tema"}
        >
          <ArrowLeft />
        </LinkButton>
        <h1 className="hidden pl-2 text-2xl md:block">{event?.name ?? "Hasil foto"}</h1>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-label="Undo"
            disabled={!canUndo}
            onClick={undo}
            className={buttonClass({ variant: "plain", size: "icon" })}
          >
            <Undo2 />
          </button>
          {event ? (
            <button
              type="button"
              aria-label="Simpan ke HP"
              onClick={openSave}
              className={buttonClass({ variant: "plain", size: "icon" }, "md:w-auto md:gap-2 md:px-4")}
            >
              <Download />
              <span className="hidden md:inline">Simpan</span>
            </button>
          ) : isDuo(design) ? null : (
            <button
              type="button"
              aria-label="Acak frame dan warna"
              onClick={shuffle}
              className={buttonClass({ variant: "plain", size: "icon" }, "md:w-auto md:gap-2 md:px-4")}
            >
              <Shuffle />
              <span className="hidden md:inline">Acak</span>
            </button>
          )}
          <Button
            variant="yellow"
            className="mr-1 ml-1 h-11 md:mr-0 md:h-12"
            onClick={event ? () => setSheet("album") : openSave}
          >
            {event ? <Send /> : <Download />}
            {event ? "Kirim ke album" : "Simpan"}
          </Button>
        </div>
      </header>

      <div className="relative min-h-0 overflow-clip md:row-start-2">
        <Preview
          design={design}
          className="absolute inset-x-4 top-1 bottom-4 md:inset-x-10 md:top-4 md:bottom-12"
          printing={printing}
          centerRef={center}
          zoomed={tab === "stickers" || tab === "doodle" || tab === "photos"}
          fingers={tab === "doodle" ? 2 : 1}
          focus={tab === "photos" && inUse ? selectedPhoto : undefined}
        >
          {(art, scale) => (
            <>
              {tab === "photos" ? (
                <PhotoLayer
                  art={art}
                  scale={scale}
                  photos={design.photos}
                  selected={selectedPhoto}
                  onSelect={setPhoto}
                  onChange={(i, crop) =>
                    updatePhoto(design.photos[i].id, { crop }, `pan-${design.photos[i].id}`)
                  }
                />
              ) : null}
              <StickerLayer
                art={art}
                scale={scale}
                stickers={design.stickers}
                selected={sticker}
                onSelect={setSticker}
                active={tab === "stickers"}
                onChange={(id, p) =>
                  update(
                    { stickers: design.stickers.map((s) => (s.id === id ? { ...s, ...p } : s)) },
                    `sticker-${id}`,
                  )
                }
                onRemove={(id) => {
                  update({ stickers: design.stickers.filter((s) => s.id !== id) });
                  setSticker(null);
                }}
              />
              <DoodleLayer
                art={art}
                scale={scale}
                strokes={design.strokes}
                active={tab === "doodle"}
                brush={
                  brush.erasing
                    ? "eraser"
                    : {
                        pen: brush.pen,
                        color: brush.color,
                        size: PEN_SIZES.find((x) => x.id === brush.size)!.size * (art.w > 200 ? 1.6 : 1),
                      }
                }
                onAdd={(stroke) => update({ strokes: [...design.strokes, stroke] })}
                onErase={(strokes) => update({ strokes: [...strokes] }, "erase")}
              />
            </>
          )}
        </Preview>
      </div>

      <section
        aria-label="Edit strip"
        className="flex min-h-0 flex-col bg-white pb-[env(safe-area-inset-bottom)] md:row-start-2 md:pb-0"
      >
        <div className="h-53 overflow-y-auto overscroll-contain px-4 pt-3.5 md:order-2 md:h-auto md:flex-1 md:px-6 md:pt-6 md:pb-10">
          {tab === "frame" ? <FrameTab /> : null}
          {tab === "filter" ? <FilterTab /> : null}
          {tab === "stickers" ? (
            <StickerTab selected={sticker} onSelect={setSticker} center={center} />
          ) : null}
          {tab === "doodle" ? (
            <DoodleTab brush={brush} onChange={(patch) => setBrush((b) => ({ ...b, ...patch }))} />
          ) : null}
          {tab === "text" ? <TextTab /> : null}
          {tab === "photos" ? <PhotoTab selected={selectedPhoto} onSelect={setPhoto} /> : null}
        </div>
        <TabBar
          label="Menu edit"
          tabs={event ? TABS.filter((t) => EVENT_TABS.includes(t.id)) : TABS}
          value={tab}
          onChange={(id) => {
            setPrinting(false);
            setPickedTab(id);
          }}
        />
      </section>

      {sheet === "save" ? <SaveSheet design={design} onClose={() => setSheet(undefined)} /> : null}
      {sheet === "album" && event ? (
        <SendToAlbum design={{ ...design, event }} onClose={() => setSheet(undefined)} onSave={openSave} />
      ) : null}
    </main>
  );
}
