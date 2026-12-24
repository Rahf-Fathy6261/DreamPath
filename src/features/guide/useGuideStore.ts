import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { clampStep, partStart } from "@/features/guide/steps";

/** new: never shown on this device. Kept on the device only, like the game lessons. */
export type GuideStatus = "new" | "running" | "paused" | "done";

interface GuideState {
  status: GuideStatus;
  step: number;
  start: () => void;
  go: (step: number) => void;
  pause: () => void;
  resume: () => void;
  finish: () => void;
}

export const useGuideStore = create<GuideState>()(
  persist(
    (set, get) => ({
      status: "new",
      step: 0,
      start: () => set({ status: "running", step: 0 }),
      go: (step) => set({ step: clampStep(step) }),
      pause: () => set({ status: "paused" }),
      resume: () => set({ status: "running", step: partStart(get().step) }),
      finish: () => set({ status: "done", step: 0 }),
    }),
    { name: "dreampath-guide", storage: createJSONStorage(() => localStorage) }
  )
);
