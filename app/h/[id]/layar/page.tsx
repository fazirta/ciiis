import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LayarTv } from "@/components/hajatan/layar-tv";
import { bacaAcara } from "@/lib/server/hajatan";

export const metadata: Metadata = { title: "Layar besar", robots: { index: false }, referrer: "no-referrer" };

async function Isi({ params }: Pick<PageProps<"/h/[id]/layar">, "params">) {
  const a = await bacaAcara((await params).id);
  if (!a) notFound();
  return <LayarTv acara={a} />;
}

export default function Page({ params }: PageProps<"/h/[id]/layar">) {
  return (
    <Suspense fallback={<main className="fixed inset-0 bg-tinta" />}>
      <Isi params={params} />
    </Suspense>
  );
}
