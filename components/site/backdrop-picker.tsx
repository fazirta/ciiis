"use client";

import { ChoiceGroup } from "@/components/ui/fields";
import { setBackdrop, useBackdrop } from "@/lib/backdrop";

const OPTIONS = [
  { id: "red", name: "Ganjil" },
  { id: "blue", name: "Genap" },
] as const;

export const BackdropPicker = ({ className }: { className?: string }) => (
  <ChoiceGroup
    label="Tahun lahir kamu ganjil atau genap?"
    choices={OPTIONS}
    value={useBackdrop()}
    onChange={setBackdrop}
    light
    className={className}
  />
);
