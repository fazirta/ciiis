import type { Metadata } from "next";
import { Suspense } from "react";
import { FrameBuilder } from "@/components/frame/frame-builder";

export const metadata: Metadata = {
  title: "Bikin frame photobooth sendiri",
  description: "Atur sendiri bentuk, warna, dan tulisannya, atau upload desain PNG dari Canva. Gratis.",
  alternates: { canonical: "/frame/buat" },
};

export default function Page() {
  return (
    <Suspense fallback={<main className="fixed inset-0 bg-gray" />}>
      <FrameBuilder />
    </Suspense>
  );
}
