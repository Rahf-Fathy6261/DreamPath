import { PEOPLE } from "@/content/games/people";
import type { Look } from "@/features/practice/games/Person";
import type { InspectTheme } from "@/features/practice/inspect/engine";

export type Business = "cafe" | "farm" | "books" | "clothes" | "repair" | "casino" | "bar";
export type Deal = "share" | "resale" | "lease" | "interest" | "lateInterest";

export type FintechView =
  | { kind: "business"; business: Business }
  | { kind: "deal"; deal: Deal; percent: number }
  | { kind: "id"; photo: Look }
  | { kind: "money"; split: boolean };

const pick = <T>(items: readonly T[], random: () => number) =>
  items[Math.floor(random() * items.length)];

/** The same person on another day: clothes and glasses change, the face does not. */
const otherDay = (look: Look, random: () => number): Look => ({
  ...look,
  cloth: pick([1, 2, 3, 4, 5, 6] as const, random),
  glasses: random() < 0.4 || undefined,
});

/** Simplified for students. The Shariah rules need a review by somebody who works with them. */
export const FINTECH_THEME: InspectTheme = {
  people: PEOPLE,
  wordCount: 6,
  rules: [
    ["business", "deal"],
    ["business", "deal", "id"],
    ["business", "deal", "id", "money"],
  ],
  makePart: (id, bad, visitor, random): FintechView => {
    if (id === "business") {
      const business = bad
        ? pick(["casino", "bar"] as const, random)
        : pick(["cafe", "farm", "books", "clothes", "repair"] as const, random);
      return { kind: "business", business };
    }
    if (id === "deal") {
      const deal = bad
        ? pick(["interest", "lateInterest"] as const, random)
        : pick(["share", "resale", "lease"] as const, random);
      return { kind: "deal", deal, percent: pick([5, 8, 10, 20, 30], random) };
    }
    if (id === "id") {
      const others = PEOPLE.filter((p) => p.look.hair !== visitor.look.hair);
      const look = bad ? pick(others, random).look : visitor.look;
      return { kind: "id", photo: otherDay(look, random) };
    }
    return { kind: "money", split: bad };
  },
};
