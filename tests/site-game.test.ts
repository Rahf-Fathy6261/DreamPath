import { describe, expect, it } from "vitest";
import {
  ROUNDS,
  canDrop,
  canWork,
  createPractice,
  createRound,
  danger,
  drop,
  isOutdoor,
  isRaining,
  nextRain,
  stageOf,
  step,
  teamAt,
  type SiteState,
  type Target,
} from "@/features/practice/site/engine";
import { SEEDS, playRound, seeded, summarize } from "./game-players";

const run = (state: SiteState, seconds: number) => {
  for (let t = 0; t < seconds; t += 0.2) state = step(state, 0.2);
  return state;
};
const team = (id: number) => ({ kind: "team" as const, id });
const work = (floor: number): Target => ({ kind: "work", floor });
const quiet = (round: number): SiteState => ({ ...createRound(round, seeded(1)), upcoming: [] });

describe("construction site rules", () => {
  it("builds a floor in order, and a frame waits for the concrete below", () => {
    let state = quiet(0);
    expect(canWork(state, 1)).toBe(false);
    state = run(drop(state, team(0), work(0)), 11.4);
    expect(stageOf(state.floors[0])).toBe("concrete");
    expect(state.teams[0]).toBeNull();
    state = run(drop(state, team(0), work(0)), 9.4);
    expect(canWork(state, 1)).toBe(true);
  });

  it("closes the site when a real problem is ignored, but a client can wait", () => {
    const withProblem = (kind: "wire" | "client"): SiteState => ({
      ...quiet(0),
      upcoming: [[0.1, kind]],
    });
    expect(run(withProblem("wire"), 21)).toMatchObject({ accidents: 1, mistakes: 1 });
    expect(run(withProblem("client"), 30)).toMatchObject({ accidents: 0, mistakes: 0 });
  });

  it("stops outdoor work in the rain", () => {
    let state = run(quiet(1), 22);
    state = run(drop(state, team(0), work(0)), 6);
    expect(isRaining(state)).toBe(true);
    expect(state).toMatchObject({ mistakes: 1, teams: [null, null, null] });
    expect(canDrop(state, team(0), work(0))).toBe(false);
  });

  it("rushes work, but leaves a problem behind", () => {
    let state = drop(quiet(2), team(0), work(0));
    expect(canDrop(state, { kind: "rush" }, work(1))).toBe(false);
    state = run(drop(state, { kind: "rush" }, work(0)), 5.4);
    expect(state.floors[0].done).toBe(1);
    expect(state.problems).toMatchObject([{ fromRush: true, floor: 0 }]);
  });

  it("starts the lesson with one floor and one problem", () => {
    expect(createPractice().problems).toHaveLength(1);
  });
});

/* Imaginary students. They see only what the screen shows. */
type Player = (state: SiteState) => SiteState;

const build = (state: SiteState, id: number, careful: boolean): SiteState => {
  const open = state.floors
    .map((floor, i) => ({ i, stage: stageOf(floor) }))
    .filter(({ i }) => canWork(state, i) && teamAt(state, { kind: "work", floor: i }) < 0)
    .filter(({ stage }) => {
      if (!isOutdoor(stage!)) return true;
      const rain = nextRain(state);
      return !isRaining(state) && (!careful || rain === null || rain > 11);
    })
    // The frame and concrete hold up every floor above, so they come first.
    .sort((a, b) => Number(!isOutdoor(a.stage!)) - Number(!isOutdoor(b.stage!)));
  return open.length > 0 ? drop(state, team(id), work(open[0].i)) : state;
};

const plays =
  (rushes: boolean): Player =>
  (state) => {
    const open = state.problems
      .filter((p) => p.kind !== "client" && teamAt(state, { kind: "problem", key: p.key }) < 0)
      .sort((a, b) => danger(b) - danger(a));
    const free = state.teams.findIndex((at) => at === null);
    if (open.length > 0 && danger(open[0]) > 0.25) {
      const id = free >= 0 ? free : state.teams.findIndex((at) => at?.kind === "work");
      if (id >= 0) return drop(state, team(id), { kind: "problem", key: open[0].key });
    }
    // The structure holds everything up, so that is the work worth rushing.
    if (rushes && ROUNDS[state.round].rush && state.problems.length < 2) {
      const floor = state.floors.findIndex(
        (f, i) =>
          teamAt(state, { kind: "work", floor: i }) >= 0 && !f.rushed && isOutdoor(stageOf(f)!)
      );
      if (floor >= 0) return drop(state, { kind: "rush" }, work(floor));
    }
    return free >= 0 ? build(state, free, true) : state;
  };

/** Only builds, and never looks at problems or the weather. */
const onlyBuilds: Player = (state) => {
  const free = state.teams.findIndex((at) => at === null);
  return free >= 0 ? build(state, free, false) : state;
};

const careful = plays(true);
/** Never rushes, even when the deadline is near. */
const neverRushes = plays(false);

/** Does whatever the client asks first. */
const pleaser: Player = (state) => {
  const client = state.problems.find(
    (p) => p.kind === "client" && teamAt(state, { kind: "problem", key: p.key }) < 0
  );
  const free = state.teams.findIndex((at) => at === null);
  if (client && free >= 0) return drop(state, team(free), { kind: "problem", key: client.key });
  return onlyBuilds(state);
};

const play = (round: number, player: Player, pace: number) =>
  summarize(SEEDS.map((seed) => playRound(createRound(round, seeded(seed)), step, player, pace)));

describe("construction site difficulty", () => {
  it.each([0, 1, 2])("lets a careful student finish round %i", (round) => {
    expect(play(round, careful, 2).won).toBeGreaterThanOrEqual(0.85);
  });

  it("punishes ignoring problems and pleasing the client", () => {
    for (const round of [0, 1, 2]) expect(play(round, onlyBuilds, 2).clean).toBe(0);
    expect(play(2, pleaser, 2).won).toBeLessThan(0.2);
  });

  it("makes the last round need some rushing", () => {
    expect(play(2, neverRushes, 3.5).won).toBeLessThan(0.2);
  });

  it("is lost by a student who does nothing", () => {
    for (const round of [0, 1, 2]) expect(play(round, (s) => s, 2).won).toBe(0);
  });

  it("gives a slower student a fair chance", () => {
    for (const round of [0, 1, 2])
      expect(play(round, careful, 3.5).won).toBeGreaterThanOrEqual(0.5);
  });
});
