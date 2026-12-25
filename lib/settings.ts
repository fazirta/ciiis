import { create } from "zustand";
import { persist } from "zustand/middleware";

export const COUNTDOWNS = [3, 5, 10] as const;
export type Countdown = (typeof COUNTDOWNS)[number];

type Settings = {
  countdown: Countdown;
  continuous: boolean;
  sound: boolean;
  readAloud: boolean;
  mirror: boolean;
  screenLight: boolean;
  cameraAllowed: boolean;
  update: (p: Partial<Omit<Settings, "update">>) => void;
};

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      countdown: 3,
      continuous: true,
      sound: true,
      readAloud: false,
      mirror: true,
      screenLight: false,
      cameraAllowed: false,
      update: (p) => set(p),
    }),
    { name: "ciiis-settings", version: 1, skipHydration: true },
  ),
);
