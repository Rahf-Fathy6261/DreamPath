import type { Gesture, Look, Mood } from "@/features/practice/games/Person";

export interface PatientLook {
  look: Look;
  gesture: Gesture;
  mood: Mood;
  hopping?: true;
}

/** How each patient in night-shift.ts looks. A calm face can hide a serious illness. */
export const PATIENT_LOOKS: Record<string, PatientLook> = {
  heart: { look: { skin: 4, hair: "short", grey: true, cloth: 1 }, gesture: "chest", mood: "fine" },
  asthma: { look: { skin: 2, hair: "hijab", cloth: 5 }, gesture: "chest", mood: "weak" },
  sepsis: {
    look: { skin: 1, hair: "bun", grey: true, cloth: 3, glasses: true },
    gesture: "rest",
    mood: "weak",
  },
  bleed: { look: { skin: 2, hair: "short", cloth: 6 }, gesture: "belly", mood: "fine" },
  allergy: { look: { skin: 4, hair: "long", cloth: 4 }, gesture: "throat", mood: "worried" },
  clot: { look: { skin: 1, hair: "long", cloth: 2 }, gesture: "holdLeg", mood: "fine" },
  appendix: { look: { skin: 1, hair: "short", cloth: 4 }, gesture: "belly", mood: "weak" },
  heatstroke: { look: { skin: 3, hair: "cap", cloth: 2 }, gesture: "head", mood: "weak" },
  vomiting: { look: { skin: 2, hair: "hijab", cloth: 3 }, gesture: "belly", mood: "weak" },
  arm: { look: { skin: 1, hair: "short", cloth: 6 }, gesture: "holdArm", mood: "pain" },
  sugar: {
    look: { skin: 3, hair: "songkok", cloth: 5, glasses: true },
    gesture: "shiver",
    mood: "weak",
  },
  cut: { look: { skin: 1, hair: "bun", cloth: 1 }, gesture: "holdArm", mood: "worried" },
  kidney: { look: { skin: 2, hair: "hijab", cloth: 2 }, gesture: "back", mood: "pain" },
  burn: { look: { skin: 2, hair: "short", cloth: 4 }, gesture: "holdArm", mood: "pain" },
  concussion: { look: { skin: 4, hair: "curly", cloth: 5 }, gesture: "head", mood: "fine" },
  dengue: {
    look: { skin: 1, hair: "bald", grey: true, cloth: 1, spots: true },
    gesture: "head",
    mood: "weak",
  },
  chickenpox: {
    look: { skin: 1, hair: "short", cloth: 2, spots: true },
    gesture: "holdArm",
    mood: "annoyed",
  },
  flu: { look: { skin: 2, hair: "hijab", cloth: 6 }, gesture: "cough", mood: "weak" },
  measles: {
    look: { skin: 3, hair: "short", cloth: 3, spots: true },
    gesture: "head",
    mood: "weak",
  },
  whooping: { look: { skin: 2, hair: "long", cloth: 4 }, gesture: "cough", mood: "worried" },
  wrist: {
    look: { skin: 1, hair: "short", cloth: 6, glasses: true },
    gesture: "wave",
    mood: "annoyed",
  },
  toe: {
    look: { skin: 2, hair: "curly", cloth: 4 },
    gesture: "holdLeg",
    mood: "annoyed",
    hopping: true,
  },
  refill: { look: { skin: 3, hair: "hijab", cloth: 1 }, gesture: "finger", mood: "annoyed" },
  ankle: { look: { skin: 4, hair: "short", cloth: 2 }, gesture: "holdLeg", mood: "annoyed" },
  bite: { look: { skin: 2, hair: "long", cloth: 5 }, gesture: "holdArm", mood: "annoyed" },
  splinter: { look: { skin: 1, hair: "cap", cloth: 1 }, gesture: "finger", mood: "annoyed" },
  sunburn: { look: { skin: 1, hair: "bun", cloth: 3 }, gesture: "wave", mood: "annoyed" },
  hiccups: { look: { skin: 3, hair: "bald", cloth: 6 }, gesture: "throat", mood: "annoyed" },
  crash: { look: { skin: 2, hair: "short", cloth: 1 }, gesture: "rest", mood: "weak" },
  collapse: {
    look: { skin: 3, hair: "bald", grey: true, cloth: 2 },
    gesture: "rest",
    mood: "weak",
  },
  smoke: { look: { skin: 3, hair: "curly", cloth: 4 }, gesture: "cough", mood: "weak" },
  river: { look: { skin: 1, hair: "short", cloth: 5 }, gesture: "shiver", mood: "weak" },
};
