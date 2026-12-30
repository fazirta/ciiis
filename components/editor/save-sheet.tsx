"use client";

import { Copy, Download, Share, UserPlus } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useBlobUrl } from "@/components/use-blob-url";
import { ChoiceGroup } from "@/components/ui/fields";
import { notify } from "@/components/ui/toaster";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { FRAMES } from "@/lib/frames";
import {
  printJpeg,
  singleJpegs,
  storyJpeg,
  stripJpeg,
  STORY_BACKGROUNDS,
  type BackgroundId,
} from "@/lib/render/export";
import { THEMES } from "@/lib/themes";
import { inAppBrowser, currentOs } from "@/lib/browser";
import { describeStrip, drawFrame, type Design } from "@/lib/design";
import { errorCode } from "@/lib/request";
import { useSession } from "@/lib/session";
import { saveHistory } from "@/lib/storage";
import { copyImage, downloadFiles } from "@/lib/download";
import { shareLink } from "@/lib/share";
import { SITE_URL } from "@/lib/site";
import { track } from "@/lib/track";

const FORMATS = [
  { id: "strip", name: "Strip", details: "Strip utuh, cocok buat dikirim di chat." },
  { id: "story", name: "Story", details: "Ukuran layar penuh buat story IG, status WA, atau TikTok." },
  { id: "video", name: "Video", details: "Strip foto yang bisa gerak, kayak Live Photo." },
  { id: "print", name: "Cetak", details: "Ukuran 4R, siap dibawa ke tempat cetak foto." },
  { id: "singles", name: "Satuan", details: "Foto aslinya satu per satu, tanpa frame." },
] as const;
type FormatId = (typeof FORMATS)[number]["id"];

const hasBackground = (format: FormatId) => format === "story" || format === "video";
const baseName = (design: Design) => {
  const name = design.theme ?? (design.frame === "custom" ? "frame" : design.frame);
  return `ciiis-${name}-${new Date().toLocaleDateString("sv-SE")}`;
};

function OutputPreview({ file, format, className }: { file: File; format: FormatId; className?: string }) {
  const url = useBlobUrl(file);
  if (!url) return null;
  if (format === "video")
    return <video src={url} autoPlay loop muted playsInline controls className={cn("bg-gray", className)} />;
  return <img src={url} alt={`Hasil ${format}`} className={className} />;
}

