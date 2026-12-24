/** Building a tower: a few teams, a deadline, and problems that get worse while they wait. */

export const STAGES = ["frame", "concrete", "inside"] as const;
export type Stage = (typeof STAGES)[number];
/** Only work inside the building can go on in the rain. */
export const isOutdoor = (stage: Stage) => stage !== "inside";

export type ProblemKind = "gas" | "crack" | "scaffold" | "wire" | "client";
/** Seconds until it becomes an accident, and seconds of work to fix. A client can always wait. */
const PROBLEMS: Record<ProblemKind, { fuse: number; fix: number }> = {
  gas: { fuse: 15, fix: 4 },
  crack: { fuse: 22, fix: 6 },
  wire: { fuse: 19, fix: 4 },
  scaffold: { fuse: 28, fix: 5 },
  client: { fuse: Infinity, fix: 8 },
};

const WORK_SECONDS: Record<Stage, number> = { frame: 11, concrete: 9, inside: 12 };
/** A rushed job takes a third of the time. */
const RUSH_SPEED = 3;
const CLOSED_SECONDS = 7;
const CLIENT_STAYS_SECONDS = 22;
const SLIP_SECONDS = 2.5;
export const RAIN_WARNING_SECONDS = 8;
/** The third accident ends the round. */
const MAX_ACCIDENTS = 3;

interface RoundPlan {
  floors: number;
  /** Bigger floors take longer. */
  size: number;
  deadline: number;
  rain: [from: number, to: number][];
  rush: boolean;
  problems: [at: number, kind: ProblemKind][];
}

/** Round 1 teaches, round 2 adds rain, round 3 is too short without rushing some of the work. */
export const ROUNDS: RoundPlan[] = [
  {
    floors: 4,
    size: 1,
    deadline: 125,
    rain: [],
    rush: false,
    problems: [
      [12, "scaffold"],
      [26, "client"],
      [34, "gas"],
      [50, "crack"],
      [66, "wire"],
      [72, "client"],
    ],
  },
  {
    floors: 4,
    size: 1,
    deadline: 155,
    rain: [
      [24, 38],
      [68, 80],
    ],
    rush: false,
    problems: [
      [8, "wire"],
      [20, "client"],
      [28, "crack"],
      [46, "scaffold"],
      [52, "gas"],
      [60, "wire"],
      [74, "crack"],
      [84, "client"],
      [90, "wire"],
      [104, "scaffold"],
    ],
  },
  {
    floors: 4,
    size: 1.4,
    deadline: 145,
    rain: [[34, 46]],
    rush: true,
    problems: [
      [10, "crack"],
      [22, "client"],
      [32, "gas"],
      [44, "scaffold"],
      [50, "wire"],
      [62, "client"],
      [86, "gas"],
    ],
  },
];

export const TEAM_COUNT = 3;

export interface Floor {
  /** How many stages are finished, 0 to 3. */
  done: number;
  /** Seconds of work on the current stage. */
  work: number;
  rushed: boolean;
}

export interface Problem {
  key: number;
  kind: ProblemKind;
  floor: number;
  /** Seconds it has been left alone. */
  waited: number;
  fixed: number;
  /** Caused by rushing. */
  fromRush: boolean;
}

export type TeamPlace = { kind: "work"; floor: number } | { kind: "problem"; key: number };
export type EventKind =
  | `new-${ProblemKind}`
  | "fixed"
  | "clientDone"
  | "accident"
  | "reopened"
  | "rainSoon"
  | "rain"
  | "slipped"
  | "floorDone"
  | "rushLeft"
  | "late";

export type Outcome = "fixed" | "accident" | "ignoredClient" | "didClient" | "slipped" | "late";

export interface SiteState {
  round: number;
  time: number;
  status: "playing" | "won" | "lost";
  floors: Floor[];
  teams: (TeamPlace | null)[];
  problems: Problem[];
  upcoming: [at: number, kind: ProblemKind][];
  nextKey: number;
  /** Seconds the site stays closed after an accident. */
  closed: number;
  /** Seconds each team has worked outside in the rain. */
  wet: number[];
  accidents: number;
  mistakes: number;
  results: { key: number; kind: ProblemKind | "rain" | "deadline"; outcome: Outcome }[];
  event: { id: number; kind: EventKind } | null;
}

export type Held = { kind: "team"; id: number } | { kind: "rush" };
export type Target = Held | TeamPlace | { kind: "rest" };

function emptySite(round: number): SiteState {
  return {
    round,
    time: 0,
    status: "playing",
    floors: Array.from({ length: ROUNDS[round].floors }, () => ({
      done: 0,
      work: 0,
      rushed: false,
    })),
    teams: Array.from({ length: TEAM_COUNT }, () => null),
    problems: [],
    upcoming: [],
    nextKey: 0,
    closed: 0,
    wet: Array.from({ length: TEAM_COUNT }, () => 0),
    accidents: 0,
    mistakes: 0,
    results: [],
    event: null,
  };
}

