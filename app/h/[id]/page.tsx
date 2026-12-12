import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HalamanTamu } from "@/components/hajatan/tamu";
import { bacaAcara } from "@/lib/server/hajatan";

type Props = PageProps<"/h/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await bacaAcara((await params).id);
  return {
    title: a ? `Foto di ${a.nama}` : "Acaranya tidak ada",
    description: "Ambil foto dari HP-mu, tulis ucapan, lalu stripnya masuk ke album acara.",
    robots: { index: false },
  };
}

async function Isi({ params }: Pick<Props, "params">) {
  const a = await bacaAcara((await params).id);
  if (!a) notFound();
  return <HalamanTamu acara={a} />;
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<main className="min-h-svh bg-abu" />}>
      <Isi params={params} />
    </Suspense>
  );
}
