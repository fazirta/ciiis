"use client";

import { useSyncExternalStore } from "react";
import { Sheet } from "@/components/ui/sheet";
import { ChoiceGroup, Toggle } from "@/components/ui/fields";
import { COUNTDOWNS, useSettings, type Countdown } from "@/lib/settings";
import { indonesianVoice } from "@/lib/sound";

const subscribeVoices = (f: () => void) => {
  if (typeof speechSynthesis === "undefined") return () => {};
  speechSynthesis.addEventListener?.("voiceschanged", f);
  return () => speechSynthesis.removeEventListener?.("voiceschanged", f);
};
const useHasVoice = () =>
  useSyncExternalStore(
    subscribeVoices,
    () => indonesianVoice() !== null,
    () => false,
  );

export function CameraSettings({
  open,
  onClose,
  front,
  torch,
  onTorchChange,
  sceneToggle,
}: {
  open: boolean;
  onClose: () => void;
  front: boolean;
  torch: { available: boolean; on: boolean };
  onTorchChange: (b: boolean) => void;
  sceneToggle?: { active: boolean; onChange: (b: boolean) => void };
}) {
  const settings = useSettings();
  const hasVoice = useHasVoice();
  return (
    <Sheet open={open} onClose={onClose} title="Pengaturan kamera">
      <div className="flex items-center justify-between gap-4 pb-3">
        <span className="font-bold">Hitung mundur</span>
        <ChoiceGroup
          label="Hitung mundur"
          choices={COUNTDOWNS.map((d) => ({ id: String(d), name: `${d} dtk` }))}
          value={String(settings.countdown)}
          onChange={(d) => settings.update({ countdown: Number(d) as Countdown })}
        />
      </div>
      <div className="divide-y-2 divide-gray">
        <Toggle
          label="Foto otomatis"
          description="Tekan sekali, langsung foto semuanya"
          checked={settings.continuous}
          onChange={(continuous) => settings.update({ continuous })}
        />
        {sceneToggle ? (
          <Toggle
            label="Properti"
            description="Gambar tambahan di foto, misalnya lalat atau balon chat"
            checked={sceneToggle.active}
            onChange={sceneToggle.onChange}
          />
        ) : null}
        {hasVoice ? (
          <Toggle
            label="Suara arahan pose"
            description="Berguna kalau HP-nya ditaruh agak jauh"
            checked={settings.readAloud}
            onChange={(readAloud) => settings.update({ readAloud })}
          />
        ) : null}
        <Toggle
          label="Suara hitung mundur"
          checked={settings.sound}
          onChange={(sound) => settings.update({ sound })}
        />
        {front ? (
          <>
            <Toggle
              label="Flash layar"
              description="Layar jadi putih terang biar muka nggak gelap"
              checked={settings.screenLight}
              onChange={(screenLight) => settings.update({ screenLight })}
            />
            <Toggle
              label="Mirror"
              description="Matikan kalau tulisan di baju kelihatan kebalik"
              checked={settings.mirror}
              onChange={(mirror) => settings.update({ mirror })}
            />
          </>
        ) : torch.available ? (
          <Toggle label="Senter" checked={torch.on} onChange={onTorchChange} />
        ) : null}
      </div>
    </Sheet>
  );
}