export function createRound(round: number, random: () => number = Math.random): SiteState {
  const { problems } = ROUNDS[round];
  // The times stay, the order of the problems changes, so the round cannot be learned by heart.
  const kinds = problems.map(([, kind]) => kind);
  for (let i = kinds.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  return {
    ...emptySite(round),
    upcoming: problems.map(([at], i) => [at + Math.round(random() * 4 - 2), kinds[i]]),
  };
}

/** A quiet site for Dreamy's lesson: the first floor is started and a wire is loose. */
export function createPractice(): SiteState {
  const site = emptySite(0);
  site.floors[0] = { done: 1, work: 0, rushed: false };
  const started = addProblem(site, "wire", 0, false);
  return { ...started, problems: started.problems.map((p) => ({ ...p, waited: 8 })) };
}

const withEvent = (state: SiteState, kind: EventKind): SiteState => ({
  ...state,
  event: { id: (state.event?.id ?? 0) + 1, kind },
});

export function stageOf(floor: Floor): Stage | null {
  return STAGES[floor.done] ?? null;
}

/** A frame needs finished concrete below it. Nothing else has to wait for another floor. */
export function canWork(state: SiteState, index: number): boolean {
  const stage = stageOf(state.floors[index]);
  return stage !== null && (stage !== "frame" || index === 0 || state.floors[index - 1].done >= 2);
}

export function isRaining(state: SiteState): boolean {
  return ROUNDS[state.round].rain.some(([from, to]) => state.time >= from && state.time < to);
}

/** Seconds until the next rain, or null when none is left. */
export function nextRain(state: SiteState): number | null {
  const next = ROUNDS[state.round].rain.find(([from]) => from > state.time);
  return next ? next[0] - state.time : null;
}

export const secondsLeft = (state: SiteState) =>
  Math.max(0, ROUNDS[state.round].deadline - state.time);

const stageSeconds = (state: SiteState, stage: Stage) =>
  WORK_SECONDS[stage] * ROUNDS[state.round].size;

export const workProgress = (state: SiteState, floor: Floor) => {
  const stage = stageOf(floor);
  return stage ? Math.min(1, floor.work / stageSeconds(state, stage)) : 1;
};
export const danger = (problem: Problem) =>
  Math.min(1, problem.waited / PROBLEMS[problem.kind].fuse);
export const fixProgress = (problem: Problem) =>
  Math.min(1, problem.fixed / PROBLEMS[problem.kind].fix);

export function shareDone(state: SiteState): number {
  const done = state.floors.reduce(
    (sum, f) => sum + f.done + workProgress(state, f) * (f.done < 3 ? 1 : 0),
    0
  );
  return done / (state.floors.length * 3);
}

const samePlace = (a: TeamPlace | null, b: TeamPlace) => JSON.stringify(a) === JSON.stringify(b);

export function teamAt(state: SiteState, place: TeamPlace): number {
  return state.teams.findIndex((at) => samePlace(at, place));
}

export function canDrop(state: SiteState, held: Held, target: Target): boolean {
  if (state.status !== "playing" || state.closed > 0) return false;
  if (held.kind === "rush") {
    return (
      target.kind === "work" && teamAt(state, target) >= 0 && !state.floors[target.floor].rushed
    );
  }
  if (target.kind === "rest") return state.teams[held.id] !== null;
  if (target.kind === "problem")
    return state.problems.some((p) => p.key === target.key) && teamAt(state, target) < 0;
  if (target.kind !== "work" || teamAt(state, target) >= 0 || !canWork(state, target.floor))
    return false;
  return !(isRaining(state) && isOutdoor(stageOf(state.floors[target.floor])!));
}

export function drop(state: SiteState, held: Held, target: Target): SiteState {
  if (!canDrop(state, held, target)) return state;
  if (held.kind === "rush" && target.kind === "work") {
    return {
      ...state,
      floors: state.floors.map((f, i) => (i === target.floor ? { ...f, rushed: true } : f)),
    };
  }
  if (held.kind !== "team") return state;
  const place = target.kind === "work" || target.kind === "problem" ? target : null;
  return {
    ...state,
    teams: state.teams.map((at, id) => (id === held.id ? place : at)),
    wet: state.wet.map((w, id) => (id === held.id ? 0 : w)),
  };
}

function addProblem(
  state: SiteState,
  kind: ProblemKind,
  floor: number,
  fromRush: boolean
): SiteState {
  const key = state.nextKey;
  const problem: Problem = { key, kind, floor, waited: 0, fixed: 0, fromRush };
  return withEvent(
    { ...state, nextKey: key + 1, problems: [...state.problems, problem] },
    fromRush ? "rushLeft" : `new-${kind}`
  );
}

function closeProblem(state: SiteState, problem: Problem, outcome: Outcome): SiteState {
  return {
    ...state,
    problems: state.problems.filter((p) => p.key !== problem.key),
    teams: state.teams.map((at) =>
      samePlace(at, { kind: "problem", key: problem.key }) ? null : at
    ),
    results: [...state.results, { key: problem.key, kind: problem.kind, outcome }],
  };
}

/** Where the next problem shows up: the highest floor that has been started. */
function busyFloor(state: SiteState, spread: number): number {
  const started = state.floors.filter((f) => f.done > 0 || f.work > 0).length;
  return Math.max(0, started - 1 - (spread % Math.max(1, started)));
}

/** Moves the site forward by a number of seconds. */
export function step(state: SiteState, seconds: number): SiteState {
  if (state.status !== "playing") return state;
  const plan = ROUNDS[state.round];
  let next: SiteState = { ...state, time: state.time + seconds };

  if (next.closed > 0) {
    next.closed = Math.max(0, next.closed - seconds);
    if (next.closed === 0) next = withEvent(next, "reopened");
    return finishIfOver(next);
  }

  const startsNow = (at: number) => state.time < at && next.time >= at;
  for (const [from] of plan.rain) {
    if (startsNow(from - RAIN_WARNING_SECONDS)) next = withEvent(next, "rainSoon");
    if (startsNow(from)) next = withEvent(next, "rain");
  }

  while (next.upcoming.length > 0 && next.upcoming[0][0] <= next.time) {
    const [[, kind], ...upcoming] = next.upcoming;
    next = addProblem({ ...next, upcoming }, kind, busyFloor(next, next.nextKey), false);
  }

  const raining = isRaining(next);
  for (const [index, before] of next.floors.entries()) {
    const id = teamAt(next, { kind: "work", floor: index });
    const stage = stageOf(before);
    if (id < 0 || !stage) continue;
    if (raining && isOutdoor(stage)) {
      const wet = next.wet.map((w, n) => (n === id ? w + seconds : w));
      next = { ...next, wet };
      if (wet[id] >= SLIP_SECONDS) {
        next = withEvent(
          {
            ...next,
            mistakes: next.mistakes + 1,
            teams: next.teams.map((at, n) => (n === id ? null : at)),
            wet: next.wet.map((w, n) => (n === id ? 0 : w)),
            nextKey: next.nextKey + 1,
            results: [...next.results, { key: next.nextKey, kind: "rain", outcome: "slipped" }],
          },
          "slipped"
        );
      }
      continue;
    }
    const work = before.work + seconds * (before.rushed ? RUSH_SPEED : 1);
    const done = work >= stageSeconds(next, stage);
    const floor: Floor = done
      ? { done: before.done + 1, work: 0, rushed: false }
      : { ...before, work };
    next = { ...next, floors: next.floors.map((f, i) => (i === index ? floor : f)) };
    if (!done) continue;
    next = { ...next, teams: next.teams.map((at, n) => (n === id ? null : at)) };
    if (floor.done === 3) next = withEvent(next, "floorDone");
    if (before.rushed) next = addProblem(next, index % 2 ? "crack" : "wire", index, true);
  }

  for (const before of next.problems) {
    const worked = teamAt(next, { kind: "problem", key: before.key }) >= 0;
    const problem: Problem = worked
      ? { ...before, fixed: before.fixed + seconds }
      : { ...before, waited: before.waited + seconds };
    next = {
      ...next,
      problems: next.problems.map((p) => (p.key === problem.key ? problem : p)),
    };
    if (fixProgress(problem) >= 1) {
      const client = problem.kind === "client";
      next = withEvent(
        closeProblem(next, problem, client ? "didClient" : "fixed"),
        client ? "clientDone" : "fixed"
      );
    } else if (problem.kind === "client" && problem.waited >= CLIENT_STAYS_SECONDS) {
      next = closeProblem(next, problem, "ignoredClient");
    } else if (danger(problem) >= 1) {
      next = withEvent(
        {
          ...closeProblem(next, problem, "accident"),
          teams: next.teams.map(() => null),
          closed: CLOSED_SECONDS,
          accidents: next.accidents + 1,
          mistakes: next.mistakes + 1,
        },
        "accident"
      );
      break;
    }
  }
  return finishIfOver(next);
}

function finishIfOver(state: SiteState): SiteState {
  if (state.floors.every((f) => f.done === 3)) return { ...state, status: "won" };
  if (state.accidents >= MAX_ACCIDENTS) return { ...state, status: "lost" };
  if (secondsLeft(state) > 0) return state;
  return withEvent(
    {
      ...state,
      status: "lost",
      results: [...state.results, { key: state.nextKey, kind: "deadline", outcome: "late" }],
    },
    "late"
  );
}
