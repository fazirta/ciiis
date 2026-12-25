"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { DUO_THEMES, type DuoThemeId } from "@/lib/themes";
import { saveSide } from "@/lib/duo-side";
import { createDuo } from "@/lib/duo-client";
import { saveLink } from "@/lib/storage";
import { TakePart } from "./take-part";

export function CreateDuo() {
  const router = useRouter();
  const requested = useSearchParams().get("theme");
  const duoTheme = (requested && requested in DUO_THEMES ? requested : "kangen") as DuoThemeId;
  return (
    <TakePart
      duoTheme={duoTheme}
      side={0}
      partner={null}
      onClose={() => router.push("/sebelahan")}
      onSend={async (part, progress) => {
        const { code, key, expiresAt } = await createDuo(duoTheme, part, progress);
        const url = `/s/${code}#${key}`;
        saveSide(code, 0);
        await saveLink({
          key: code,
          kind: "duo",
          name: `Tema ${DUO_THEMES[duoTheme].name}`,
          url,
          createdAt: Date.now(),
          expiresAt,
        });
        router.push(url);
      }}
    />
  );
}
