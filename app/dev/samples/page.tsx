import { notFound } from "next/navigation";
import { SampleMaker } from "./maker";

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <SampleMaker />;
}
