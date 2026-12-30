"use client";

import { Copy, Download, Eye, EyeOff, Trash2 } from "lucide-react";
import { useState } from "react";
import { Drawing } from "@/components/drawing";
import { ChoiceGroup } from "@/components/ui/fields";
import { notify } from "@/components/ui/toaster";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import type { EventInfo, EventStrip } from "@/lib/event";
import { fetchImage, deleteStrip, setStripHidden, downloadAll } from "@/lib/event-client";
import { errorMessage } from "@/lib/request";
import { personArt } from "@/lib/art/people";
import { downloadFiles } from "@/lib/download";
import { track } from "@/lib/track";
import { StripList } from "./strip-list";

const VIEWS = [
  { id: "strip", name: "Strip" },
  { id: "notes", name: "Ucapan" },
] as const;

export function AlbumTab({
  event,
  adminKey,
  strips,
  setStrips,
  openCard,
}: {
  event: EventInfo;
  adminKey: string;
  strips: EventStrip[];
  setStrips: (f: (x: EventStrip[] | undefined) => EventStrip[] | undefined) => void;
  openCard: () => void;
}) {
  const [view, setView] = useState<(typeof VIEWS)[number]["id"]>("strip");
  const [selected, setSelected] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const open = strips.find((s) => s.id === selected);
  const notes = strips.filter((s) => s.note);
  const close = () => {
    setSelected(undefined);
    setConfirming(false);
  };

  if (!strips.length)
    return (
      <div className="grid justify-items-start gap-6 bg-gray p-6 md:flex md:items-end md:p-10 md:pb-0">
        <div className="md:flex-1 md:pb-10">
          <h2 className="text-4xl md:text-6xl">Belum ada foto masuk</h2>
          <p className="mt-3 max-w-105 text-lg leading-snug text-charcoal">
            Taruh kartu QR di meja tamu atau share linknya ke grup. Foto dari tamu bakal muncul di sini.
          </p>
          <Button className="mt-6" onClick={openCard}>
            Buka kartu QR
          </Button>
        </div>
        <Drawing
          box="-60 -62 120 92"
          content={personArt({ style: "bun", shirt: "#7A2230", expression: "smile", hand: "raised" })}
          className="alive h-40 w-auto md:h-60"
        />
      </div>
    );

  const downloadZip = async () => {
    setProgress(0);
    try {
      const zip = await downloadAll(strips, setProgress);
      await downloadFiles([new File([zip], `album ${event.name}.zip`)], "album.zip");
      track("album_downloaded", { strips: strips.length });
    } catch {
      notify("Download terputus. Coba lagi.");
    } finally {
      setProgress(null);
    }
  };
  const setHidden = async (s: EventStrip) => {
    const hidden = !s.hidden;
    setStrips((x) => x?.map((y) => (y.id === s.id ? { ...y, hidden } : y)));
    try {
      await setStripHidden(event.id, s.id, adminKey, hidden);
      notify(hidden ? "Foto disembunyikan dari tamu dan layar besar." : "Foto ditampilkan lagi.");
    } catch (e) {
      setStrips((x) => x?.map((y) => (y.id === s.id ? { ...y, hidden: !hidden } : y)));
      notify(errorMessage(e));
    }
  };
  const discard = async (s: EventStrip) => {
    try {
      await deleteStrip(event.id, s.id, adminKey);
      setStrips((x) => x?.filter((y) => y.id !== s.id));
      close();
    } catch (e) {
      notify(errorMessage(e));
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <ChoiceGroup label="Yang ditampilkan" choices={VIEWS} value={view} onChange={setView} />
        {view === "notes" && notes.length ? (
          <Button
            variant="outline"
            size="small"
            className="ml-auto"
            onClick={() =>
              void navigator.clipboard
                .writeText(notes.map((s) => `${s.name || "Tanpa nama"}: ${s.note}`).join("\n"))
                .then(() => notify("Semua ucapan disalin."))
            }
          >
            <Copy />
            Salin semua
          </Button>
        ) : null}
        {view === "strip" ? (
          <Button
            variant="outline"
            size="small"
            className="ml-auto tabular-nums"
            busy={progress !== null}
            onClick={() => void downloadZip()}
          >
            <Download />
            {progress === null ? "Download semua" : `Download ${Math.round(progress * 100)}%`}
          </Button>
        ) : null}
      </div>
      {view === "strip" ? (
        <StripList
          strips={strips}
          onSelect={(s) => setSelected(s.id)}
          badge={(s) => (s.hidden ? "Disembunyikan" : null)}
          className="mt-6 lg:columns-4 xl:columns-5"
        />
      ) : notes.length ? (
        <ul className="mt-6 max-w-200 border-t-2 border-ink">
          {notes.map((s) => (
            <li key={s.id} className="flex gap-4 border-b-2 border-gray py-4">
              <button
                type="button"
                onClick={() => setSelected(s.id)}
                aria-label={`Buka strip ${s.name || "tanpa nama"}`}
                className="h-24 w-10 shrink-0 self-start rounded-sm"
              >
                <img src={s.thumb} alt="" loading="lazy" className="size-full object-cover object-top" />
              </button>
              <div className="min-w-0">
                <p className="text-xl leading-snug font-semibold break-words">{s.note}</p>
                <p className="mt-1.5 text-charcoal">
                  {s.name || "Tanpa nama"}
                  {s.hidden ? ", disembunyikan" : ""}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-lg text-charcoal">Belum ada ucapan</p>
      )}

      {open ? (
        <Sheet open onClose={close} title={open.name || "Tanpa nama"} description={open.note}>
          <div className="flex h-[50svh] items-center justify-center rounded-md bg-gray p-4">
            <img src={open.full} alt="" className="max-h-full max-w-full object-contain" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button
              className="col-span-2"
              onClick={() =>
                void fetchImage(open)
                  .then((f) => downloadFiles([f], "strip.zip"))
                  .catch(() => notify("Gambar gagal dimuat. Coba lagi."))
              }
            >
              <Download />
              Download
            </Button>
            <Button variant="muted" onClick={() => void setHidden(open)}>
              {open.hidden ? <Eye /> : <EyeOff />}
              {open.hidden ? "Tampilkan" : "Sembunyikan"}
            </Button>
            {confirming ? (
              <Button className="bg-red hover:bg-red-dark" onClick={() => void discard(open)}>
                Ya, hapus
              </Button>
            ) : (
              <Button variant="muted" onClick={() => setConfirming(true)}>
                <Trash2 />
                Hapus
              </Button>
            )}
          </div>
        </Sheet>
      ) : null}
    </>
  );
}
