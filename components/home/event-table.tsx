import Image from "next/image";
import { Drawing } from "@/components/drawing";
import { LinkButton } from "@/components/ui/button";
import { samplePath } from "@/lib/samples";
import { SITE_URL } from "@/lib/site";
import { HEADLINES, CARD_SIZE, tableCard } from "@/lib/art/cards";

export function EventTable() {
  const card = tableCard({
    link: `${SITE_URL}/hajatan`,
    headline: HEADLINES[0],
    name: "Rani & Dimas",
    details: "Bandung, 12 Juni 2027",
    paper: "#FFC414",
    text: "#141414",
    count: 3,
  });
  return (
    <section className="overflow-hidden bg-maroon text-ivory">
      <div className="mx-auto grid max-w-360 gap-12 px-5 pt-16 md:grid-cols-[1fr_1.15fr] md:items-center md:px-10 md:pt-0">
        <div className="md:py-24">
          <h2 className="max-w-[8em] text-[13vw] md:text-[min(6.4vw,92px)]">Lagi nyiapin acara?</h2>
          <p className="mt-5 max-w-110 text-lg leading-snug md:text-xl">
            Cetak kartu QR-nya dan taruh di meja. Tamu tinggal scan dan foto dari HP masing-masing, hasilnya
            kumpul di satu album. Nggak perlu sewa alat atau install aplikasi.
          </p>
          <LinkButton href="/hajatan" variant="yellow" size="large" className="mt-7">
            Buat acara
          </LinkButton>
        </div>
        <div className="relative h-100 md:h-170 md:self-end">
          <Image
            src={samplePath("hajatan")}
            alt=""
            width={480}
            height={1440}
            sizes="(min-width: 48rem) 214px, 134px"
            className="absolute top-[4%] left-0 h-full w-auto -rotate-8 md:top-[10%] md:left-[3%] md:h-[94%]"
          />
          <Image
            src={samplePath("lebaran")}
            alt=""
            width={480}
            height={1440}
            sizes="(min-width: 48rem) 214px, 134px"
            className="absolute top-[12%] right-[-4%] h-full w-auto rotate-10 md:top-[22%] md:right-[2%] md:h-[94%]"
          />
          <Drawing
            box={`0 0 ${CARD_SIZE.w} ${CARD_SIZE.h}`}
            content={card}
            title="Contoh kartu QR buat ditaruh di meja tamu"
            className="absolute top-[10%] left-1/2 h-[82%] w-auto -translate-x-1/2 rotate-2 shadow-[0_18px_40px_rgb(0_0_0/.35)]"
          />
        </div>
      </div>
    </section>
  );
}
