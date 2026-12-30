"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { trackLeave, trackPage } from "@/lib/track";

export function PageViews() {
  const pathname = usePathname();
  useEffect(() => trackPage(), [pathname]);
  useEffect(() => {
    addEventListener("pagehide", trackLeave);
    return () => removeEventListener("pagehide", trackLeave);
  }, []);
  return null;
}
