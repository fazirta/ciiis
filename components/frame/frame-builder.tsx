"use client";

import { ArrowLeft, Check, ImageUp, Palette, Shapes, Type, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CanvasThumb } from "@/components/editor/canvas-thumb";
import { SliderField, TextField, ChoiceGroup } from "@/components/ui/fields";
import { notify } from "@/components/ui/toaster";
import { TabBar } from "@/components/ui/tabs";
import { LinkButton, Button } from "@/components/ui/button";
import { useSize } from "@/components/use-size";
import { cn } from "@/lib/cn";
import {
  drawCustomFrame,
  newCustomFrame,
  LAYOUTS,
  type CustomFrame,
  type Pattern,
  type Layout,
} from "@/lib/custom-frame";
import { customSample } from "@/lib/render/custom-sample";
import { readOverlay } from "@/lib/render/holes";
import { C } from "@/lib/art/base";
import { useSession } from "@/lib/session";
import { listCustomFrames, saveCustomFrame } from "@/lib/storage";
import { track } from "@/lib/track";
import { textColorOn, patternShade } from "@/lib/color";

const TABS = [
  { id: "shape", name: "Bentuk", Icon: Shapes },
  { id: "color", name: "Warna", Icon: Palette },
  { id: "text", name: "Tulisan", Icon: Type },
  { id: "image", name: "Gambar", Icon: ImageUp },
] as const;
type TabId = (typeof TABS)[number]["id"];

const PAPERS = [
  C.paper,
  C.ink,
  C.red,
  C.blue,
  C.yellow,
  "#FFB3C1",
  "#BFE3B4",
  "#CDB8FF",
  "#1C2350",
  "#0F5B3A",
  "#F26B21",
  "#7A2230",
];
const PATTERNS: readonly { id: Pattern; name: string }[] = [
  { id: "plain", name: "Polos" },
  { id: "checks", name: "Kotak" },
  { id: "stripes", name: "Garis" },
  { id: "dots", name: "Titik" },
  { id: "hearts", name: "Hati" },
  { id: "stars", name: "Bintang" },
];

function ColorField({
  label,
  value,
  onChange,
  choices = PAPERS,
}: {
  label: string;
  value: string;
  onChange: (color: string) => void;
  choices?: readonly string[];
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-[15px] font-bold">{label}</legend>
      <div className="flex flex-wrap gap-2.5">
        {choices.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`${label} ${color}`}
            aria-pressed={color === value}
            onClick={() => onChange(color)}
            className="size-9 rounded-full border-2 border-white outline-2 outline-silver aria-pressed:outline-[3px] aria-pressed:outline-ink"
            style={{ background: color }}
          />
        ))}
        <label
          className={cn(
            "relative size-9 overflow-hidden rounded-full border-2 border-white outline-2 outline-silver",
            !choices.includes(value) && "outline-[3px] outline-ink",
          )}
          style={{
            background: choices.includes(value)
              ? "conic-gradient(#DB1514,#FFC414,#1E8A5A,#0090FF,#7C2FE8,#DB1514)"
              : value,
          }}
        >
          <span className="sr-only">{label} warna lain</span>
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </fieldset>
  );
}

function ShapeIcon({ id }: { id: Layout }) {
  const { w, h, slots } = LAYOUTS[id].geometry;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden className="h-17 w-auto">
      <rect width={w} height={h} fill="currentColor" opacity=".18" />
      {slots.map((s, i) => (
        <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fill="currentColor" />
      ))}
    </svg>
  );
}

function FilePicker({
  accept,
  onPick,
  children,
}: {
  accept: string;
  onPick: (file: File) => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button variant="muted" size="small" onClick={() => ref.current?.click()}>
        {children}
      </Button>
      <input
        ref={ref}
        type="file"
        hidden
        accept={accept}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onPick(file);
        }}
      />
    </>
  );
}

