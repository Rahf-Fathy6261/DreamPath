import { describe, expect, it } from "vitest";
import { CYBER_THEME } from "@/content/games/cybersecurity";
import { FINTECH_THEME } from "@/content/games/islamic-fintech";
import {
  badPart,
  canDrop,
  createPractice,
  createRound,
  drop,
  step,
  type InspectState,
} from "@/features/practice/inspect/engine";
import { SEEDS, playRound, seeded, summarize } from "./game-players";

const THEMES = { cybersecurity: CYBER_THEME, fintech: FINTECH_THEME };
const visitor = { kind: "visitor" as const };
const flag = { kind: "flag" as const };
const scan = { kind: "scan" as const };
const gate = { kind: "gate" as const };
const part = (id: string) => ({ kind: "part" as const, id });

describe("inspector rules", () => {
  it("needs the real reason to stop somebody", () => {
    const state = createPractice(CYBER_THEME);
    const bad = badPart(state.queue[0])!.id;
    const fine = state.queue[0].parts.find((p) => p.id !== bad)!.id;
    expect(drop(state, flag, part(fine))).toMatchObject({ results: [], mistakes: 0 });
    expect(drop(state, flag, part(bad)).results[0].outcome).toBe("stopped");
    expect(drop(state, visitor, gate)).toMatchObject({ mistakes: 1, safety: 2 });
  });

  it("costs trust to turn an honest person away", () => {
    let state = createPractice(CYBER_THEME);
    state = drop(state, flag, part(badPart(state.queue[0])!.id));
    expect(drop(state, flag, part("file"))).toMatchObject({ mistakes: 1, trust: 2 });
    expect(drop(state, visitor, gate)).toMatchObject({ mistakes: 0, status: "won" });
  });

  it("opens a sealed part with a scan, and nothing else while it runs", () => {
    let state = createRound(CYBER_THEME, 2, seeded(5));
    while (!state.queue[0].parts.some((p) => p.sealed)) {
      const bad = badPart(state.queue[0]);
      state = bad ? drop(state, flag, part(bad.id)) : drop(state, visitor, gate);
      state = step(step(state, 2), 2);
    }
    state = drop(state, scan, part("locked"));
    expect(state.scans).toBe(2);
    expect(canDrop(state, visitor, gate)).toBe(false);
    for (let i = 0; i < 25; i += 1) state = step(state, 0.2);
    expect(state.queue[0].parts.some((p) => p.sealed)).toBe(false);
  });

  it("never gives one visitor two broken rules, and breaks every rule", () => {
    for (const theme of Object.values(THEMES)) {
      for (const seed of SEEDS) {
        const state = createRound(theme, 1, seeded(seed));
        const all = [...state.queue, ...state.upcoming.map((u) => u.visitor)];
        const broken = all.map((v) => v.parts.filter((p) => p.bad));
        expect(Math.max(...broken.map((b) => b.length))).toBe(1);
        expect(new Set(broken.flat().map((p) => p.id)).size).toBe(theme.rules[1].length);
      }
    }
  });
});

/* Imaginary students. They cannot see inside a sealed part. */
type Player = (state: InspectState) => InspectState;

const careful: Player = (state) => {
  const front = state.queue[0];
  if (!front) return state;
  const seen = front.parts.find((p) => p.bad && !p.sealed);
  if (seen) return drop(state, flag, part(seen.id));
  const sealed = front.parts.find((p) => p.sealed);
  if (sealed && !front.known && state.scans > 0) return drop(state, scan, part(sealed.id));
  return drop(state, visitor, gate);
};
const letsAllIn: Player = (state) => drop(state, visitor, gate);
const blocksSealed: Player = (state) => {
  const sealed = state.queue[0]?.parts.find((p) => p.sealed);
  return sealed ? drop(state, flag, part(sealed.id)) : careful(state);
};

describe.each(Object.entries(THEMES))("%s difficulty", (_, theme) => {
  const play = (round: number, player: Player, pace: number) =>
    summarize(
      SEEDS.map((seed) => playRound(createRound(theme, round, seeded(seed)), step, player, pace))
    );

  it.each([0, 1, 2])("lets a careful student finish round %i cleanly", (round) => {
    expect(play(round, careful, 6).clean).toBe(1);
  });

  it("puts pressure on a slow student in the last round only", () => {
    expect(play(0, careful, 11).won).toBe(1);
    expect(play(2, careful, 11).clean).toBeLessThan(0.5);
  });

  it("is lost by waving everyone through, or doing nothing", () => {
    for (const round of [0, 1, 2]) {
      expect(play(round, letsAllIn, 4).won).toBe(0);
      expect(play(round, (s) => s, 4).won).toBe(0);
    }
  });

  it("makes blocking every sealed file a mistake", () => {
    expect(play(2, blocksSealed, 6).clean).toBe(0);
  });

  it("takes about 4 to 8 minutes", () => {
    const minutes = [0, 1, 2].reduce((sum, r) => sum + play(r, careful, 8).seconds, 0) / 60;
    expect(minutes).toBeGreaterThan(4);
    expect(minutes).toBeLessThan(8);
  });
});
