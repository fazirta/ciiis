"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CanvasThumb } from "@/components/editor/canvas-thumb";
import { buttonClass } from "@/components/ui/button";
import type { CustomFrame } from "@/lib/custom-frame";
import { customSample } from "@/lib/render/custom-sample";
import { useSession } from "@/lib/session";
import { listCustomFrames, deleteCustomFrame } from "@/lib/storage";
import { track } from "@/lib/track";

export function MyFrames() {
  const router = useRouter();
  const [items, setItems] = useState<CustomFrame[]>([]);
  useEffect(() => void listCustomFrames().then(setItems), []);
  if (!items.length) return null;
  return (
    <section className="mt-12 md:mt-16">
      <h2 className="text-3xl md:text-5xl">Frame buatan kamu</h2>
      <ul className="-mx-5 mt-5 flex [scrollbar-width:none] gap-5 overflow-x-auto px-5 md:mx-0 md:mt-7 md:px-0">
        {items.map((frame) => (
          <li key={frame.id} className="shrink-0">
            <button
              type="button"
              aria-label={`Foto pakai ${frame.name}`}
              onClick={() => {
                useSession.getState().startNew({ frame: "custom", custom: frame, theme: null });
                track("theme_picked", { theme: "free", frame: "custom", picked: "own frame" });
                router.push("/foto/kamera");
              }}
              className="block transition-[rotate] duration-300 ease-bounce hover:-rotate-2"
            >
              <CanvasThumb
                cacheKey={frame.id}
                render={() => customSample(frame, 2)}
                className="h-70 w-auto md:h-90"
              />
            </button>
            <div className="mt-2 flex items-center gap-1">
              <p className="mr-auto max-w-36 truncate font-bold">{frame.name}</p>
              <Link
                href={`/frame/buat?id=${frame.id}`}
                aria-label={`Edit ${frame.name}`}
                className={buttonClass({ variant: "plain", size: "icon" }, "size-10")}
              >
                <Pencil />
              </Link>
              <button
                type="button"
                aria-label={`Hapus ${frame.name}`}
                onClick={() => {
                  void deleteCustomFrame(frame.id);
                  setItems((x) => x.filter((y) => y.id !== frame.id));
                }}
                className={buttonClass({ variant: "plain", size: "icon" }, "size-10")}
              >
                <Trash2 />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
