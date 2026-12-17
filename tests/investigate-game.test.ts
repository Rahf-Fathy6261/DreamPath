import { describe, expect, it } from "vitest";
import { AI_THEME, CHIP_THEME, DATA_THEME } from "@/content/games/investigations";
import {
  accuse,
  canTest,
  createPractice,
  createRound,
  runTest,
  toggle,
  type InvestigateState,
  type InvestigateTheme,
} from "@/features/practice/investigate/engine";
import { SEEDS, seeded } from "./game-players";

const THEMES = { chips: CHIP_THEME, data: DATA_THEME, ai: AI_THEME };

const test = (theme: InvestigateTheme, state: InvestigateState, group: string[]) =>
  runTest(theme, group.reduce(toggle, { ...state, chosen: [], view: null }), () => 0.9);

describe("investigator rules", () => {
  it("shows a sign only when the cause is in the group", () => {
    const state = createPractice(CHIP_THEME);
    const [a, b, c] = state.suspects;
    expect(test(CHIP_THEME, state, [a, b]).history[0].signs).toEqual([]);
    expect(test(CHIP_THEME, state, [b, c])).toMatchObject({
      testsLeft: 2,
      history: [{ signs: [0] }],
    });
  });

  it("stops testing when the tests are used up, but not accusing", () => {
    let state = { ...createPractice(CHIP_THEME), testsLeft: 1 };
    state = toggle(test(CHIP_THEME, state, ["coat"]), "coat");
    expect(canTest(state)).toBe(false);
    expect(accuse(state, "coat")).toMatchObject({ mistakes: 1, status: "playing" });
    expect(accuse(state, "etch")).toMatchObject({ mistakes: 0, status: "won" });
  });

  it("needs both causes in the same test when they only work together", () => {
    const state = createRound(AI_THEME, 2, seeded(3));
    const [a, b] = state.cases[0].causes;
    expect(test(AI_THEME, state, [a]).history[0].signs).toEqual([]);
    expect(test(AI_THEME, state, [a, b]).history[0].signs).toEqual([0]);
    const chips = createRound(CHIP_THEME, 2, seeded(3));
    expect(test(CHIP_THEME, chips, chips.cases[0].causes).history[0].signs).toEqual([0, 1]);
  });

  it("is lost after three wrong names", () => {
    let state = createPractice(CHIP_THEME);
    for (const id of ["coat", "print", "wash"]) state = accuse(state, id);
    expect(state.status).toBe("lost");
  });
});

/* Imaginary students. They keep every explanation that fits the tests, as a careful person would. */
type Plan = (groups: string[][], suspects: string[]) => string[];

function play(theme: InvestigateTheme, round: number, seed: number, plan: Plan | null) {
  const random = seeded(seed);
  let state = createRound(theme, round, random);
  while (state.status === "playing") {
    const { suspects } = state;
    const now = state.cases[state.current];
    const together = theme.pair === "together" && round === 2;
    const all =
      round === 2
        ? suspects.flatMap((a) => suspects.filter((b) => b !== a).map((b) => [a, b]))
        : suspects.map((a) => [a]);
    const fits = all.filter(
      (guess) =>
        (!together || guess[0] < guess[1]) &&
        now.found.every((f) => guess.includes(f)) &&
        now.wrong.every((w) => !guess.includes(w)) &&
        state.history.every(({ tested, signs }) =>
          together
            ? guess.every((g) => tested.includes(g)) === signs.length > 0
            : guess.every((g, i) => tested.includes(g) === signs.includes(i))
        )
    );
    const group = plan?.(fits, suspects) ?? [];
    if (fits.length > 1 && group.length > 0 && state.testsLeft > 0) {
      state = runTest(theme, group.reduce(toggle, { ...state, chosen: [], view: null }), random);
    } else {
      const guess = fits[Math.floor(random() * fits.length)];
      state = accuse(
        state,
        guess.find((g) => !now.found.includes(g))!
      );
    }
  }
  return state;
}

/** The group that splits what is still possible most evenly, out of a few that come to mind. */
const halving =
  (theme: InvestigateTheme, round: number): Plan =>
  (fits, suspects) => {
    const together = theme.pair === "together" && round === 2;
    let best: string[] = [];
    let bestWorst = Infinity;
    for (let mask = 1; mask < 2 ** suspects.length; mask += 1) {
      const group = suspects.filter((_, i) => mask & (1 << i));
      const outcomes = new Map<string, number>();
      for (const guess of fits) {
        const hits = guess.map((g) => group.includes(g));
        const key = together ? String(hits.every(Boolean)) : hits.join();
        outcomes.set(key, (outcomes.get(key) ?? 0) + 1);
      }
      const worst = Math.max(...outcomes.values());
      if (worst < bestWorst) [best, bestWorst] = [group, worst];
    }
    return best;
  };

/** Tests one suspect after another. */
const oneByOne: Plan = (fits) => {
  const open = [...new Set(fits.flat())];
  return open.slice(0, 1);
};

describe.each(Object.entries(THEMES))("%s difficulty", (_, theme) => {
  const clean = (round: number, plan: Plan | null) =>
    SEEDS.filter((seed) => {
      const state = play(theme, round, seed, plan);
      return state.status === "won" && state.mistakes === 0;
    }).length / SEEDS.length;

  it.each([0, 1, 2])("can always be solved cleanly by halving, in round %i", (round) => {
    expect(clean(round, halving(theme, round))).toBe(1);
  });

  it("punishes guessing, and testing one at a time", () => {
    for (const round of [0, 1, 2]) {
      expect(clean(round, null)).toBeLessThan(0.15);
      expect(clean(round, oneByOne)).toBeLessThan(0.6);
    }
  });
});
