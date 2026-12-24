import { describe, expect, it } from "vitest";
import { SHIFT_CASES } from "@/content/shifts/night-shift";
import {
  SIDE_ROOM,
  canDrop,
  createRound,
  drop,
  judge,
  nursesWith,
  readVitals,
  step,
  type Held,
  type Patient,
  type RoundState,
  type Target,
} from "@/features/practice/night-shift/engine";
import { ROUND_COUNT, gameStars } from "@/features/practice/games/types";
import { PATIENT_LOOKS } from "@/content/shifts/patient-looks";

/** Repeatable random numbers, so a failure can be replayed. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const byId = (id: string) => SHIFT_CASES.find((c) => c.id === id)!;

/** A ward with exactly these patients waiting and nobody else on the way. */
function ward(...ids: string[]): RoundState {
  const base = createRound(0, SHIFT_CASES, [], seeded(1));
  const patients = ids.map((id, key): Patient => ({
    key,
    case: byId(id),
    bed: null,
    health: 62,
    patience: 50,
    checking: 0,
    treated: 0,
    reading: null,
    exposing: 0,
    returned: false,
  }));
  return { ...base, arrivals: [], patients };
}

const nurse = (id: 0 | 1): Held => ({ kind: "nurse", id });
const patient = (key: number): Held => ({ kind: "patient", key });
const bed = (n: number): Target => ({ kind: "bed", bed: n });
const run = (state: RoundState, seconds: number) => {
  for (let t = 0; t < seconds; t += 0.2) state = step(state, 0.2);
  return state;
};

/* Two imaginary students. Both see only what the screen shows. */
type Move = [Held, Target] | null;
type Player = (state: RoundState) => Move;

const abnormal = (p: Patient) => {
  const r = p.bed === null ? p.reading?.vitals : readVitals(p);
  if (!r) return 0;
  return (
    Number(r.heart > 100 || r.heart < 60) * 2 +
    Number(r.oxygen < 95) * 4 +
    Number(r.breathing > 20 || r.breathing < 12) +
    Number(r.temperature > 37.5 || r.temperature < 36)
  );
};

const careful: Player = (s) => {
  const free = ([0, 1] as const).find((n) => s.nurses[n] === null);
  const openBed = [0, 1, 2].find((b) => !s.patients.some((p) => p.bed === b));
  const sideFree = !s.patients.some((p) => p.bed === SIDE_ROOM);
  const waiting = s.patients.filter((p) => p.bed === null);
  const inBed = s.patients.filter((p) => p.bed !== null).sort((a, b) => abnormal(b) - abnormal(a));

  const crew = inBed.find((p) => p.case.ambulance);
  if (crew && nursesWith(s, crew.key) < 2) {
    const other = ([0, 1] as const).find((n) => s.nurses[n] !== crew.key)!;
    return [nurse(other), patient(crew.key) as Target];
  }
  const read = waiting
    .filter((p) => p.reading && abnormal(p) > 0)
    .sort((a, b) => abnormal(b) - abnormal(a));
  for (const p of read) {
    if (p.case.contagious) {
      if (sideFree) return [patient(p.key), bed(SIDE_ROOM)];
    } else if (openBed !== undefined) return [patient(p.key), bed(openBed)];
  }
  const well = waiting.find((p) => p.reading && abnormal(p) === 0);
  if (well) return [patient(well.key), { kind: "clinic" }];
  if (free === undefined) return null;
  const unread = waiting.find((p) => !p.reading && nursesWith(s, p.key) === 0);
  const untreated = inBed.find((p) => nursesWith(s, p.key) === 0);
  const choice = unread && (!untreated || abnormal(untreated) < 5) ? unread : untreated;
  return choice ? [nurse(free), patient(choice.key) as Target] : null;
};

/** Puts everyone in the next bed in the order they arrived, without checking anyone. */
const firstCome: Player = (s) => {
  const openBed = [0, 1, 2, 3].find((b) => !s.patients.some((p) => p.bed === b));
  const waiting = s.patients.find((p) => p.bed === null);
  if (waiting && openBed !== undefined) return [patient(waiting.key), bed(openBed)];
  const free = ([0, 1] as const).find((n) => s.nurses[n] === null);
  const next = s.patients.find((p) => p.bed !== null && nursesWith(s, p.key) === 0);
  return free !== undefined && next ? [nurse(free), patient(next.key) as Target] : null;
};

function play(round: number, player: Player, seed: number, secondsPerMove: number) {
  let state = createRound(round, SHIFT_CASES, [], seeded(seed));
  let sinceMove = 0;
  while (state.status === "playing" && state.time < 600) {
    state = step(state, 0.2);
    sinceMove += 0.2;
    if (sinceMove < secondsPerMove) continue;
    const move = player(state);
    if (!move) continue;
    state = drop(state, move[0], move[1]);
    sinceMove = 0;
  }
  return state;
}

const SEEDS = Array.from({ length: 40 }, (_, i) => i * 7919 + 3);
const summary = (round: number, player: Player, pace: number) => {
  const games = SEEDS.map((seed) => play(round, player, seed, pace));
  return {
    won: games.filter((g) => g.status === "won").length / games.length,
    clean: games.filter((g) => g.status === "won" && g.mistakes === 0).length / games.length,
    seconds: games.reduce((sum, g) => sum + g.time, 0) / games.length,
  };
};

