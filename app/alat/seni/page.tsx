import { notFound } from "next/navigation";
import { DAFTAR_FRAME, WARNA_SEBELAHAN, KOTAK_SEBELAHAN, frameSebelahan, isianAwal } from "@/lib/frame";
import { DAFTAR_NASKAH, DAFTAR_SAMBUNG, NASKAH } from "@/lib/naskah";
import { C } from "@/lib/seni/dasar";
import { fotoContoh, lebarAdegan } from "@/lib/seni/orang";

const Svg = ({ w, h, isi, lebar }: { w: number; h: number; isi: string; lebar: number }) => (
  <svg
    viewBox={`0 0 ${w} ${h}`}
    width={lebar}
    height={(lebar * h) / w}
    dangerouslySetInnerHTML={{ __html: isi }}
  />
);

const potong = (id: string, s: { x: number; y: number; w: number; h: number; r?: number }, isi: string) =>
  `<clipPath id="${id}"><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r ?? 0}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${s.x} ${s.y}) scale(${s.h / 120})">${isi}</g></g>`;

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="grid gap-8 bg-abu p-6">
      <section id="naskah" className="grid gap-4">
        {DAFTAR_NASKAH.map((n) => (
          <div key={n.id} className="flex gap-3">
            {n.adegan.map((a, i) => (
              <figure key={i}>
                <Svg
                  w={176}
                  h={125}
                  lebar={352}
                  isi={`<g transform="scale(${125 / 120})">${fotoContoh({ w: 176, h: 125, geng: n.geng, pose: a.pose, bg: a.latar })}${a.prop(lebarAdegan(176, 125))}</g>`}
                />
                <figcaption className="text-sm font-bold">{a.arahan}</figcaption>
              </figure>
            ))}
          </div>
        ))}
      </section>
      <section id="tegak" className="flex flex-wrap gap-2">
        {DAFTAR_NASKAH.flatMap((n) =>
          n.adegan.map((a, i) => (
            <Svg
              key={n.id + i}
              w={87}
              h={120}
              lebar={130}
              isi={`${fotoContoh({ w: 87, h: 120, geng: n.geng, pose: a.pose, bg: a.latar })}${a.prop(87)}`}
            />
          )),
        )}
      </section>
      <section id="sambung" className="flex flex-wrap gap-6">
        {DAFTAR_SAMBUNG.map((n) => {
          const f = frameSebelahan(
            WARNA_SEBELAHAN[0],
            { kiri: "Yogyakarta", kanan: "Makassar", bawah: "Jaraknya 1.040 km, fotonya sebelahan." },
            { tanda: true },
          );
          const { w, h } = KOTAK_SEBELAHAN;
          const W = lebarAdegan(w, h);
          const isi = f.slot.map((s, i) => {
            const a = n.adegan[Math.floor(i / 2)];
            const kiri = i % 2 === 0;
            return potong(
              `s${n.id}${i}`,
              s,
              fotoContoh({
                w,
                h,
                geng: kiri ? "rani" : "dimas",
                pose: [a.pose(kiri ? 1 : -1, w, h)],
                bg: kiri ? C.merah : C.biru,
              }) + `<g transform="translate(${kiri ? W : 0} 0)">${a.prop(W * 2)}</g>`,
            );
          });
          return <Svg key={n.id} w={f.w} h={f.h} lebar={420} isi={f.bawah + isi.join("") + f.atas} />;
        })}
      </section>
      <section id="frame" className="flex flex-wrap items-start gap-5">
        {DAFTAR_FRAME.map((f) => {
          const g = f.buat(f.warna[0], isianAwal(f, "14 Februari 2027"), { tanda: true });
          const n = NASKAH[f.naskah];
          const isi = g.slot.map((s, i) => {
            const a = n.adegan[s.foto];
            return potong(
              `f${f.id}${i}`,
              s,
              fotoContoh({
                w: s.w,
                h: s.h,
                geng: n.geng,
                pose: a.pose,
                bg: f.latarContoh[s.foto % f.latarContoh.length],
              }) + a.prop(lebarAdegan(s.w, s.h)),
            );
          });
          return <Svg key={f.id} w={g.w} h={g.h} lebar={g.w * 1.25} isi={g.bawah + isi.join("") + g.atas} />;
        })}
      </section>
      <section id="warna" className="flex flex-wrap items-start gap-3">
        {DAFTAR_FRAME.flatMap((f) =>
          f.warna.slice(1).map((w) => {
            const g = f.buat(w, isianAwal(f, "14 Februari 2027"), { tanda: true });
            const isi = g.slot.map(
              (s) =>
                `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r ?? 0}" fill="${f.latarContoh[s.foto % f.latarContoh.length]}"/>`,
            );
            return (
              <Svg
                key={f.id + w.id}
                w={g.w}
                h={g.h}
                lebar={g.w * 0.62}
                isi={g.bawah + isi.join("") + g.atas}
              />
            );
          }),
        )}
      </section>
    </main>
  );
}
