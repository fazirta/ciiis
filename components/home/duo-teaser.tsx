import { Drawing } from "@/components/drawing";
import { LinkButton } from "@/components/ui/button";
import { duoStripSvg } from "@/lib/art/compose";

const TEXTS = { left: "Yogyakarta", right: "Makassar", bottom: "Sampai ketemu bulan depan!" };

export function DuoTeaser() {
  const left = duoStripSvg("kangen", TEXTS, "left");
  const right = duoStripSvg("kangen", TEXTS, "right");
  return (
    <section className="relative overflow-hidden bg-backdrop">
      <span aria-hidden className="absolute inset-y-0 right-0 w-1/2 bg-opposite" />
      <div className="relative mx-auto max-w-360 px-5 py-16 md:px-10 md:py-26">
        <h2 className="mx-auto max-w-[9em] text-center text-[13vw] text-white md:max-w-none md:text-[min(7vw,104px)]">
          Lagi LDR? Tetap bisa foto bareng
        </h2>
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 md:mt-14 md:grid-cols-[1fr_minmax(300px,390px)_1fr] md:items-center md:gap-x-14">
          <p className="order-1 text-lg leading-snug font-semibold text-on-backdrop md:order-none md:max-w-78 md:justify-self-end md:text-right md:text-[22px]">
            Kamu foto duluan, terus kirim linknya ke dia.
          </p>
          <div className="order-3 col-span-2 mx-auto flex w-full max-w-90 md:order-none md:col-span-1 md:max-w-none">
            <Drawing
              box="0 0 200 600"
              content={left.content}
              title="Foto Rani di Yogyakarta"
              className="join-left block h-auto w-1/2"
            />
            <Drawing
              box="200 0 200 600"
              content={right.content}
              title="Foto Dimas di Makassar"
              className="join-right -ml-px block h-auto w-1/2"
            />
          </div>
          <p className="order-2 text-lg leading-snug font-semibold text-on-opposite md:order-none md:max-w-78 md:text-[22px]">
            Dia lanjut foto dari HP-nya sendiri. Posenya tinggal ikutin kamu.
          </p>
        </div>
        <div className="mt-10 flex justify-center md:mt-14">
          <LinkButton href="/sebelahan" variant="light" size="large">
            Ajak dia foto
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
