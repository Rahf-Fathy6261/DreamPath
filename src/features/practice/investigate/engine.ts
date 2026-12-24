import { shuffle } from "@/features/practice/games/types";

/** Find the cause with only a few tests. Each test covers a whole group, so halving wins. */

export interface InvestigateTheme {
  /** Everything that could be the cause. */
  suspects: string[];
  /**
   * Round 3 has two causes. "each": both show up on their own, with different signs.
   * "together": there is only a sign when both are in the same test.
   */
  pair: "each" | "together";
  /** Tests for a whole round, shared between its cases. */
  tests: [number, number, number];
}

export interface Test {
  tested: string[];
  /** The signs that showed up: 0, 1 or both. Empty means nothing is wrong in this group. */
  signs: number[];
  /** Something that looks odd but means nothing. */
  noise: boolean;
  /** Keeps a drawing the same each time it is shown. */
  seed: number;
}

export interface Case {
  causes: string[];
  found: string[];
  wrong: string[];
  testsUsed: number;
}

export type EventKind = "tested" | "right" | "wrong" | "solved" | "noTests";

export interface InvestigateState {
  round: number;
  status: "playing" | "won" | "lost";
  suspects: string[];
  cases: Case[];
  /** The case being worked on. */
  current: number;
  chosen: string[];
  testsLeft: number;
  history: Test[];
  /** The test on show, or null while a new one is being prepared. */
  view: number | null;
  mistakes: number;
  event: { id: number; kind: EventKind; name?: string } | null;
}

export type Held = { kind: "accuse" };
export type Target = Held | { kind: "suspect"; id: string };

export const LIVES = 3;
const CASES = [2, 3, 2];
const NOISE_SHARE = 0.45;

const emptyCase = (causes: string[]): Case => ({ causes, found: [], wrong: [], testsUsed: 0 });

export function createRound(
  theme: InvestigateTheme,
  round: number,
  random: () => number = Math.random
): InvestigateState {
  const size = round === 2 ? 2 : 1;
  const pool = shuffle(theme.suspects, random);
  return {
    round,
    status: "playing",
    suspects: theme.suspects,
    // Cut from one shuffled list, so no two cases in a round share a cause.
    cases: Array.from({ length: CASES[round] }, (_, i) =>
      emptyCase(pool.slice(i * size, (i + 1) * size))
    ),
    current: 0,
    chosen: [],
    testsLeft: theme.tests[round],
    history: [],
    view: null,
    mistakes: 0,
    event: null,
  };
}

/** Four suspects for Dreamy's lesson. The third one did it. */
export function createPractice(theme: InvestigateTheme): InvestigateState {
  const suspects = theme.suspects.slice(0, 4);
  return {
    ...createRound(theme, 0, () => 0),
    suspects,
    cases: [emptyCase([suspects[2]])],
    testsLeft: 3,
  };
}

export const shareDone = (state: InvestigateState) =>
  state.status === "won" ? 1 : state.current / state.cases.length;

const withEvent = (state: InvestigateState, kind: EventKind, name?: string): InvestigateState => ({
  ...state,
  event: { id: (state.event?.id ?? 0) + 1, kind, name },
});

export function toggle(state: InvestigateState, id: string): InvestigateState {
  if (state.status !== "playing") return state;
  const chosen = state.chosen.includes(id)
    ? state.chosen.filter((c) => c !== id)
    : [...state.chosen, id];
  return { ...state, chosen, view: null };
}

/** Shows an old test again, with its group, so the next one can start from there. */
export function review(state: InvestigateState, index: number): InvestigateState {
  return { ...state, view: index, chosen: state.history[index].tested };
}

export const canTest = (state: InvestigateState) =>
  state.status === "playing" &&
  state.testsLeft > 0 &&
  state.chosen.length > 0 &&
  state.view === null;

export function runTest(
  theme: InvestigateTheme,
  state: InvestigateState,
  random: () => number = Math.random
): InvestigateState {
  if (!canTest(state)) return state;
  const { causes } = state.cases[state.current];
  const hit = causes.flatMap((cause, sign) => (state.chosen.includes(cause) ? [sign] : []));
  const together = theme.pair === "together" && causes.length > 1;
  const signs = !together ? hit : hit.length === causes.length ? [0] : [];
  const test: Test = {
    tested: state.suspects.filter((s) => state.chosen.includes(s)),
    signs,
    noise: state.round > 0 && random() < NOISE_SHARE,
    seed: Math.floor(random() * 1000),
  };
  return withEvent(
    {
      ...state,
      chosen: [],
      testsLeft: state.testsLeft - 1,
      history: [...state.history, test],
      view: state.history.length,
      cases: state.cases.map((c, i) =>
        i === state.current ? { ...c, testsUsed: c.testsUsed + 1 } : c
      ),
    },
    state.testsLeft === 1 ? "noTests" : "tested"
  );
}

export function canDrop(state: InvestigateState, held: Held, target: Target): boolean {
  if (state.status !== "playing" || target.kind !== "suspect") return false;
  const { found, wrong } = state.cases[state.current];
  return !found.includes(target.id) && !wrong.includes(target.id);
}

/** Names a cause. A wrong name is a mistake. */
export function accuse(state: InvestigateState, id: string): InvestigateState {
  if (!canDrop(state, { kind: "accuse" }, { kind: "suspect", id })) return state;
  const now = state.cases[state.current];
  const right = now.causes.includes(id);
  const next: Case = right
    ? { ...now, found: [...now.found, id] }
    : { ...now, wrong: [...now.wrong, id] };
  const cases = state.cases.map((c, i) => (i === state.current ? next : c));
  if (!right) {
    const mistakes = state.mistakes + 1;
    return withEvent(
      { ...state, cases, mistakes, status: mistakes >= LIVES ? "lost" : "playing" },
      "wrong",
      id
    );
  }
  if (next.found.length < next.causes.length) return withEvent({ ...state, cases }, "right", id);
  if (state.current === state.cases.length - 1)
    return withEvent({ ...state, cases, status: "won" }, "solved", id);
  return withEvent(
    { ...state, cases, current: state.current + 1, chosen: [], history: [], view: null },
    "solved",
    id
  );
}
