import type { Metadata } from "next";
import { Suspense } from "react";
import { CameraFallback } from "@/components/camera/camera-intro";
import { CreateDuo } from "@/components/duo/create-duo";

export const metadata: Metadata = { title: "Foto berdua", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<CameraFallback />}>
      <CreateDuo />
    </Suspense>
  );
}