describe("night shift rules", () => {
  it("checks a waiting patient, then frees the nurse", () => {
    let state = drop(ward("heart"), nurse(0), patient(0) as Target);
    state = run(state, 3.2);
    expect(state.patients[0].reading?.vitals.oxygen).toBeLessThan(95);
    expect(state.nurses).toEqual([null, null]);
    expect(state.event?.kind).toBe("checked");
  });

  it("treats a patient in a bed and not in the waiting area", () => {
    let state = drop(ward("heart", "toe"), patient(0), bed(0));
    state = run(drop(state, nurse(1), patient(0) as Target), 19);
    expect(state.results).toMatchObject([{ outcome: "treated" }]);
    expect(state.mistakes).toBe(0);
  });

  it("sends a minor problem to the clinic, but a sick patient comes back worse", () => {
    const clinic: Target = { kind: "clinic" };
    expect(drop(ward("toe"), patient(0), clinic)).toMatchObject({ status: "won", mistakes: 0 });

    const wrong = drop(ward("heart"), patient(0), clinic);
    expect(wrong.mistakes).toBe(1);
    expect(wrong.patients[0].health).toBe(42);
    expect(wrong.patients[0].returned).toBe(true);
  });

  it("spreads an infection from an open bed but not from the side room", () => {
    const place = (contagiousBed: number) =>
      run(drop(drop(ward("flu", "arm"), patient(0), bed(contagiousBed)), patient(1), bed(0)), 5)
        .mistakes;
    expect(place(1)).toBe(1);
    expect(place(SIDE_ROOM)).toBe(0);
  });

  it("needs both nurses for an ambulance patient", () => {
    let state = drop(ward("crash"), patient(0), bed(0));
    state = drop(state, nurse(0), patient(0) as Target);
    expect(state.event?.kind).toBe("needsBoth");
    expect(run(state, 5).patients[0].treated).toBe(0);
    state = run(drop(state, nurse(1), patient(0) as Target), 5);
    expect(state.patients[0].treated).toBeGreaterThan(4);
  });

  it("ignores moves that make no sense", () => {
    const state = drop(ward("heart", "arm"), patient(0), bed(0));
    expect(canDrop(state, patient(1), bed(0))).toBe(false);
    expect(canDrop(state, patient(0), { kind: "clinic" })).toBe(false);
    expect(drop(state, patient(1), bed(0))).toBe(state);
  });

  it("ends the round after two patients go to intensive care", () => {
    expect(run(ward("heart", "asthma"), 60)).toMatchObject({ status: "lost", transfers: 2 });
  });

  it("gives fewer stars for more mistakes", () => {
    expect([0, 1, 2, 4, 5].map(gameStars)).toEqual([3, 3, 2, 2, 1]);
  });
});

describe("night shift difficulty", () => {
  const ROUNDS = [0, 1, 2];

  it.each(ROUNDS)("lets a careful student finish round %i", (round) => {
    expect(summary(round, careful, 4).won).toBeGreaterThanOrEqual(0.9);
  });

  it("makes a perfect last round hard but possible", () => {
    const { clean } = summary(2, careful, 4);
    expect(clean).toBeGreaterThan(0.1);
    expect(clean).toBeLessThan(0.6);
  });

  it("does not reward skipping the checks", () => {
    for (const round of ROUNDS) expect(summary(round, firstCome, 2.5).clean).toBe(0);
    expect(summary(2, firstCome, 2.5).won).toBe(0);
  });

  it("is lost by a student who does nothing", () => {
    for (const round of ROUNDS) expect(summary(round, () => null, 4).won).toBe(0);
  });

  it("takes about 5 to 8 minutes of play", () => {
    const minutes = ROUNDS.reduce((sum, r) => sum + summary(r, careful, 4).seconds, 0) / 60;
    expect(minutes).toBeGreaterThan(5);
    expect(minutes).toBeLessThan(8);
  });
});

describe("night shift patients", () => {
  it("calls a reading low, ok or high", () => {
    expect([59, 60, 100, 101].map((v) => judge("heart", v))).toEqual(["low", "ok", "ok", "high"]);
    expect(judge("oxygen", 94)).toBe("low");
    expect(judge("temperature", 37.6)).toBe("high");
  });

  it("has every text in both languages and no repeated ids", () => {
    expect(new Set(SHIFT_CASES.map((c) => c.id)).size).toBe(SHIFT_CASES.length);
    for (const c of SHIFT_CASES) {
      for (const text of [...Object.values(c.i18n.en), ...Object.values(c.i18n.ms)]) {
        expect(text.trim(), c.id).not.toBe("");
      }
    }
  });

  it("shows something abnormal for every sick patient and nothing for a minor one", () => {
    for (const c of SHIFT_CASES) {
      const sick = abnormal({ bed: null, reading: { vitals: c.vitals, at: 0 } } as Patient) > 0;
      expect(sick, c.id).toBe(c.tier !== "minor");
    }
  });

  it("has a drawing for every patient", () => {
    for (const c of SHIFT_CASES) expect(PATIENT_LOOKS[c.id], c.id).toBeDefined();
  });

  it("never repeats a patient within a round", () => {
    for (const seed of SEEDS) {
      for (let round = 0; round < ROUND_COUNT; round++) {
        const state = createRound(
          round,
          SHIFT_CASES,
          SHIFT_CASES.map((c) => c.id),
          seeded(seed)
        );
        const ids = [...state.patients, ...state.arrivals].map((p) => p.case.id);
        expect(new Set(ids).size).toBe(ids.length);
      }
    }
  });
});
