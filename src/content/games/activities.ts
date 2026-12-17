import type { GameActivity } from "@/features/practice/games/types";

/** Each game pays the same, and half of the skills go to what the work is about. */
const game = (
  id: string,
  careerId: string,
  en: string,
  ms: string,
  second: "communication" | "javascript"
): GameActivity => ({
  id,
  careerId,
  i18n: { en: { title: en }, ms: { title: ms } },
  xpReward: 115,
  skillImpacts: [
    { skillId: "problem-solving", xp: 45, competencyDelta: 10 },
    { skillId: second, xp: 35, competencyDelta: 7 },
  ],
});

export const SITE_GAME = game(
  "site-game-1",
  "construction-project-manager",
  "Tower Rush",
  "Menara Siap",
  "communication"
);

export const CYBER_GAME = game(
  "cyber-game-1",
  "cybersecurity-analyst",
  "Gatekeeper",
  "Penjaga Pintu",
  "javascript"
);

export const FINTECH_GAME = game(
  "fintech-game-1",
  "islamic-fintech-specialist",
  "Clean Money",
  "Wang Bersih",
  "communication"
);

export const CLOUD_GAME = game(
  "cloud-game-1",
  "software-cloud-engineer",
  "Stay Online",
  "Kekal Dalam Talian",
  "javascript"
);

export const LOGISTICS_GAME = game(
  "logistics-game-1",
  "supply-chain-logistics",
  "Full Shelves",
  "Rak Penuh",
  "communication"
);

export const ENERGY_GAME = game(
  "energy-game-1",
  "green-energy-engineer",
  "Lights On",
  "Lampu Menyala",
  "communication"
);

export const CHIP_GAME = game(
  "chip-game-1",
  "semiconductor-engineer",
  "Chip Detective",
  "Detektif Cip",
  "javascript"
);

export const DATA_GAME = game(
  "data-game-1",
  "data-analytics-bi",
  "Find the Drop",
  "Cari Punca Jatuh",
  "communication"
);

export const AI_GAME = game(
  "ai-game-1",
  "ai-data-scientist",
  "Fool the Machine",
  "Kelirukan Mesin",
  "javascript"
);
