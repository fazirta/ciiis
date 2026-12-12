"use client";

import { Maximize } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Tombol } from "@/components/ui/tombol";
import type { Acara } from "@/lib/acara";
import { cn } from "@/lib/kelas";
import { LayarBesar } from "./layar-besar";
import { useAlbum } from "./use-album";

const JEDA = 10_000;
const diam = () => () => {};
const dengarLayar = (f: () => void) => {
  document.addEventListener("fullscreenchange", f);
  return () => document.removeEventListener("fullscreenchange", f);
};

export function LayarTv({ acara }: { acara: Acara }) {
  const alamat = useSyncExternalStore(
    diam,
    () => location.href,
    () => "",
  );
  const kunci = alamat.split("#")[1];
  const { strip, galat } = useAlbum(acara.id, kunci || undefined, JEDA, !!alamat);
  const penuh = useSyncExternalStore(
    dengarLayar,
    () => !!document.fullscreenElement,
    () => false,
  );
  const [gerak, setGerak] = useState(true);
  const tunda = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    let kunciLayar: WakeLockSentinel | undefined;
    const jaga = async () => {
      if (document.visibilityState === "visible")
        kunciLayar = await navigator.wakeLock?.request("screen").catch(() => undefined);
    };
    void jaga();
    document.addEventListener("visibilitychange", jaga);
    return () => {
      document.removeEventListener("visibilitychange", jaga);
      void kunciLayar?.release();
    };
  }, []);
  useEffect(() => {
    tunda.current = setTimeout(() => setGerak(false), 4000);
    return () => clearTimeout(tunda.current);
  }, []);
  const bangun = () => {
    setGerak(true);
    clearTimeout(tunda.current);
    tunda.current = setTimeout(() => setGerak(false), 2500);
  };

  return (
    <main className={cn("fixed inset-0", !gerak && "cursor-none")} onPointerMove={bangun}>
      <LayarBesar acara={acara} strip={strip ?? []} tautan={alamat.replace(/\/layar.*$/, "")} />
      {galat ? (
        <p className="fixed inset-x-0 bottom-0 bg-tinta px-5 py-3 text-center font-semibold text-white">
          {galat}
        </p>
      ) : null}
      {penuh ? null : (
        <Tombol
          className={cn("fixed right-5 bottom-5 transition-opacity", !gerak && "opacity-0 focus:opacity-100")}
          onClick={() => void document.documentElement.requestFullscreen?.().catch(() => {})}
        >
          <Maximize />
          Layar penuh
        </Tombol>
      )}
    </main>
  );
}
