import type { InvestigateTheme } from "@/features/practice/investigate/engine";

/** The steps that turn a silicon wafer into chips. */
export const CHIP_THEME: InvestigateTheme = {
  suspects: ["coat", "print", "etch", "wash", "heat", "metal", "polish", "cut"],
  pair: "each",
  tests: [7, 9, 7],
};

/** The shops of one chain. */
export const DATA_THEME: InvestigateTheme = {
  suspects: ["bakery", "clothes", "books", "flowers", "games", "fish", "coffee", "toys"],
  pair: "each",
  tests: [7, 9, 7],
};

/** Things in a photo that a model may be looking at. */
export const AI_THEME: InvestigateTheme = {
  suspects: ["snow", "tree", "moon", "collar", "ball", "bowl", "fence", "flower"],
  pair: "together",
  tests: [7, 9, 13],
};
