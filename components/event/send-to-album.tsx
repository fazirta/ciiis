"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { TextField } from "@/components/ui/fields";
import { notify } from "@/components/ui/toaster";
import { Sheet } from "@/components/ui/sheet";
import { LinkButton, Button } from "@/components/ui/button";
import { MAX_NOTE } from "@/lib/event";
import { sendStrip } from "@/lib/event-client";
import { errorCode, errorMessage } from "@/lib/request";
import { describeStrip, type Design } from "@/lib/design";
import { track } from "@/lib/track";

export function SendToAlbum({
  design,
  onClose,
  onSave,
}: {
  design: Design & { event: NonNullable<Design["event"]> };
  onClose: () => void;
  onSave: () => void;
}) {
  const id = useId();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const { event } = design;

  const send = async () => {
    setProgress(0);
    try {
      await sendStrip(event.id, design, { name, note }, setProgress);
      track("strip_sent", describeStrip(design));
      setDone(true);
    } catch (e) {
      track("send_failed", { mode: "event", error: errorCode(e) });
      notify(errorMessage(e));
    } finally {
      setProgress(null);
    }
  };

  if (done)
    return (
      <Sheet open onClose={onClose} title="Udah masuk album!">
        <p className="text-charcoal">
          Kalau mau dihapus, buka lagi halaman acara ini dari HP yang sama, klik foto kamu, lalu pilih Hapus
          dari album.
        </p>
        <div className="mt-6 grid gap-2.5">
          <Button variant="yellow" size="large" onClick={onSave}>
            Simpan ke HP juga
          </Button>
          <LinkButton href={`/h/${event.id}#album`} variant="outline" size="large">
            Lihat album
          </LinkButton>
        </div>
      </Sheet>
    );

  return (
    <Sheet open onClose={onClose} title={`Kirim ke album ${event.name}`}>
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <TextField
          label="Nama kamu"
          placeholder="Boleh dikosongkan"
          value={name}
          maxLength={30}
          autoComplete="nickname"
          onChange={(e) => setName(e.target.value)}
        />
        <div className="grid gap-1.5">
          <label htmlFor={id} className="flex justify-between text-[15px] font-bold">
            Ucapan
            <span className="font-semibold text-charcoal tabular-nums">
              {MAX_NOTE - Array.from(note).length}
            </span>
          </label>
          <textarea
            id={id}
            rows={3}
            value={note}
            maxLength={MAX_NOTE}
            placeholder="Tulis ucapan buat yang punya acara"
            onChange={(e) => setNote(e.target.value)}
            className="w-full resize-none rounded-md border-2 border-silver px-4 py-3 text-base leading-snug font-semibold outline-none placeholder:font-medium placeholder:text-charcoal/60 focus:border-ink focus:shadow-none"
          />
        </div>
        <p className="text-[15px] leading-snug text-charcoal">
          Foto dan ucapan kamu bisa dilihat yang punya acara dan tamu lain, juga tampil di layar acara.
          Disimpan di server di luar Indonesia selama sekitar sebulan.{" "}
          <Link href="/privasi" target="_blank" className="font-bold text-ink underline underline-offset-4">
            Selengkapnya
          </Link>
        </p>
        <Button type="submit" variant="yellow" size="large" busy={progress !== null}>
          {progress === null ? "Setuju, kirim ke album" : `Mengirim ${Math.round(progress * 100)}%`}
        </Button>
        <Button variant="plain" onClick={onSave}>
          Nggak usah, simpan di HP aja
        </Button>
      </form>
    </Sheet>
  );
}
