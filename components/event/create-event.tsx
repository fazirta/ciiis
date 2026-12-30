"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/drawing";
import { createEvent } from "@/lib/event-client";
import { saveLink } from "@/lib/storage";
import { track } from "@/lib/track";
import { EventForm } from "./event-form";

export function CreateEvent() {
  const router = useRouter();
  return (
    <EventForm
      header={
        <>
          <Link href="/hajatan" aria-label="Kembali ke halaman Hajatan" className="inline-block rounded-sm">
            <Logo className="h-9 md:h-11" />
          </Link>
          <h1 className="mt-7 mb-7 text-[14vw] md:mt-12 md:mb-9 md:text-[min(6.4vw,92px)]">
            Mau bikin acara apa?
          </h1>
        </>
      }
      initial={{ name: "", details: "", frame: "hajatan", color: "ivory", texts: {} }}
      submitLabel="Buat acara"
      onSend={async (draft) => {
        const { event, key } = await createEvent(draft);
        track("event_created", { frame: draft.frame, color: draft.color });
        const url = `/h/${event.id}/kelola#${key}`;
        await saveLink({
          key: event.id,
          kind: "event",
          name: event.name,
          url,
          createdAt: event.createdAt,
          expiresAt: event.expiresAt,
        });
        router.push(url);
      }}
    />
  );
}