function FramePreview({ frame }: { frame: CustomFrame }) {
  const [container, size] = useSize();
  const art = drawCustomFrame(frame, true);
  const scale = size.w ? Math.min(size.w / art.w, size.h / art.h) : 0;
  const cacheKey = JSON.stringify({
    ...frame,
    background: frame.background?.size,
    overlay: frame.overlay?.slots,
  });
  return (
    <div ref={container} className="absolute inset-x-4 top-1 bottom-4 grid place-items-center md:inset-12">
      {scale ? (
        <div style={{ width: art.w * scale, height: art.h * scale }}>
          <CanvasThumb
            cacheKey={cacheKey}
            render={() => customSample(frame, 3)}
            className="size-full bg-transparent drop-shadow-[0_6px_14px_rgb(20_20_20/.22)]"
          />
        </div>
      ) : null}
    </div>
  );
}

export function FrameBuilder() {
  const router = useRouter();
  const query = useSearchParams();
  const id = query.get("id");
  const toResult = query.get("back") === "result";
  const [frame, setFrame] = useState<CustomFrame>();
  const [tab, setTab] = useState<TabId>("shape");
  const update = (p: Partial<CustomFrame>) => setFrame((x) => x && { ...x, ...p });

  useEffect(() => {
    void listCustomFrames().then((list) => setFrame(list.find((x) => x.id === id) ?? newCustomFrame()));
    void useSession.getState().restore();
  }, [id]);

  const save = async () => {
    if (!frame) return;
    const ready = { ...frame, name: frame.name.trim() || "Frame buatanku" };
    if (!(await saveCustomFrame(ready)))
      notify("Frame nggak bisa disimpan di browser ini, tapi masih bisa dipakai sekarang.");
    track("custom_frame_saved", { kind: ready.kind });
    useSession.getState().selectCustomFrame(ready);
    if (toResult) router.push("/foto/hasil");
    else {
      notify("Frame tersimpan di HP ini.");
      router.push("/frame");
    }
  };

  const upload = async (file: File) => {
    try {
      const overlay = await readOverlay(file);
      if (overlay.slots.length) update({ kind: "upload", overlay });
      else
        notify(
          "Nggak ada bagian transparan di gambar itu. Export ulang jadi PNG dengan background transparan.",
        );
    } catch {
      notify("Gambar nggak bisa dibuka. Coba PNG lain.");
    }
  };

  if (!frame) return <main className="fixed inset-0 bg-gray" />;
  const isUpload = frame.kind === "upload";
  return (
    <main className="fixed inset-0 grid grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-gray md:grid-cols-[minmax(0,1fr)_clamp(360px,34vw,460px)] md:grid-rows-[auto_minmax(0,1fr)]">
      <header className="flex h-14 items-center gap-1 px-2 md:col-span-2 md:h-18 md:px-5">
        <LinkButton
          href={toResult ? "/foto/hasil" : "/frame"}
          variant="plain"
          size="icon"
          aria-label="Kembali"
        >
          <ArrowLeft />
        </LinkButton>
        <h1 className="pl-1 text-xl md:pl-2 md:text-2xl">Bikin frame</h1>
        <Button variant="yellow" className="mr-1 ml-auto h-11 md:mr-0 md:h-12" onClick={() => void save()}>
          <Check />
          Simpan
        </Button>
      </header>

      <div className="relative min-h-0 overflow-clip md:row-start-2">
        <FramePreview frame={frame} />
      </div>

      <section
        aria-label="Atur frame"
        className="flex min-h-0 flex-col bg-white pb-[env(safe-area-inset-bottom)] md:row-start-2 md:pb-0"
      >
        <div className="h-58 overflow-y-auto overscroll-contain px-4 pt-4 pb-4 md:order-2 md:h-auto md:flex-1 md:px-6 md:pt-6 md:pb-10">
          {tab !== "image" && isUpload ? (
            <div className="grid justify-items-start gap-3">
              <p className="text-charcoal">
                Frame ini pakai gambar yang kamu upload, jadi bentuk dan warnanya ikut gambar itu.
              </p>
              <Button variant="muted" size="small" onClick={() => update({ kind: "layout" })}>
                Atur manual lagi
              </Button>
            </div>
          ) : null}

          {tab === "shape" && !isUpload ? (
            <div className="grid gap-4 md:gap-7">
              <div className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
                {(Object.keys(LAYOUTS) as Layout[]).map((layout) => (
                  <button
                    key={layout}
                    type="button"
                    aria-pressed={layout === frame.layout}
                    onClick={() => update({ layout })}
                    className="grid w-26 shrink-0 justify-items-center gap-1.5 rounded-md p-2 text-center text-[13px] leading-tight font-bold text-charcoal aria-pressed:bg-gray aria-pressed:text-ink"
                  >
                    <ShapeIcon id={layout} />
                    {LAYOUTS[layout].name}
                  </button>
                ))}
              </div>
              <SliderField
                label="Sudut foto"
                value={frame.radius}
                max={60}
                step={2}
                onChange={(radius) => update({ radius })}
                text={frame.radius ? `${frame.radius} poin` : "siku"}
              />
            </div>
          ) : null}

          {tab === "color" && !isUpload ? (
            <div className="grid gap-5 md:gap-7">
              <ColorField
                label="Background"
                value={frame.paper}
                onChange={(paper) =>
                  update({
                    paper,
                    text: textColorOn(paper),
                    patternColor: patternShade(paper),
                    background: undefined,
                  })
                }
              />
              <div className="-mx-4 [scrollbar-width:none] overflow-x-auto px-4 md:mx-0 md:px-0">
                <ChoiceGroup
                  label="Motif"
                  choices={PATTERNS}
                  value={frame.pattern}
                  onChange={(pattern) => update({ pattern, background: undefined })}
                  className="min-w-max md:grid md:min-w-0 md:grid-cols-3 md:rounded-lg"
                />
              </div>
              {frame.pattern === "plain" ? null : (
                <ColorField
                  label="Warna motif"
                  value={frame.patternColor}
                  onChange={(patternColor) => update({ patternColor })}
                />
              )}
              <ColorField label="Warna tulisan" value={frame.text} onChange={(text) => update({ text })} />
            </div>
          ) : null}

          {tab === "text" ? (
            <div className="grid gap-4">
              {isUpload ? null : (
                <>
                  <TextField
                    label="Judul"
                    value={frame.title}
                    maxLength={24}
                    autoComplete="off"
                    onChange={(e) => update({ title: e.target.value })}
                  />
                  <TextField
                    label="Tulisan bawah"
                    value={frame.footer}
                    maxLength={40}
                    autoComplete="off"
                    onChange={(e) => update({ footer: e.target.value })}
                  />
                </>
              )}
              <TextField
                label="Nama frame"
                hint="Cuma kelihatan di HP kamu"
                value={frame.name}
                maxLength={30}
                autoComplete="off"
                onChange={(e) => update({ name: e.target.value })}
              />
            </div>
          ) : null}

          {tab === "image" ? (
            <div className="grid gap-6">
              <div>
                <h2 className="text-lg tracking-normal">Upload desain dari Canva atau Figma</h2>
                <p className="mt-1.5 mb-3 text-[15px] leading-snug text-charcoal">
                  Export jadi PNG transparan. Bagian yang transparan otomatis jadi tempat foto, maksimal 6
                  foto.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <FilePicker accept="image/png,image/webp" onPick={(file) => void upload(file)}>
                    <ImageUp />
                    Upload PNG
                  </FilePicker>
                  {isUpload ? (
                    <>
                      <span className="text-sm font-bold">
                        {frame.overlay?.slots.length} tempat foto terdeteksi
                      </span>
                      <Button
                        variant="plain"
                        size="small"
                        onClick={() => update({ kind: "layout", overlay: undefined })}
                      >
                        <X />
                        Hapus
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>
              {isUpload ? null : (
                <div>
                  <h2 className="text-lg tracking-normal">Pakai foto buat background</h2>
                  <p className="mt-1.5 mb-3 text-[15px] leading-snug text-charcoal">
                    Warna dan motifnya diganti foto ini.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <FilePicker accept="image/*" onPick={(background) => update({ background })}>
                      <ImageUp />
                      Pilih foto
                    </FilePicker>
                    {frame.background ? (
                      <Button variant="plain" size="small" onClick={() => update({ background: undefined })}>
                        <X />
                        Hapus
                      </Button>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
        <TabBar label="Menu frame" tabs={TABS} value={tab} onChange={setTab} />
      </section>
    </main>
  );
}
