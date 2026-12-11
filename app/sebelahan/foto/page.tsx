import type { Metadata } from "next";
import { Suspense } from "react";
import { BikinSambungan } from "@/components/sebelahan/bikin";

export const metadata: Metadata = { title: "Foto bagianmu", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<main className="fixed inset-0 bg-tinta" />}>
      <BikinSambungan />
    </Suspense>
  );
}
