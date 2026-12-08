import type { Metadata } from "next";
import { Suspense } from "react";
import { PembuatFrame } from "@/components/frame/pembuat-frame";

export const metadata: Metadata = {
  title: "Bikin frame photobooth sendiri",
  description:
    "Atur bentuk, warna, pola, dan tulisannya, atau unggah desain PNG dari Canva. Framenya tersimpan di HP kamu.",
  alternates: { canonical: "/frame/buat" },
};

export default function Page() {
  return (
    <Suspense fallback={<main className="fixed inset-0 bg-abu" />}>
      <PembuatFrame />
    </Suspense>
  );
}
