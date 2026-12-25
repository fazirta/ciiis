import type { Metadata } from "next";
import { Suspense } from "react";
import { Dashboard } from "@/components/event/dashboard";

export const metadata: Metadata = {
  title: "Halaman admin acara",
  robots: { index: false },
  referrer: "no-referrer",
};

async function Content({ params }: Pick<PageProps<"/h/[id]/kelola">, "params">) {
  return <Dashboard id={(await params).id} />;
}

export default function Page({ params }: PageProps<"/h/[id]/kelola">) {
  return (
    <Suspense fallback={<main className="fixed inset-0 bg-gray" />}>
      <Content params={params} />
    </Suspense>
  );
}
