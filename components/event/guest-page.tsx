"use client";

import { ChevronDown, Download, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { SceneSvg, Logo } from "@/components/drawing";
import { notify } from "@/components/ui/toaster";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { eventColor, type EventInfo, type EventStrip } from "@/lib/event";
import { FRAMES } from "@/lib/frames";
import { fetchImage, mySent, withdrawSent } from "@/lib/event-client";
import { errorMessage } from "@/lib/request";
import { THEME_LIST, THEMES, type ThemeId } from "@/lib/themes";
import { inAppBrowser } from "@/lib/browser";
import { useSession } from "@/lib/session";
import { downloadFiles } from "@/lib/download";
import { StripList } from "./strip-list";
import { SampleStrip } from "./sample-strip";
import { useAlbum } from "./use-album";

const subscribeNever = () => () => {};

function ThemeSheet({
  value,
  onChange,
  onClose,
}: {
  value: ThemeId | null;
  onChange: (themeId: ThemeId | null) => void;
  onClose: () => void;
}) {
  const pick = (themeId: ThemeId | null) => {
    onChange(themeId);
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title="Pilih tema" width="wide">
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4">
        {THEME_LIST.map((theme) => (
          <li key={theme.id}>
            <button
              type="button"
              aria-pressed={theme.id === value}
              onClick={() => pick(theme.id)}
              className="group block w-full rounded-sm text-left"
            >
              <span className="block outline-4 outline-transparent group-aria-pressed:outline-yellow">
                <SceneSvg
                  w={176}
                  h={124}
                  crew={theme.crew}
                  pose={theme.scenes[1].poses}
                  bg={theme.scenes[1].background}
                  prop={theme.scenes[1].prop}
                />
              </span>
              <span className="mt-2 block leading-tight font-bold group-hover:underline">{theme.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <Button variant="muted" size="large" className="mt-6 w-full" onClick={() => pick(null)}>
        Gaya bebas, tanpa arahan pose
      </Button>
    </Sheet>
  );
}

export function GuestPage({ event }: { event: EventInfo }) {
  const router = useRouter();
  const f = FRAMES[event.frame];
  const color = eventColor(event);
  const [theme, setTheme] = useState<ThemeId | null>(f.theme);
  const [pickingTheme, setPickingTheme] = useState(false);
  const [open, setOpen] = useState<EventStrip>();
  const [busy, setBusy] = useState(false);
  const { strips, error, setStrips } = useAlbum(
    event.id,
    undefined,
    30_000,
    event.guestAlbum || mySent(event.id).length > 0,
  );
  const inApp = useSyncExternalStore(
    subscribeNever,
    () => !!inAppBrowser(),
    () => false,
  );
  const hasAlbum = !!strips?.length;
  useEffect(() => {
    if (hasAlbum && location.hash === "#album") document.getElementById("album")?.scrollIntoView();
  }, [hasAlbum]);
  const mine = strips ? mySent(event.id) : [];
  const sentBy = (s: EventStrip) => mine.find((sent) => sent.strip === s.id);

  const start = () => {
    useSession.getState().startNew({
      frame: event.frame,
      custom: null,
      color: { [event.frame]: event.color },
      texts: { [event.frame]: event.texts },
      watermark: true,
      theme,
      event: { id: event.id, name: event.name },
    });
    router.push("/foto/kamera");
  };
  const download = async (s: EventStrip) => {
    setBusy(true);
    try {
      await downloadFiles([await fetchImage(s)], "ciiis.zip");
    } catch {
      notify("Gambar gagal dimuat. Coba lagi.");
    } finally {
      setBusy(false);
    }
  };
  const withdraw = async (s: EventStrip) => {
    const sent = sentBy(s);
    if (!sent) return;
    try {
      await withdrawSent(sent);
      setStrips((x) => x?.filter((y) => y.id !== s.id));
      setOpen(undefined);
      notify("Foto kamu udah dihapus dari album.");
    } catch (e) {
      notify(errorMessage(e));
    }
  };

  return (
    <main style={{ background: color.text, color: color.paper }} className="min-h-svh">
      <section className="mx-auto flex h-svh max-h-230 min-h-140 max-w-280 flex-col items-center overflow-hidden px-5 pt-[calc(18px+env(safe-area-inset-top))] pb-[max(20px,env(safe-area-inset-bottom))] text-center md:grid md:grid-cols-[1fr_auto] md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-[7vw] md:text-left">
        <Link
          href="/"
          aria-label="Ciiis, ke beranda"
          className="rounded-sm p-1 md:self-start md:justify-self-start"
        >
          <Logo expression={color.text} className="h-8 md:h-10" />
        </Link>
        <div className="mt-4 md:mt-0">
          <h1 className="text-[min(13vw,60px)] break-words md:text-[min(7vw,104px)]">{event.name}</h1>
          {event.details ? (
            <p className="mt-2 text-[17px] leading-snug font-semibold md:mt-4 md:text-2xl">{event.details}</p>
          ) : null}
        </div>
        <div className="my-4 grid min-h-0 flex-1 grid-rows-1 place-items-center self-stretch md:col-start-2 md:row-span-4 md:row-start-1 md:my-0 md:justify-self-end">
          <SampleStrip
            event={event}
            className="h-[96%] max-w-full rotate-2 drop-shadow-[0_14px_24px_rgb(0_0_0/.28)] md:h-[84svh]"
          />
        </div>
        <div className="grid w-full max-w-90 gap-2 md:mt-8 md:max-w-100">
          <button
            type="button"
            onClick={start}
            style={{ background: color.paper, color: color.text }}
            className="relative h-15 rounded-full text-xl font-bold transition-[scale] duration-150 ease-exit active:scale-97"
          >
            Mulai foto
          </button>
          <button
            type="button"
            onClick={() => setPickingTheme(true)}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full font-bold hover:bg-current/10"
          >
            Tema: {theme ? THEMES[theme].name : "gaya bebas"}
            <ChevronDown className="size-5" strokeWidth={2.6} />
          </button>
          {inApp ? (
            <p className="text-sm font-semibold">
              Kamera sering nggak bisa dibuka dari sini. Buka pakai Chrome atau Safari ya.
            </p>
          ) : null}
          {event.isOpen ? null : (
            <p className="text-sm font-semibold">
              Albumnya udah ditutup. Kamu masih bisa foto dan simpan di HP sendiri.
            </p>
          )}
        </div>
      </section>

      {strips?.length || error ? (
        <section id="album" className="mx-auto max-w-360 px-5 pt-8 pb-16 md:px-10 md:pt-16">
          <h2 className="text-[11vw] md:text-6xl">
            {event.guestAlbum ? `${strips?.length ?? 0} foto udah masuk` : "Foto kamu"}
          </h2>
          {error ? <p className="mt-3 font-semibold">{error}</p> : null}
          {strips ? (
            <StripList
              strips={strips}
              onSelect={setOpen}
              badge={(s) => (sentBy(s) ? "Punya kamu" : null)}
              className="mt-6 md:mt-10"
            />
          ) : null}
        </section>
      ) : null}

      <footer className="px-5 pb-[calc(28px+env(safe-area-inset-bottom))] text-center text-[15px] font-semibold">
        <Link href="/hajatan" className="underline underline-offset-4">
          Bikin buat acara kamu juga
        </Link>
        <span className="mx-3" />
        <Link href="/privasi" className="underline underline-offset-4">
          Privasi
        </Link>
      </footer>

      {pickingTheme ? (
        <ThemeSheet value={theme} onChange={setTheme} onClose={() => setPickingTheme(false)} />
      ) : null}
      {open ? (
        <Sheet
          open
          onClose={() => setOpen(undefined)}
          title={open.name || "Tanpa nama"}
          description={open.note}
        >
          <div className="flex h-[54svh] items-center justify-center rounded-md bg-gray p-4">
            <img
              src={open.full}
              alt={`Foto dari ${open.name || "tamu"}`}
              className="max-h-full max-w-full object-contain"
            />
          </div>
          <div className="mt-4 flex gap-2">
            <Button className="flex-1" busy={busy} onClick={() => void download(open)}>
              <Download />
              Simpan
            </Button>
            {sentBy(open) ? (
              <Button variant="muted" className="flex-1" onClick={() => void withdraw(open)}>
                <Trash2 />
                Hapus dari album
              </Button>
            ) : null}
          </div>
        </Sheet>
      ) : null}
    </main>
  );
}
