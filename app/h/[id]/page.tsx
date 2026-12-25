import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GuestPage } from "@/components/event/guest-page";
import { readEvent } from "@/lib/server/events";

type Props = PageProps<"/h/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await readEvent((await params).id);
  return {
    title: event ? `Foto di ${event.name}` : "Acara nggak ditemukan",
    description: "Foto langsung dari HP kamu, hasilnya masuk ke album acara.",
    robots: { index: false },
  };
}

async function Content({ params }: Pick<Props, "params">) {
  const event = await readEvent((await params).id);
  if (!event) notFound();
  return <GuestPage event={event} />;
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<main className="min-h-svh bg-gray" />}>
      <Content params={params} />
    </Suspense>
  );
}
