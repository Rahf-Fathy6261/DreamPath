import type { ComponentType, ReactNode } from "react";
import type { ContentSkillId, Locale } from "@/content/schemas";

/** What every game's state has in common. Each game adds its own fields. */
export interface GameState {
  round: number;
  status: "playing" | "won" | "lost";
  mistakes: number;
  /** The latest thing worth telling the student. The id changes each time. */
  event: { id: number } | null;
}

/** A game as an activity: XP is paid once, under this id, like any other simulation. */
export interface GameActivity {
  id: string;
  careerId: string;
  i18n: Record<Locale, { title: string }>;
  /** Paid for finishing all rounds, whatever the stars. Includes the skill XP below. */
  xpReward: number;
  skillImpacts: { skillId: ContentSkillId; xp: number; competencyDelta: number }[];
}

export interface GameCopy {
  subtitle: string;
  intro: string;
  length: string;
  /** One rule for each round, in one or two short sentences. */
  briefings: { rule: string; text: string }[];
  lost: { title: string; text: string };
  resultsIntro: string;
  end: { title: string; verdicts: Record<1 | 2 | 3, string> };
}

/** One thing Dreamy teaches. Parts of the board are named with data-coach. */
export interface CoachStep<S> {
  say: Record<Locale, string>;
  /** The parts that stay lit. Everything else dims and cannot be used. */
  focus: string[];
  /** Where the moving hand drags from and to. With one name it taps. */
  hand?: [from: string, to?: string];
  /** Done once this is true. Without it, the student presses a button. */
  until?: (state: S) => boolean;
  /** Lets the clock run, to show something happening. */
  runs?: boolean;
}

export interface RoundResult {
  key: string;
  picture: ReactNode;
  name: string;
  /** What happened, in a few words. */
  note: string;
  /** Why, in one line. */
  why: string;
  ok: boolean;
}

export interface BoardProps<S> {
  game: S;
  locale: Locale;
  /** Relaxed mode, with the clock stopped until the student moves or waits. */
  stopped: boolean;
  change: (move: (state: S) => S) => void;
  onWait: () => void;
}

export interface GameKit<S extends GameState> {
  activity: GameActivity;
  copy: Record<Locale, GameCopy>;
  /** The picture on the introduction card. */
  Cover: ComponentType;
  Board: ComponentType<BoardProps<S>>;
  create: (round: number, seen: string[]) => S;
  /** Ids already used, so the next round brings something new. */
  seen: (state: S) => string[];
  /** How much of the round is done, from 0 to 1. */
  progress: (state: S) => number;
  clock?: (state: S) => string;
  /** Only for games with a clock. */
  step?: (state: S, seconds: number) => S;
  /** Relaxed mode stops the clock while this is true. */
  idle?: (state: S) => boolean;
  results: (state: S, locale: Locale) => RoundResult[];
  practice: { create: () => S; steps: CoachStep<S>[] };
  /** Shown once, at the start of a round that adds something new. */
  demos?: Record<number, CoachStep<S>[]>;
}

export const ROUND_COUNT = 3;

/** Stars for the whole game. A failed attempt at a round keeps its mistakes. */
export function gameStars(mistakes: number): 1 | 2 | 3 {
  if (mistakes <= 1) return 3;
  return mistakes <= 4 ? 2 : 1;
}

/** Picks one at random, preferring ones the student has not met. */
export function pickFresh<T extends { id: string }>(
  pool: T[],
  seen: Iterable<string>,
  random: () => number
): T {
  const met = new Set(seen);
  const fresh = pool.filter((item) => !met.has(item.id));
  const from = fresh.length > 0 ? fresh : pool;
  return from[Math.floor(random() * from.length)];
}

export function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
