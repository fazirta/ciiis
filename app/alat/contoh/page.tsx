import { notFound } from "next/navigation";
import { Pembuat } from "./pembuat";

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Pembuat />;
}
