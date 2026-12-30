"use client";

import { Copy, FileDown, ImageDown, Send } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { Drawing } from "@/components/drawing";
import { TextField, ColorPicker } from "@/components/ui/fields";
import { notify } from "@/components/ui/toaster";
import { Button } from "@/components/ui/button";
import { eventColor, type EventInfo } from "@/lib/event";
import { shareLink, copyLink } from "@/lib/share";
import { FRAMES } from "@/lib/frames";
import { HEADLINES, tableCard, CARD_SIZE } from "@/lib/art/cards";
import { downloadFiles } from "@/lib/download";
import { track } from "@/lib/track";

export function CardTab({ event, link }: { event: EventInfo; link: string }) {
  const color = eventColor(event);
  const papers = [
    { id: "yellow", name: "Kuning", paper: "#FFC414", text: "#141414" },
    { id: "frame", name: "Ikut warna frame", paper: color.paper, text: color.text },
    { id: "white", name: "Putih", paper: "#FFFFFF", text: "#141414" },
    { id: "maroon", name: "Marun", paper: "#7A2230", text: "#FFF7DF" },
    { id: "black", name: "Hitam", paper: "#141414", text: "#FFFFFF" },
  ].filter((p, i, all) => all.findIndex((x) => x.paper === p.paper) === i);
  const [headline, setHeadline] = useState<string>(HEADLINES[0]);
  const [paperId, setPaperId] = useState("yellow");
  const [busy, setBusy] = useState("");
  const paper = papers.find((p) => p.id === paperId) ?? papers[0];
  const content = {
    link,
    headline: headline.trim() || HEADLINES[0],
    name: event.name,
    details: event.details,
    paper: paper.paper,
    text: paper.text,
    count: FRAMES[event.frame].count,
  };
  const shown = useDeferredValue(content);
  const name = `kartu QR ${event.name}`;

  const download = async (kind: "4" | "1" | "image") => {
    setBusy(kind);
    try {
      const { cardJpeg, cardPdf } = await import("@/lib/render/card");
      const file =
        kind === "image"
          ? new File([await cardJpeg(content)], `${name}.jpg`, { type: "image/jpeg" })
          : new File(
              [await cardPdf(content, kind === "4" ? 4 : 1, name)],
              `${name}${kind === "4" ? " isi 4" : " besar"}.pdf`,
              { type: "application/pdf" },
            );
      await downloadFiles([file], "kartu.zip");
      track("card_downloaded", { kind: kind === "image" ? "image" : `${kind} per page` });
    } catch {
      notify("File gagal dibuat. Coba lagi.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)] lg:gap-14">
      <div className="grid place-items-center bg-gray p-7 md:p-12 lg:order-2 lg:self-start lg:bg-transparent lg:p-0">
        <Drawing
          box={`0 0 ${CARD_SIZE.w} ${CARD_SIZE.h}`}
          content={tableCard(shown)}
          title={`Kartu QR buat halaman foto ${event.name}`}
          className="h-auto w-full max-w-100 shadow-[0_10px_26px_rgb(20_20_20/.18)]"
        />
      </div>
      <div className="grid content-start gap-7">
        <div>
          <h2 className="text-3xl md:text-4xl">Kartu QR buat di meja</h2>
          <p className="mt-2 max-w-120 text-charcoal">
            Cetak di kertas A4 dengan skala 100%. Yang isi 4 kartu tinggal digunting di garisnya.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Button variant="yellow" busy={!!busy} onClick={() => void download("4")}>
              <FileDown />
              PDF isi 4 kartu
            </Button>
            <Button variant="outline" busy={!!busy} onClick={() => void download("1")}>
              <FileDown />
              PDF 1 kartu besar
            </Button>
            <Button variant="outline" busy={!!busy} onClick={() => void download("image")}>
              <ImageDown />
              Gambar
            </Button>
          </div>
        </div>
        <div>
          <p className="text-[15px] font-bold">Warna kertas</p>
          <ColorPicker
            label="Warna kertas"
            colors={papers}
            value={paper.id}
            onChange={setPaperId}
            className="mt-2"
          />
        </div>
        <div>
          <TextField
            label="Tulisan di kartu"
            value={headline}
            maxLength={42}
            autoComplete="off"
            onChange={(e) => setHeadline(e.target.value)}
          />
          <div className="mt-2.5 flex flex-wrap gap-2">
            {HEADLINES.map((line) => (
              <button
                key={line}
                type="button"
                aria-pressed={line === headline}
                onClick={() => setHeadline(line)}
                className="rounded-full bg-gray px-3.5 py-1.5 text-left text-[15px] font-semibold aria-pressed:bg-ink aria-pressed:text-white"
              >
                {line}
              </button>
            ))}
          </div>
        </div>
        <div className="border-t-2 border-ink pt-6">
          <h2 className="text-2xl">Atau share linknya</h2>
          <p className="mt-2 text-lg font-semibold break-all">{link}</p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <Button
              size="small"
              onClick={() => void shareLink(`Yuk foto di ${event.name}! Langsung dari HP kamu:`, link)}
            >
              <Send />
              Kirim ke tamu
            </Button>
            <Button variant="outline" size="small" onClick={() => void copyLink(link)}>
              <Copy />
              Salin link
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
