"use client";

import { TextField, Toggle } from "@/components/ui/fields";
import { FRAMES } from "@/lib/frames";
import { frameTexts } from "@/lib/design";
import { useSession } from "@/lib/session";

export function TextTab() {
  const design = useSession((s) => s.design);
  const update = useSession((s) => s.update);
  const id = design.frame;
  const value = id === "custom" ? {} : frameTexts(design, id);
  const custom = design.custom;
  return (
    <div className="grid gap-4">
      {id === "custom" ? (
        custom?.kind === "layout" ? (
          <>
            <TextField
              label="Judul"
              value={custom.title}
              maxLength={24}
              onChange={(e) => update({ custom: { ...custom, title: e.target.value } }, "title")}
            />
            <TextField
              label="Tulisan bawah"
              value={custom.footer}
              maxLength={40}
              onChange={(e) => update({ custom: { ...custom, footer: e.target.value } }, "footer")}
            />
          </>
        ) : null
      ) : (
        FRAMES[id].fields.map((f) => (
          <TextField
            key={id + f.id}
            label={f.label}
            value={(value as Record<string, string>)[f.id]}
            maxLength={f.max}
            autoComplete="off"
            onChange={(e) =>
              update(
                { texts: { ...design.texts, [id]: { ...value, [f.id]: e.target.value } } },
                `text-${id}-${f.id}`,
              )
            }
          />
        ))
      )}
      <div className="divide-y-2 divide-gray border-t-2 border-gray">
        <Toggle
          label="Logo ciiis"
          checked={design.watermark}
          onChange={(watermark) => update({ watermark })}
        />
        {design.photos.some((photo) => photo.scene) ? (
          <Toggle
            label="Properti"
            description="Gambar tambahan dari tema, misalnya balon chat"
            checked={design.showProps}
            onChange={(showProps) => update({ showProps })}
          />
        ) : null}
      </div>
    </div>
  );
}
