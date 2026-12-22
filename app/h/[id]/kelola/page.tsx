import type { Metadata } from "next";
import { Suspense } from "react";
import { Dasbor } from "@/components/hajatan/dasbor";

export const metadata: Metadata = {
  title: "Halaman admin acara",
  robots: { index: false },
  referrer: "no-referrer",
};

async function Isi({ params }: Pick<PageProps<"/h/[id]/kelola">, "params">) {
  return <Dasbor id={(await params).id} />;
}

export default function Page({ params }: PageProps<"/h/[id]/kelola">) {
  return (
    <Suspense fallback={<main className="fixed inset-0 bg-abu" />}>
      <Isi params={params} />
    </Suspense>
  );
}
