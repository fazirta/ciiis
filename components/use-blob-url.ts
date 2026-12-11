"use client";

import { useEffect, useState } from "react";

export function useBlobUrl(b: Blob | null | undefined) {
  const [isi, setIsi] = useState<{ b: Blob; url: string }>();
  useEffect(() => {
    if (!b) return;
    let batal = false;
    const url = URL.createObjectURL(b);
    queueMicrotask(() => {
      if (!batal) setIsi({ b, url });
    });
    return () => {
      batal = true;
      URL.revokeObjectURL(url);
    };
  }, [b]);
  return isi && isi.b === b ? isi.url : undefined;
}
