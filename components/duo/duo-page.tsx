"use client";

import { Copy, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Drawing, Logo } from "@/components/drawing";
import { notify } from "@/components/ui/toaster";
import { buttonClass, LinkButton, Button } from "@/components/ui/button";
import { shareLink, copyLink, whatsAppLink } from "@/lib/share";
import { longDate } from "@/lib/frames";
import { RequestError, errorMessage, isTemporary } from "@/lib/request";
import { DUO_THEMES } from "@/lib/themes";
import { saveSide, forgetSide, savedSide } from "@/lib/duo-side";
import {
  fetchDuo,
  replyToDuo,
  checkDuo,
  deleteDuo,
  type Part,
  type Duo as DuoContent,
} from "@/lib/duo-client";
import { personArt } from "@/lib/art/people";
import { useSession } from "@/lib/session";
import { deleteLink, saveLink } from "@/lib/storage";
import { TakePart } from "./take-part";
import { duoDesign, DuoStrip } from "./duo-strip";

const INTERVAL = 7000;
const hoursLeft = (expiresAt: number) => Math.max(1, Math.round((expiresAt - Date.now()) / 3_600_000));

function Missing({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <main className="fixed inset-0 grid place-content-center justify-items-center bg-gray px-6 text-center">
      <Drawing
        box="-60 -62 120 92"
        content={personArt({ style: "short", shirt: "#0090FF", expression: "tired" })}
        className="alive h-32 w-auto"
      />
      <h1 className="mt-2 text-4xl md:text-5xl">
        {onRetry ? "Fotonya belum bisa dibuka" : "Foto nggak ditemukan"}
      </h1>
      <p className="mt-3 max-w-96 text-charcoal">{message}</p>
      {onRetry ? (
        <Button size="large" className="mt-6" onClick={onRetry}>
          Coba lagi
        </Button>
      ) : (
        <LinkButton href="/sebelahan" size="large" className="mt-6">
          Buat baru
        </LinkButton>
      )}
    </main>
  );
}

