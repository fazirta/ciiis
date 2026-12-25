"use client";

import { useEffect, useState } from "react";

export function useBlobUrl(blob: Blob | null | undefined) {
  const [current, setCurrent] = useState<{ blob: Blob; url: string }>();
  useEffect(() => {
    if (!blob) return;
    let cancelled = false;
    const url = URL.createObjectURL(blob);
    queueMicrotask(() => {
      if (!cancelled) setCurrent({ blob, url });
    });
    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [blob]);
  return current && current.blob === blob ? current.url : undefined;
}
