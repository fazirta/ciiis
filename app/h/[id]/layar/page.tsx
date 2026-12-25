import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TvScreen } from "@/components/event/tv-screen";
import { readEvent } from "@/lib/server/events";

export const metadata: Metadata = { title: "Layar besar", robots: { index: false }, referrer: "no-referrer" };

async function Content({ params }: Pick<PageProps<"/h/[id]/layar">, "params">) {
  const event = await readEvent((await params).id);
  if (!event) notFound();
  return <TvScreen event={event} />;
}

export default function Page({ params }: PageProps<"/h/[id]/layar">) {
  return (
    <Suspense fallback={<main className="fixed inset-0 bg-ink" />}>
      <Content params={params} />
    </Suspense>
  );
}
