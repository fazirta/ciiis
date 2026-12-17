import type { Metadata } from "next";
import { Suspense } from "react";
import { KameraBilik } from "@/components/bilik/kamera-bilik";
import { KameraTunggu } from "@/components/kamera/ajakan";

export const metadata: Metadata = { title: "Kamera", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<KameraTunggu />}>
      <KameraBilik />
    </Suspense>
  );
}
