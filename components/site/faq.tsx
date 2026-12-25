import { Plus } from "lucide-react";
import type { ReactNode } from "react";

export type Question = { question: string; answer: ReactNode };

export const Faq = ({ items }: { items: readonly Question[] }) => (
  <div className="border-t-2 border-ink">
    {items.map((item) => (
      <details key={item.question} name="faq" className="group border-b-2 border-ink">
        <summary className="flex list-none items-center gap-4 py-5 font-heading text-xl leading-tight font-extrabold tracking-tight md:text-2xl [&::-webkit-details-marker]:hidden">
          <span className="flex-1">{item.question}</span>
          <Plus className="size-7 shrink-0 stroke-3 transition-[rotate] duration-200 ease-exit group-open:rotate-45" />
        </summary>
        <div className="max-w-150 pb-6 text-[17px] text-charcoal [&_a]:font-bold [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4">
          {item.answer}
        </div>
      </details>
    ))}
  </div>
);
