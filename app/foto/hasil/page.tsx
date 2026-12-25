import type { Metadata } from "next";
import { Suspense } from "react";
import { Editor } from "@/components/editor/editor";

export const metadata: Metadata = { title: "Edit foto", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<main className="fixed inset-0 bg-gray" />}>
      <Editor />
    </Suspense>
  );
}
