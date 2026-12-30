"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PhotoThumb } from "@/components/photo-thumb";
import { SceneSvg } from "@/components/drawing";
import { CameraScreen } from "@/components/camera/camera-screen";
import { TextField } from "@/components/ui/fields";
import { notify } from "@/components/ui/toaster";
import { Button } from "@/components/ui/button";
import { DUO_BOX, longDate } from "@/lib/frames";
import { errorCode, errorMessage } from "@/lib/request";
import { DUO_THEMES, type DuoThemeId } from "@/lib/themes";
import { track } from "@/lib/track";
import type { Photo } from "@/lib/design";
import type { Part } from "@/lib/duo-client";
import { C } from "@/lib/art/base";
import { sceneWidth } from "@/lib/art/people";
import { DuoStrip } from "./duo-strip";

const { w, h } = DUO_BOX;
const W = sceneWidth(w, h);

export function TakePart({
  duoTheme,
  side,
  partner,
  initialName = "",
  onClose,
  onSend,
}: {
  duoTheme: DuoThemeId;
  side: 0 | 1;
  partner: Part | null;
  initialName?: string;
  onClose: () => void;
  onSend: (part: Part, progress: (n: number) => void) => Promise<void>;
}) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [retake, setRetake] = useState<number>();
  const [review, setReview] = useState(false);
  const [name, setName] = useState(initialName);
  const [progress, setProgress] = useState<number | null>(null);
  const theme = DUO_THEMES[duoTheme];

  if (!review)
    return (
      <CameraScreen
        key={retake ?? "all"}
        title={theme.name}
        close={photos.length === 4 ? () => setReview(true) : onClose}
        photos={photos}
        count={4}
        only={retake}
        viewArea={() => DUO_BOX}
        prompt={(i) => theme.scenes[i].prompts[side]}
        prop={(i) => ({ box: `${-W} 0 ${W * 2} 120`, content: theme.scenes[i].prop(W * 2) })}
        scene={(i) => ({ duoTheme, side, i })}
        side={{
          position: side ? "left" : "right",
          content: (i) =>
            partner ? (
              <PhotoThumb photo={partner.photos[i]} alt="" />
            ) : (
              <SceneSvg
                w={w}
                h={h}
                crew={side ? "rani" : "dimas"}
                pose={[theme.scenes[i].pose(side ? 1 : -1, w, h)]}
                bg={side ? C.red : C.blue}
                className="size-full"
              />
            ),
        }}
        note="Foto dienkripsi sebelum dikirim, dan linknya cuma aktif 24 jam."
        activity={{ mode: "duo", theme: duoTheme }}
        onSave={(i, photo) => setPhotos((x) => Object.assign(x.slice(), { [i]: photo }))}
        onDone={() => {
          setRetake(undefined);
          setReview(true);
        }}
      />
    );

  const part: Part = { name: name.trim(), photos };
  const next = async () => {
    setProgress(0);
    try {
      await onSend(part, setProgress);
      track("duo_sent", { theme: duoTheme, side: side ? "second" : "first" });
    } catch (e) {
      track("send_failed", { mode: "duo", error: errorCode(e) });
      notify(errorMessage(e));
      setProgress(null);
    }
  };
  return (
    <main className="fixed inset-0 grid grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-gray md:grid-cols-[minmax(0,1fr)_420px] md:grid-rows-[auto_minmax(0,1fr)]">
      <header className="flex h-14 items-center px-2 md:col-span-2 md:h-18 md:px-5">
        <Button
          variant="plain"
          size="icon"
          aria-label="Foto ulang semua"
          onClick={() => {
            setPhotos([]);
            setReview(false);
          }}
        >
          <ArrowLeft />
        </Button>
      </header>
      <DuoStrip
        duoTheme={duoTheme}
        a={side ? partner : part}
        b={side ? part : partner}
        date={longDate()}
        className="mx-4 mb-4 md:m-10"
      />
      <section className="flex flex-col gap-4 bg-white px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] md:justify-center md:px-8">
        <h1 className="text-3xl md:text-5xl">{side ? "Udah oke?" : "Foto kamu udah oke?"}</h1>
        <div className="grid grid-cols-4 gap-2">
          {photos.map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              aria-label={`Foto ulang nomor ${i + 1}`}
              onClick={() => {
                setRetake(i);
                setReview(false);
              }}
              className="rounded-sm"
            >
              <span className="block aspect-3/2 overflow-hidden bg-silver">
                <PhotoThumb photo={photo} alt="" />
              </span>
              <span className="mt-1 block text-sm font-bold underline underline-offset-3">Foto ulang</span>
            </button>
          ))}
        </div>
        <TextField
          label="Nama atau kota kamu"
          placeholder={side ? "Misalnya: Makassar" : "Misalnya: Yogyakarta"}
          value={name}
          maxLength={18}
          autoComplete="off"
          onChange={(e) => setName(e.target.value)}
        />
        <Button variant="yellow" size="large" busy={progress !== null} onClick={() => void next()}>
          {progress !== null
            ? `Mengirim ${Math.round(progress * 100)}%`
            : side
              ? "Gabungkan foto"
              : "Kirim ke dia"}
        </Button>
        <p className="text-sm leading-snug text-charcoal">
          Foto dienkripsi sebelum dikirim, lalu disimpan di server di luar Indonesia. Link berlaku 24 jam,
          setelah itu filenya dihapus otomatis.{" "}
          <Link href="/privasi#sebelahan" target="_blank" className="font-bold underline underline-offset-3">
            Selengkapnya
          </Link>
        </p>
      </section>
    </main>
  );
}
