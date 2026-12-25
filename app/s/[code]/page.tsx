import type { Metadata } from "next";
import { Suspense } from "react";
import { Duo } from "@/components/duo/duo-page";

export const metadata: Metadata = {
  title: "Kamu diajak foto bareng",
  description: "Buka link ini, foto 4 kali, nanti digabung jadi satu strip.",
  robots: { index: false },
  referrer: "no-referrer",
};

async function Content({ params }: Pick<PageProps<"/s/[code]">, "params">) {
  const { code } = await params;
  return <Duo code={code} />;
}

export default function Page({ params }: PageProps<"/s/[code]">) {
  return (
    <Suspense fallback={<main className="fixed inset-0 bg-gray" />}>
      <Content params={params} />
    </Suspense>
  );
}
