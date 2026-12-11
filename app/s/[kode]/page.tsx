import type { Metadata } from "next";
import { Suspense } from "react";
import { Sambungan } from "@/components/sebelahan/sambungan";

export const metadata: Metadata = {
  title: "Ada yang ngajak foto sebelahan",
  description: "Buka, ambil empat foto di bagianmu, lalu gambarnya menyambung jadi satu strip.",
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