export function SaveSheet({ design, onClose }: { design: Design; onClose: () => void }) {
  const [format, setFormat] = useState<FormatId>("strip");
  const [background, setBackground] = useState<BackgroundId>("split");
  const [output, setOutput] = useState<Record<string, File[]>>({});
  const [failed, setFailed] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const recorded = useRef(false);
  const stickersReported = useRef(false);
  const os = useMemo(() => currentOs(), []);
  const key = hasBackground(format) ? `${format}-${background}` : format;
  const files = output[key];
  const canShare = !!files && !!navigator.canShare?.({ files });
  const choice = FORMATS.find((option) => option.id === format)!;

  useEffect(() => {
    if (files) return;
    const controller = new AbortController();
    const base = baseName(design);
    const jpg = (blob: Blob, suffix = "") => new File([blob], `${base}${suffix}.jpg`, { type: "image/jpeg" });
    const create = async (): Promise<File[]> => {
      if (format === "strip") return [jpg(await stripJpeg(design))];
      if (format === "story") return [jpg(await storyJpeg(design, background), "-story")];
      if (format === "print") return [jpg(await printJpeg(design), "-4r")];
      if (format === "singles") return (await singleJpegs(design)).map((blob, i) => jpg(blob, `-${i + 1}`));
      const { renderVideo } = await import("@/lib/render/video");
      const b = await renderVideo(design, { background, signal: controller.signal, progress: setProgress });
      return [new File([b], `${base}.${b.type.includes("webm") ? "webm" : "mp4"}`, { type: b.type })];
    };
    void Promise.resolve()
      .then(() => {
        setFailed(null);
        setProgress(0);
        return create();
      })
      .then((f) => {
        if (!controller.signal.aborted) setOutput((x) => ({ ...x, [key]: f }));
      })
      .catch((e) => {
        if (controller.signal.aborted) return;
        track("save_failed", { ...describeStrip(design), format, error: errorCode(e) });
        setFailed(key);
      });
    return () => controller.abort();
  }, [files, format, key, background, design]);

  useEffect(() => {
    const strip = output.strip?.[0];
    if (!strip || recorded.current) return;
    recorded.current = true;
    const { id, createdAt } = useSession.getState();
    const art = drawFrame(design);
    const title = design.theme
      ? THEMES[design.theme].name
      : design.frame === "custom"
        ? (design.custom?.name ?? "Frame sendiri")
        : FRAMES[design.frame].name;
    void saveHistory({ id, createdAt, title, image: strip, w: art.w, h: art.h }, design);
  }, [output, design]);

  const reportSaved = (method: "share" | "download" | "copy") => {
    const strip = describeStrip(design);
    track("strip_saved", { ...strip, format, method });
    if (stickersReported.current) return;
    stickersReported.current = true;
    for (const sticker of new Set(design.stickers.map((s) => s.kind)))
      track("sticker_used", { mode: strip.mode, sticker });
  };
  const send = async () => {
    const withLink = { files, text: `Foto di ${SITE_URL}` };
    try {
      await navigator.share(os !== "ios" && navigator.canShare(withLink) ? withLink : { files });
      reportSaved("share");
      setDone(true);
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      track("save_failed", { ...describeStrip(design), format, error: errorCode(e) });
      notify("Menu share nggak bisa dibuka. Download aja dulu.");
    }
  };
  const download = async () => {
    await downloadFiles(files, `${baseName(design)}.zip`);
    reportSaved("download");
    setDone(true);
    notify(os === "other" ? "Tersimpan di folder Download." : "Tersimpan! Cek galeri atau folder Download.");
  };
  const copy = () =>
    copyImage(files[0])
      .then(() => {
        reportSaved("copy");
        notify("Gambar disalin, tinggal paste di chat.");
      })
      .catch(() => notify("Browser ini nggak bisa salin gambar."));

  const shareFirst = os === "ios" && canShare;
  return (
    <Sheet
      open
      onClose={onClose}
      title={done ? "Tersimpan! Mau foto lagi?" : "Simpan foto"}
      width="wide"
      className="grid gap-4 md:grid-cols-[minmax(0,1fr)_320px] md:gap-8"
    >
      <div className="flex h-[40svh] min-h-60 items-center justify-center overflow-hidden rounded-md bg-gray p-3 md:h-[62svh] md:p-5">
        {failed === key ? (
          <div className="max-w-72 text-center">
            <p className="font-bold">Gagal dibuat</p>
            <p className="mt-1 text-[15px] text-charcoal">
              {format === "video"
                ? "Browser ini belum bisa bikin video. Coba pakai Chrome atau Safari versi terbaru."
                : "Coba tutup aplikasi lain dulu, lalu ulangi."}
            </p>
            <Button variant="outline" size="small" className="mt-3" onClick={() => setFailed(null)}>
              Oke
            </Button>
          </div>
        ) : !files ? (
          <div className="grid w-52 justify-items-center gap-3 text-center text-[15px] font-semibold">
            <span className="h-2 w-full overflow-hidden rounded-full bg-silver">
              <span
                className={cn(
                  "block h-full rounded-full bg-ink",
                  format === "video"
                    ? "transition-[width] duration-200"
                    : "w-1/3 animate-[slide_1s_infinite]",
                )}
                style={format === "video" ? { width: `${Math.max(6, progress * 100)}%` } : undefined}
              />
            </span>
            {format === "video" ? "Lagi bikin video, tunggu sebentar" : "Sebentar, lagi diproses"}
          </div>
        ) : files.length > 1 ? (
          <div className="grid size-full grid-cols-2 place-content-center gap-2">
            {files.map((f) => (
              <OutputPreview
                key={f.name}
                file={f}
                format={format}
                className="max-h-[26svh] w-full object-contain"
              />
            ))}
          </div>
        ) : (
          <OutputPreview
            key={key}
            file={files[0]}
            format={format}
            className="max-h-full max-w-full animate-[enter_.3s_var(--ease-exit)] object-contain"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <div className="-mx-5 [scrollbar-width:none] overflow-x-auto px-5 md:mx-0 md:px-0">
          <ChoiceGroup
            label="Format file"
            choices={FORMATS}
            value={format}
            onChange={setFormat}
            className="min-w-max md:grid md:w-full md:min-w-0 md:grid-cols-3 md:rounded-lg"
          />
        </div>
        <p className="text-[15px] leading-snug text-charcoal">{choice.details}</p>
        {hasBackground(format) ? (
          <div className="flex gap-2.5">
            {STORY_BACKGROUNDS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-label={`Latar ${option.name}`}
                aria-pressed={option.id === background}
                onClick={() => setBackground(option.id)}
                className="flex size-9 overflow-hidden rounded-full border-2 border-white outline-2 outline-silver aria-pressed:outline-[3px] aria-pressed:outline-ink"
              >
                {option.colors.map((color) => (
                  <span key={color} className="h-full flex-1" style={{ background: color }} />
                ))}
              </button>
            ))}
          </div>
        ) : null}
        <div className="mt-auto grid gap-2.5">
          {shareFirst ? (
            <>
              <Button variant="yellow" size="large" onClick={() => void send()}>
                <Share />
                Simpan atau bagikan
              </Button>
              <p className="text-center text-sm text-charcoal">
                Pilih {format === "video" ? "Simpan Video" : "Simpan Gambar"} biar masuk ke galeri.
              </p>
            </>
          ) : (
            <Button variant="yellow" size="large" disabled={!files} onClick={() => void download()}>
              <Download />
              {os === "other" ? "Download" : "Simpan ke HP"}
            </Button>
          )}
          {shareFirst ? (
            <Button variant="plain" size="small" onClick={() => void download()}>
              Simpan sebagai file
            </Button>
          ) : canShare ? (
            <Button variant="outline" size="large" onClick={() => void send()}>
              <Share />
              Bagikan
            </Button>
          ) : files?.length === 1 && format !== "video" && os === "other" ? (
            <Button variant="outline" size="large" onClick={() => void copy()}>
              <Copy />
              Salin gambar
            </Button>
          ) : null}
          {inAppBrowser() && files ? (
            <p className="text-center text-sm text-charcoal">
              Tombolnya nggak jalan? Tekan lama gambarnya, lalu pilih simpan.
            </p>
          ) : null}
          {done ? (
            <div className="grid justify-items-center gap-1 border-t-2 border-gray pt-3">
              <Button
                variant="plain"
                onClick={() =>
                  void shareLink("Foto di sini yuk, gratis dan langsung dari browser:", SITE_URL)
                }
              >
                <UserPlus />
                Ajak temen foto
              </Button>
              <Link href="/foto" className="py-2 font-bold underline underline-offset-4">
                Foto lagi
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </Sheet>
  );
}
