import type { Metadata } from "next";
import { Suspense } from "react";
import { KameraTunggu } from "@/components/kamera/ajakan";
import { BikinSambungan } from "@/components/sebelahan/bikin";

export const metadata: Metadata = { title: "Foto bagianmu", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<KameraTunggu />}>
      <BikinSambungan />
    </Suspense>
  );
}
