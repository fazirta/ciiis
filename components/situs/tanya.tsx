import { Plus } from "lucide-react";
import type { ReactNode } from "react";

export type Tanya = { tanya: string; jawab: ReactNode };

export const DaftarTanya = ({ isi }: { isi: readonly Tanya[] }) => (
  <div className="border-t-2 border-tinta">
    {isi.map((t) => (
      <details key={t.tanya} name="tanya" className="group border-b-2 border-tinta">
        <summary className="flex list-none items-center gap-4 py-5 font-judul text-xl leading-tight font-extrabold tracking-tight md:text-2xl [&::-webkit-details-marker]:hidden">
          <span className="flex-1">{t.tanya}</span>
          <Plus className="size-7 shrink-0 stroke-3 transition-[rotate] duration-200 ease-keluar group-open:rotate-45" />
        </summary>
        <div className="max-w-150 pb-6 text-[17px] text-arang [&_a]:font-bold [&_a]:text-tinta [&_a]:underline [&_a]:underline-offset-4">
          {t.jawab}
        </div>
      </details>
    ))}
  </div>
);
