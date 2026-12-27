"use client";

import { Download, Pencil, Share, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Drawing } from "@/components/drawing";
import { useBlobUrl } from "@/components/use-blob-url";
import { notify } from "@/components/ui/toaster";
import { Sheet } from "@/components/ui/sheet";
import { LinkButton, Button } from "@/components/ui/button";
import { longDate } from "@/lib/frames";
import { personArt } from "@/lib/art/people";
import { forgetSession, useSession } from "@/lib/session";
import {
  listHistory,
  listLinks,
  deleteHistory,
  deleteLink,
  loadHistory,
  clearHistory,
  type HistoryItem,
  type SavedLink,
} from "@/lib/storage";
import { downloadFiles } from "@/lib/download";

function HistoryImage({ item, className }: { item: HistoryItem; className?: string }) {
  const url = useBlobUrl(item.image);
  return url ? (
    <img src={url} alt={`${item.title}, ${longDate(new Date(item.createdAt))}`} className={className} />
  ) : null;
}

const timeLeft = (expiresAt: number) => {
  const hours = Math.ceil((expiresAt - Date.now()) / 3_600_000);
  return hours > 48 ? `${Math.floor(hours / 24)} hari lagi` : `${hours} jam lagi`;
};

export function PhotoHistory() {
  const router = useRouter();
  const [items, setItems] = useState<HistoryItem[]>();
  const [links, setLinks] = useState<SavedLink[]>([]);
  const [selected, setSelected] = useState<HistoryItem>();
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    void listHistory().then(setItems);
    void listLinks().then(setLinks);
  }, []);

  const files = selected
    ? [
        new File([selected.image], `ciiis-${new Date(selected.createdAt).toLocaleDateString("sv-SE")}.jpg`, {
          type: "image/jpeg",
        }),
      ]
    : [];
  const open = async (item: HistoryItem) => {
    const design = await loadHistory(item.id);
    if (!design) return notify("Fotonya udah nggak ada di browser ini.");
    useSession.getState().open(item.id, item.createdAt, design);
    router.push("/foto/hasil");
  };
  const discard = async (item: HistoryItem) => {
    await Promise.all([deleteHistory(item.id), forgetSession(item.id)]);
    setItems((x) => x?.filter((y) => y.id !== item.id));
    setSelected(undefined);
  };

  if (!items) return <div className="min-h-[60svh]" />;
  return (
    <>
      {links.length ? (
        <section className="mt-10 max-w-200">
          <h2 className="text-2xl md:text-3xl">Link yang masih aktif</h2>
          <ul className="mt-3 border-t-2 border-ink">
            {links.map((link) => (
              <li key={link.key} className="flex items-center gap-4 border-b-2 border-gray py-3">
                <a href={link.url} className="min-w-0 flex-1 hover:underline">
                  <span className="block truncate text-lg font-bold">{link.name}</span>
                  <span className="text-sm text-charcoal">
                    {link.kind === "duo" ? "Sebelahan" : "Hajatan"}, berakhir {timeLeft(link.expiresAt)}
                  </span>
                </a>
                <Button
                  variant="plain"
                  size="icon"
                  aria-label={`Hapus link ${link.name}`}
                  onClick={() => {
                    void deleteLink(link.key);
                    setLinks((x) => x.filter((y) => y.key !== link.key));
                  }}
                >
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {items.length ? (
        <>
          <ul className="mt-10 columns-2 gap-4 sm:columns-3 md:columns-5 md:gap-6 lg:columns-6">
            {items.map((item) => (
              <li key={item.id} className="mb-5 break-inside-avoid md:mb-7">
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  className="group block w-full rounded-sm text-left"
                >
                  <span
                    className="block overflow-hidden bg-gray shadow-[0_4px_12px_rgb(20_20_20/.15)] transition-[rotate] duration-300 ease-bounce group-hover:-rotate-2"
                    style={{ aspectRatio: `${item.w}/${item.h}` }}
                  >
                    <HistoryImage item={item} className="block size-full" />
                  </span>
                  <span className="mt-2 block leading-tight font-bold">{item.title}</span>
                  <span className="text-sm text-charcoal">{longDate(new Date(item.createdAt))}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap items-center gap-4 border-t-2 border-ink pt-6">
            <p className="min-w-60 flex-1 text-charcoal">
              Foto di sini cuma tersimpan di browser HP ini. Kalau data browsernya dihapus, fotonya ikut
              hilang.
            </p>
            {confirming ? (
              <div className="flex gap-2">
                <Button
                  size="small"
                  className="bg-red hover:bg-red-dark"
                  onClick={() => {
                    void clearHistory();
                    void forgetSession();
                    setItems([]);
                  }}
                >
                  Ya, hapus semua
                </Button>
                <Button variant="muted" size="small" onClick={() => setConfirming(false)}>
                  Batal
                </Button>
              </div>
            ) : (
              <Button variant="outline" size="small" onClick={() => setConfirming(true)}>
                Hapus semua
              </Button>
            )}
          </div>
        </>
      ) : (
        <div className="mt-10 grid justify-items-start gap-5 bg-gray p-6 md:flex md:items-end md:gap-10 md:p-10 md:pb-0">
          <Drawing
            box="-60 -62 120 92"
            content={personArt({ style: "bangs", shirt: "#DB1514", expression: "smile", hand: "peace" })}
            className="alive h-32 w-auto md:order-2 md:ml-auto md:h-50"
          />
          <div className="md:pb-10">
            <p className="font-heading text-3xl leading-none font-extrabold tracking-tight md:text-4xl">
              Belum ada foto
            </p>
            <p className="mt-3 max-w-90 text-charcoal">
              Foto yang kamu simpan otomatis muncul di sini dan masih bisa diedit lagi.
            </p>
            <LinkButton href="/foto" className="mt-5">
              Mulai foto
            </LinkButton>
          </div>
        </div>
      )}

      {selected ? (
        <Sheet
          open
          onClose={() => setSelected(undefined)}
          title={selected.title}
          description={longDate(new Date(selected.createdAt))}
        >
          <div className="flex h-[46svh] items-center justify-center rounded-md bg-gray p-4">
            <HistoryImage item={selected} className="max-h-full max-w-full object-contain" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button onClick={() => void open(selected)} className="col-span-2">
              <Pencil />
              Edit lagi
            </Button>
            {navigator.canShare?.({ files }) ? (
              <Button variant="muted" onClick={() => void navigator.share({ files }).catch(() => {})}>
                <Share />
                Bagikan
              </Button>
            ) : null}
            <Button variant="muted" onClick={() => void downloadFiles(files, "ciiis.zip")}>
              <Download />
              Download
            </Button>
            <Button variant="muted" onClick={() => void discard(selected)}>
              <Trash2 />
              Hapus
            </Button>
          </div>
        </Sheet>
      ) : null}
    </>
  );
}
