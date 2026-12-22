import type { Metadata } from "next";
import { Suspense } from "react";
import { Meja } from "@/components/editor/meja";

export const metadata: Metadata = { title: "Edit foto", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<main className="fixed inset-0 bg-abu" />}>
      <Meja />
    </Suspense>
  );
}
