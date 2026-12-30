import Image from "next/image";
import Link from "next/link";
import { frameNote } from "@/lib/frame-notes";
import { FRAMES, type FrameId } from "@/lib/frames";
import { samplePath, sampleSize, sampleSizes } from "@/lib/samples";

export const FrameRow = ({ items }: { items: readonly (readonly [FrameId, string])[] }) => (
  <ul className="flex snap-x scroll-px-5 [scrollbar-width:none] gap-6 overflow-x-auto px-5 pb-2 md:scroll-px-10 md:justify-between md:gap-8 md:px-10">
    {items.map(([id, reason]) => {
      const { w, h } = sampleSize(id);
      return (
        <li key={id} className="shrink-0 snap-start">
          <Link href={`/frame/${id}`} className="group block w-min rounded-sm">
            <Image
              src={samplePath(id)}
              alt={frameNote(id).alt}
              width={w}
              height={h}
              sizes={sampleSizes(id, 360, 480)}
              className="h-90 w-auto max-w-none shadow-[0_6px_14px_rgb(20_20_20/.16)] transition-[rotate] duration-300 ease-bounce group-hover:-rotate-2 md:h-120"
            />
            <span className="mt-4 block font-heading text-xl leading-tight font-extrabold tracking-tight group-hover:underline md:text-2xl">
              {FRAMES[id].name}
            </span>
            <span className="mt-1 block text-[15px] leading-snug text-charcoal">{reason}</span>
          </Link>
        </li>
      );
    })}
  </ul>
);
