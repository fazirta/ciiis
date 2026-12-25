import type { Metadata } from "next";
import { Suspense } from "react";
import { BoothCamera } from "@/components/booth/booth-camera";
import { CameraFallback } from "@/components/camera/camera-intro";

export const metadata: Metadata = { title: "Kamera", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<CameraFallback />}>
      <BoothCamera />
    </Suspense>
  );
}
