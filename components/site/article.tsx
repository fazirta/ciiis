import type { ReactNode } from "react";
import { CONTACT_EMAIL } from "@/lib/site";
import { Footer } from "./footer";
import { Header } from "./header";

export type Section = { id: string; title: string; content: ReactNode };

export const Contact = ({ before, after = "." }: { before: string; after?: string }) =>
  CONTACT_EMAIL ? (
    <p>
      {before} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      {after}
    </p>
  ) : null;

export function Article({
  title,
  intro,
  date,
  sections,
  children,
}: {
  title: string;
  intro: ReactNode;
  date: string;
  sections: readonly Section[];
  children?: ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-360 px-5 pt-8 pb-20 md:px-10 md:pt-14 md:pb-34">
        <h1 className="max-w-[8em] text-[14vw] md:text-[min(7vw,104px)]">{title}</h1>
        <div className="mt-6 max-w-170 text-lg leading-snug md:mt-8 md:text-[22px]">{intro}</div>
        <p className="mt-4 text-[15px] text-charcoal">Terakhir diubah {date}</p>
        {children}
        <div className="mt-14 md:mt-20">
          {sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              className="grid gap-x-12 gap-y-4 border-t-2 border-ink py-8 last:border-b-2 md:grid-cols-[1fr_1.5fr] md:py-12"
            >
              <h2 className="text-[30px] md:text-[44px]">{s.title}</h2>
              <div className="max-w-160 space-y-4 text-[17px] md:pt-1.5 [&_a]:font-bold [&_a]:underline [&_a]:underline-offset-4">
                {s.content}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
