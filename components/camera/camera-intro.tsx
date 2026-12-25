import type { ReactNode } from "react";
import { Drawing } from "@/components/drawing";
import { personArt } from "@/lib/art/people";

export const HEADLINES = {
  title: "Izinkan akses kamera",
  content: "Kalau muncul pop-up dari browser, klik Izinkan.",
};

const greeter = (happy: boolean, waving: boolean) =>
  personArt({
    style: "short",
    glasses: true,
    shirt: "#FFC414",
    expression: happy ? "smile" : "tired",
    hand: waving ? "peace" : undefined,
  });

type Props = { title: string; happy?: boolean; waving?: boolean; content: ReactNode; children?: ReactNode };

export function CameraIntro({ title, happy = false, waving = false, content, children }: Props) {
  return (
    <div className="flex max-w-105 flex-col items-center px-6 text-center text-balance">
      <Drawing
        box="-60 -62 120 92"
        content={greeter(happy, waving)}
        className="alive mb-2 h-28 w-auto short:hidden"
      />
      <h1 className="text-[30px] md:text-4xl">{title}</h1>
      <p className="mt-3 text-[17px] leading-snug opacity-85">{content}</p>
      {children}
    </div>
  );
}

export function CameraFallback() {
  return (
    <main className="fixed inset-0 z-20 grid place-items-center bg-ink pt-14 text-white">
      <CameraIntro title={HEADLINES.title} content={HEADLINES.content} happy waving>
        <span className="mt-6 h-30.5" />
      </CameraIntro>
    </main>
  );
}