export function Duo({ code }: { code: string }) {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [content, setContent] = useState<DuoContent>();
  const [error, setError] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const [side, setSide] = useState<0 | 1 | null>(null);
  const [camera, setCamera] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    const k = decodeURIComponent(location.hash.slice(1));
    if (!k) {
      setError("Linknya nggak lengkap. Minta dikirim ulang ya.");
      return;
    }
    try {
      const result = await fetchDuo(code, k);
      setKey(k);
      setSide(savedSide(code));
      setContent(result);
      if (!result.a) setError("Foto dari dia belum masuk. Minta dia kirim ulang ya.");
    } catch (e) {
      setError(
        e instanceof RequestError ? e.message : "Linknya salah atau nggak lengkap. Minta dikirim ulang ya.",
      );
      setCanRetry(isTemporary(e));
      if (e instanceof RequestError && [404, 410].includes(e.status)) {
        forgetSide(code);
        void deleteLink(code);
      }
    }
  }, [code]);

  useEffect(() => void Promise.resolve().then(load), [load]);

  const waiting = !!content?.a && !content.b && side === 0;
  useEffect(() => {
    if (!waiting) return;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      const r = await checkDuo(code, key).catch(() => null);
      if (!r?.b) return;
      await load();
      setIsNew(true);
    };
    const t = setInterval(() => void check(), INTERVAL);
    const onVisible = () => void check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [code, key, waiting, load]);

  if (error) {
    const retry = () => {
      setError("");
      void load();
    };
    return <Missing message={error} onRetry={canRetry ? retry : undefined} />;
  }
  if (!content?.a || !content.duoTheme)
    return (
      <main className="fixed inset-0 grid place-content-center bg-gray">
        <p className="animate-pulse font-bold">Membuka foto</p>
      </main>
    );

  const { a, b, duoTheme } = content;
  const firstName = a.name || "Temen kamu";
  const link = () => `${location.origin}/s/${code}#${key}`;
  const text = b ? "Fotonya udah jadi nih, buka di sini ya" : "Aku udah foto nih, sekarang giliran kamu ya";

  if (camera)
    return (
      <TakePart
        duoTheme={duoTheme}
        side={1}
        partner={a}
        initialName={b?.name}
        onClose={() => setCamera(false)}
        onSend={async (part: Part, progress) => {
          await replyToDuo(code, key, duoTheme, part, progress);
          saveSide(code, 1);
          void saveLink({
            key: code,
            kind: "duo",
            name: `Foto sama ${firstName}`,
            url: `/s/${code}#${key}`,
            createdAt: Date.now(),
            expiresAt: content.expiresAt,
          });
          setSide(1);
          setContent({ ...content, b: part });
          setIsNew(true);
          setCamera(false);
        }}
      />
    );

  const remove = async () => {
    try {
      await deleteDuo(code, key);
      forgetSide(code);
      void deleteLink(code);
      setCanRetry(false);
      setError("Fotonya udah dihapus dan linknya nggak bisa dibuka lagi.");
    } catch (e) {
      notify(errorMessage(e));
    }
  };
  const decorate = () => {
    if (!b) return;
    useSession.getState().startNew(duoDesign(a, b, longDate()));
    router.push("/foto/hasil");
  };

  return (
    <main className="fixed inset-0 grid grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-gray md:grid-cols-[minmax(0,1fr)_440px] md:grid-rows-[auto_minmax(0,1fr)]">
      <header className="flex h-14 items-center px-5 md:col-span-2 md:h-18 md:px-10">
        <Logo className="h-8 md:h-10" />
        <p className="ml-auto text-sm font-semibold text-charcoal">
          Link berakhir {hoursLeft(content.expiresAt)} jam lagi
        </p>
      </header>
      <DuoStrip
        duoTheme={duoTheme}
        a={a}
        b={b}
        date={longDate()}
        printing={isNew && !!b}
        className="mx-4 my-4 md:m-10"
      />
      <section className="flex flex-col gap-3 bg-white px-5 pt-6 pb-[max(20px,env(safe-area-inset-bottom))] md:justify-center md:px-9">
        {b ? (
          <>
            <h1 className="text-[34px] md:text-5xl">Fotonya udah jadi!</h1>
            <p className="text-charcoal">Simpan sekarang ya, linknya cuma berlaku 24 jam.</p>
            <Button variant="yellow" size="large" className="mt-2" onClick={decorate}>
              Edit dan simpan
            </Button>
            <Button variant="outline" size="large" onClick={() => void shareLink(text, link())}>
              <Send />
              {side === 1 ? `Kabari ${firstName}` : "Kirim link"}
            </Button>
            {side === 1 ? (
              <Button variant="plain" size="small" onClick={() => setCamera(true)}>
                Foto ulang
              </Button>
            ) : null}
          </>
        ) : side === 0 ? (
          <>
            <h1 className="text-[34px] md:text-5xl">Sekarang giliran dia</h1>
            <p className="text-charcoal">
              Kirim link ini ke dia. Kalau dia udah selesai foto, hasilnya muncul di sini.
            </p>
            <a
              href={whatsAppLink(text, link())}
              target="_blank"
              rel="noreferrer"
              className={buttonClass({ variant: "yellow", size: "large" }, "mt-2")}
            >
              <Send />
              Kirim lewat WhatsApp
            </a>
            <div className="flex gap-2.5">
              <Button variant="outline" className="flex-1" onClick={() => void shareLink(text, link())}>
                Aplikasi lain
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => void copyLink(link())}>
                <Copy />
                Salin link
              </Button>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-[34px] md:text-5xl">{firstName} udah foto, sekarang giliran kamu</h1>
            <p className="text-charcoal">
              Temanya {DUO_THEMES[duoTheme].name}, fotonya 4 kali. Cuma yang punya link ini yang bisa lihat
              hasilnya.
            </p>
            <Button variant="yellow" size="large" className="mt-2" onClick={() => setCamera(true)}>
              Mulai foto
            </Button>
          </>
        )}
        {side === null ? null : confirming ? (
          <div className="mt-1 flex items-center gap-2">
            <Button size="small" className="bg-red hover:bg-red-dark" onClick={() => void remove()}>
              Ya, hapus
            </Button>
            <Button variant="muted" size="small" onClick={() => setConfirming(false)}>
              Batal
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="mt-1 self-start py-1 text-sm font-bold text-charcoal underline underline-offset-4"
          >
            Hapus foto dari server
          </button>
        )}
      </section>
    </main>
  );
}
