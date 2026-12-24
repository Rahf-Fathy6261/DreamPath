/** Dreamy's first-visit guide: the steps, in order, and the pure rules for moving through them. */

export type GuideStepId =
  "welcome" | "career" | "explore" | "practice" | "leaderboard" | "profile" | "settings" | "finish";

export type GuideMood = "idle" | "happy" | "thinking" | "surprised" | "wink";

export interface GuideStep {
  id: GuideStepId;
  /** 0 Get started, 1 Practise, 2 Make it yours. Short parts are finished far more often. */
  part: 0 | 1 | 2;
  route: string;
  /** CSS selectors lit up in turn. None: Dreamy talks in the middle of the screen. */
  targets: string[];
  mood: GuideMood;
}

export const GUIDE_STEPS: readonly GuideStep[] = [
  { id: "welcome", part: 0, route: "/", targets: [], mood: "happy" },
  { id: "career", part: 0, route: "/", targets: ['[data-purpose="hero-banner"]'], mood: "happy" },
  {
    id: "explore",
    part: 0,
    route: "/paths",
    targets: ['[data-guide="careers"] > li:first-child'],
    mood: "idle",
  },
  {
    id: "practice",
    part: 1,
    route: "/modes",
    targets: [
      '[data-guide="practice-study"]',
      '[data-guide="practice-quiz"]',
      '[data-guide="practice-scenario"]',
    ],
    mood: "thinking",
  },
  {
    id: "leaderboard",
    part: 1,
    route: "/leaderboard",
    targets: ['[data-guide="leaderboard"]'],
    mood: "surprised",
  },
  { id: "profile", part: 2, route: "/profile", targets: ['[data-guide="skills"]'], mood: "happy" },
  {
    id: "settings",
    part: 2,
    route: "/settings",
    targets: ['[data-guide="settings"]', '[data-guide="settings-dreamy"]'],
    mood: "wink",
  },
  { id: "finish", part: 2, route: "/", targets: [], mood: "happy" },
];

export const LAST_STEP = GUIDE_STEPS.length - 1;

/** Keeps a step number inside the guide. */
export function clampStep(step: number): number {
  return Math.min(LAST_STEP, Math.max(0, Math.round(step)));
}

/** The first step of the part a step belongs to, where a paused guide picks up again. */
export function partStart(step: number): number {
  const part = GUIDE_STEPS[clampStep(step)].part;
  return GUIDE_STEPS.findIndex((s) => s.part === part);
}

/** Where the student is inside the current part, for "2 of 3" and the progress dots. */
export function partProgress(step: number): { part: number; index: number; total: number } {
  const { part } = GUIDE_STEPS[clampStep(step)];
  const start = partStart(step);
  const total = GUIDE_STEPS.filter((s) => s.part === part).length;
  return { part, index: clampStep(step) - start, total };
}
