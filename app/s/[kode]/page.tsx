import type { Metadata } from "next";
import { Suspense } from "react";
import { Sambungan } from "@/components/sebelahan/sambungan";

export const metadata: Metadata = {
  title: "Kamu diajak foto bareng",
  description: "Buka link ini, foto 4 kali, nanti digabung jadi satu strip.",
  robots: { index: false },
  referrer: "no-referrer",
};

async function Isi({ params }: Pick<PageProps<"/s/[kode]">, "params">) {
  const { kode } = await params;
  return <Sambungan kode={kode} />;
}

export default function Page({ params }: PageProps<"/s/[kode]">) {
  return (
    <Suspense fallback={<main className="fixed inset-0 bg-abu" />}>
      <Isi params={params} />
    </Suspense>
  );
}
