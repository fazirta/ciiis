import type { Metadata } from "next";
import { Suspense } from "react";
import { KameraBilik } from "@/components/bilik/kamera-bilik";

export const metadata: Metadata = { title: "Kamera", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<main className="fixed inset-0 bg-tinta" />}>
      <KameraBilik />
    </Suspense>
  );
}
