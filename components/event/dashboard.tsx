"use client";

import { Copy, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/drawing";
import { Toggle } from "@/components/ui/fields";
import { notify } from "@/components/ui/toaster";
import { buttonClass, LinkButton, Button } from "@/components/ui/button";
import { eventColor, type EventInfo } from "@/lib/event";
import { copyLink } from "@/lib/share";
import { longDate } from "@/lib/frames";
import { fetchEvent, deleteEvent, updateEvent } from "@/lib/event-client";
import { RequestError, errorMessage, isTemporary } from "@/lib/request";
import { listLinks, deleteLink, saveLink } from "@/lib/storage";
import { EventForm } from "./event-form";
import { BigScreen } from "./big-screen";
import { AlbumTab } from "./album-tab";
import { CardTab } from "./card-tab";
import { useAlbum } from "./use-album";

const TABS = [
  { id: "album", name: "Album" },
  { id: "card", name: "Kartu QR" },
  { id: "screen", name: "Layar besar" },
  { id: "frame", name: "Frame" },
  { id: "settings", name: "Pengaturan" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function Dashboard({ id }: { id: string }) {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [event, setEvent] = useState<EventInfo>();
  const [screen, setScreen] = useState("");
  const [error, setError] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [pickedTab, setPickedTab] = useState<TabId>();
  const [confirming, setConfirming] = useState(false);
  const { strips, setStrips } = useAlbum(id, key, 12_000, !!event);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const cached = (await listLinks()).find((link) => link.key === id);
      const k = location.hash.slice(1) || cached?.url.split("#")[1] || "";
      if (!k) throw new RequestError(403, "Link adminnya nggak lengkap. Coba salin ulang linknya.");
      const r = await fetchEvent(id, k);
      if (cancelled) return;
      if (!location.hash) history.replaceState(null, "", `#${k}`);
      setKey(k);
      setEvent(r.event);
      setScreen(r.screen);
      void saveLink({
        key: id,
        kind: "event",
        name: r.event.name,
        url: `/h/${id}/kelola#${k}`,
        createdAt: r.event.createdAt,
        expiresAt: r.event.expiresAt,
      });
    };
    load().catch((e) => {
      if (cancelled) return;
      setCanRetry(isTemporary(e));
      setError(errorMessage(e));
    });
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  if (error)
    return (
      <main className="fixed inset-0 grid place-content-center justify-items-center bg-gray px-6 text-center">
        <h1 className="text-4xl md:text-5xl">Halaman nggak bisa dibuka</h1>
        <p className="mt-3 max-w-96 text-charcoal">{error}</p>
        {canRetry ? (
          <Button
            size="large"
            className="mt-6"
            onClick={() => {
              setError("");
              setAttempt((n) => n + 1);
            }}
          >
            Coba lagi
          </Button>
        ) : (
          <LinkButton href="/hajatan" size="large" className="mt-6">
            Ke halaman Hajatan
          </LinkButton>
        )}
      </main>
    );
  if (!event || !strips)
    return (
      <main className="fixed inset-0 grid place-content-center bg-gray">
        <p className="animate-pulse font-bold">Membuka album</p>
      </main>
    );

  const color = eventColor(event);
  const tab = pickedTab ?? (strips.length ? "album" : "card");
  const guestUrl = `${location.origin}/h/${id}`;
  const screenUrl = `/h/${id}/layar#${screen}`;
  const summary = `${strips.length} strip, ${strips.filter((s) => s.note).length} ucapan`;
  const update = async (patch: Partial<Pick<EventInfo, "isOpen" | "guestAlbum">>) => {
    const previous = event;
    setEvent({ ...event, ...patch });
    try {
      setEvent(await updateEvent(id, key, patch));
    } catch (e) {
      setEvent(previous);
      notify(errorMessage(e));
    }
  };
  const remove = async () => {
    try {
      await deleteEvent(id, key);
      await deleteLink(id);
      notify("Acara dan semua fotonya udah dihapus.");
      router.push("/hajatan");
    } catch (e) {
      notify(errorMessage(e));
    }
  };

  return (
    <div className="min-h-svh md:grid md:grid-cols-[300px_minmax(0,1fr)]">
      <header
        style={{ background: color.paper, color: color.text }}
        className="pt-[env(safe-area-inset-top)] md:sticky md:top-0 md:flex md:h-svh md:flex-col md:pb-8"
      >
        <div className="px-5 pt-4 md:px-7 md:pt-7">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" aria-label="Ciiis, ke beranda" className="inline-block rounded-sm">
              <Logo expression={color.paper} className="h-7 md:h-9" />
            </Link>
            <p className="text-[15px] font-bold md:hidden">{summary}</p>
          </div>
          <h1 className="mt-4 text-[10vw] break-words md:mt-10 md:text-[40px]">{event.name}</h1>
          {event.details ? <p className="mt-1.5 font-semibold">{event.details}</p> : null}
          <p className="mt-4 hidden text-lg font-bold md:block">{summary}</p>
        </div>
        <nav
          aria-label="Menu admin"
          className="mt-4 flex [scrollbar-width:none] gap-1 overflow-x-auto px-3 pb-3 md:mt-8 md:grid md:overflow-visible md:px-3 md:pb-0"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={t.id === tab ? "page" : undefined}
              onClick={() => {
                setPickedTab(t.id);
                scrollTo({ top: 0 });
              }}
              className="shrink-0 rounded-full px-4 py-2 text-left font-bold whitespace-nowrap transition-colors hover:bg-current/10 md:py-2.5 md:text-lg"
              style={t.id === tab ? { background: color.text, color: color.paper } : undefined}
            >
              {t.name}
            </button>
          ))}
        </nav>
        <p className="mt-auto hidden px-7 text-[15px] leading-snug font-semibold md:block">
          Album ini cuma bisa dibuka sampai {longDate(new Date(event.expiresAt))}. Jangan lupa download dulu.
        </p>
      </header>

      <main className="min-w-0 pb-20">
        {tab === "frame" ? (
          <div className="md:pl-10">
            <EventForm
              initial={event}
              submitLabel="Simpan perubahan"
              onSend={async (draft) => {
                setEvent(await updateEvent(id, key, draft));
                notify("Tersimpan. Berlaku mulai foto berikutnya.");
              }}
            />
          </div>
        ) : (
          <div className="px-5 pt-7 md:px-10 md:pt-10">
            {tab === "album" ? (
              <AlbumTab
                event={event}
                adminKey={key}
                strips={strips}
                setStrips={setStrips}
                openCard={() => setPickedTab("card")}
              />
            ) : null}
            {tab === "card" ? <CardTab event={event} link={guestUrl} /> : null}
            {tab === "screen" ? (
              <div className="grid max-w-260 gap-7">
                <div className="aspect-video w-full overflow-hidden shadow-[0_10px_26px_rgb(20_20_20/.18)]">
                  <BigScreen event={event} strips={strips.filter((s) => !s.hidden)} link={guestUrl} />
                </div>
                <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-start">
                  <div>
                    <h2 className="text-3xl md:text-4xl">Tampilkan di TV atau proyektor</h2>
                    <p className="mt-2 max-w-130 text-charcoal">
                      Buka di laptop yang tersambung ke TV dan klik Layar penuh. Foto baru dari tamu otomatis
                      muncul dalam 10 detik.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={screenUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonClass({ variant: "yellow" })}
                    >
                      <ExternalLink />
                      Buka layar besar
                    </a>
                    <Button variant="outline" onClick={() => void copyLink(`${location.origin}${screenUrl}`)}>
                      <Copy />
                      Salin link
                    </Button>
                  </div>
                </div>
              </div>
            ) : null}
            {tab === "settings" ? (
              <div className="max-w-150">
                <h2 className="text-3xl md:text-4xl">Pengaturan</h2>
                <div className="mt-4 divide-y-2 divide-gray border-y-2 border-ink">
                  <Toggle
                    label="Terima foto baru"
                    description="Matikan kalau acaranya udah selesai. Foto yang udah masuk nggak hilang."
                    checked={event.isOpen}
                    onChange={(isOpen) => void update({ isOpen })}
                  />
                  <Toggle
                    label="Tamu bisa lihat album"
                    description="Kalau dimatikan, tamu cuma bisa lihat foto yang dia kirim sendiri."
                    checked={event.guestAlbum}
                    onChange={(guestAlbum) => void update({ guestAlbum })}
                  />
                </div>
                <h3 className="mt-10 text-2xl">Link admin</h3>
                <p className="mt-2 text-charcoal">
                  Halaman ini cuma bisa dibuka lewat link ini, jadi simpan baik-baik. Jangan dikirim ke tamu,
                  soalnya siapa pun yang punya link ini bisa hapus foto.
                </p>
                <Button variant="outline" className="mt-4" onClick={() => void copyLink(location.href)}>
                  <Copy />
                  Salin link admin
                </Button>
                <h3 className="mt-10 text-2xl">Hapus acara</h3>
                <p className="mt-2 text-charcoal">
                  Semua foto dan ucapan ikut terhapus dan nggak bisa dikembalikan. Kalau nggak dihapus,
                  albumnya masih bisa dibuka sampai {longDate(new Date(event.expiresAt))}.
                </p>
                <div className="mt-4 flex gap-2">
                  {confirming ? (
                    <>
                      <Button className="bg-red hover:bg-red-dark" onClick={() => void remove()}>
                        Ya, hapus acara
                      </Button>
                      <Button variant="muted" onClick={() => setConfirming(false)}>
                        Batal
                      </Button>
                    </>
                  ) : (
                    <Button variant="outline" onClick={() => setConfirming(true)}>
                      Hapus acara ini
                    </Button>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
}
