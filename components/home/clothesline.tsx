import Image from "next/image";
import Link from "next/link";
import { FRAME_LIST } from "@/lib/frames";
import { frameNote } from "@/lib/frame-notes";
import { samplePath, sampleSize, sampleSizes } from "@/lib/samples";

const PEG_COLORS = ["#DB1514", "#0090FF", "#FFC414", "#141414"];

export function Clothesline() {
  return (
    <div className="relative">
      <span aria-hidden className="absolute inset-x-0 top-3 h-[3px] bg-ink" />
      <ul className="flex snap-x scroll-px-5 [scrollbar-width:none] gap-5 overflow-x-auto px-5 pb-10 md:scroll-px-10 md:gap-8 md:px-10">
        {FRAME_LIST.map((f, i) => {
          const { w, h } = sampleSize(f.id);
          return (
            <li key={f.id} className="shrink-0 snap-start">
              <Link href={`/frame/${f.id}`} className="group block rounded-sm">
                <span
                  className="relative block origin-top pt-5 transition-[rotate] duration-500 ease-bounce group-hover:rotate-0"
                  style={{ rotate: `${[-1.6, 1.2, -0.7, 1.8, -1.2][i % 5]}deg` }}
                >
                  <span
                    aria-hidden
                    className="absolute top-0 left-1/2 h-9 w-3.5 -translate-x-1/2 rounded-[3px]"
                    style={{ background: PEG_COLORS[i % 4] }}
                  />
                  <Image
                    src={samplePath(f.id)}
                    alt={frameNote(f.id).alt}
                    width={w}
                    height={h}
                    sizes={sampleSizes(f.id, 312, 440)}
                    className="h-78 w-auto shadow-[0_6px_14px_rgb(20_20_20/.16)] md:h-110"
                  />
                </span>
                <span className="mt-4 block text-center font-heading text-lg font-extrabold group-hover:underline">
                  {f.name}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
