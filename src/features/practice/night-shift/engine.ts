import type { CaseTier, ShiftCase, Vitals } from "@/content/shifts/night-shift";

export const BED_COUNT = 4;
/** The last bed has its own door, so infections stay inside. */
export const SIDE_ROOM = BED_COUNT - 1;

const CHECK_SECONDS = 3;
const AMBULANCE_WARNING_SECONDS = 20;
const MINOR_PATIENCE_SECONDS = 50;
const SPREAD_SECONDS = 4;
/** Two patients sent to intensive care ends the round. */
const MAX_TRANSFERS = 2;
const NORMAL: Vitals = { heart: 78, oxygen: 98, breathing: 16, temperature: 36.8 };

const HEALTHY = {
  heart: [60, 100],
  oxygen: [95, 100],
  breathing: [12, 20],
  temperature: [36, 37.5],
} as const;

export const READINGS = Object.keys(HEALTHY) as (keyof Vitals)[];

export function judge(name: keyof Vitals, value: number): "low" | "ok" | "high" {
  const [from, to] = HEALTHY[name];
  return value < from ? "low" : value > to ? "high" : "ok";
}

/** Starting health out of 100, health lost per second while waiting, and seconds of treatment. */
const TIERS: Record<CaseTier, { health: number; decline: number; treat: number; swing: number }> = {
  danger: { health: 62, decline: 1.3, treat: 18, swing: 1 },
  urgent: { health: 76, decline: 0.75, treat: 13, swing: 0.5 },
  minor: { health: 92, decline: 0, treat: 10, swing: 0 },
};

type Slot = CaseTier | "contagious" | "ambulance";

/** Round 1 teaches, round 2 adds infection, round 3 adds ambulances that need both nurses. */
const ROUNDS: { pace: number; arrivals: [seconds: number, slot: Slot][] }[] = [
  {
    pace: 1,
    arrivals: [
      [0, "minor"],
      [3, "urgent"],
      [14, "danger"],
      [25, "urgent"],
      [36, "minor"],
      [44, "danger"],
      [54, "urgent"],
    ],
  },
  {
    pace: 1.15,
    arrivals: [
      [0, "urgent"],
      [4, "contagious"],
      [13, "danger"],
      [20, "minor"],
      [30, "danger"],
      [40, "urgent"],
      [50, "contagious"],
      [58, "danger"],
      [64, "minor"],
    ],
  },
  {
    pace: 1.25,
    arrivals: [
      [0, "danger"],
      [3, "minor"],
      [11, "urgent"],
      [20, "contagious"],
      [38, "ambulance"],
      [50, "danger"],
      [54, "minor"],
      [66, "contagious"],
      [74, "urgent"],
      [92, "ambulance"],
      [100, "minor"],
    ],
  },
];

export interface Patient {
  key: number;
  case: ShiftCase;
  /** null while in the waiting area. */
  bed: number | null;
  health: number;
  /** Seconds before a patient with a minor problem walks out. */
  patience: number;
  /** Seconds of checking done so far. */
  checking: number;
  /** Seconds of treatment done so far. */
  treated: number;
  /** The last reading taken in the waiting area, and when. Beds have a live monitor instead. */
  reading: { vitals: Vitals; at: number } | null;
  /** Seconds this patient has exposed others to an infection. */
  exposing: number;
  returned: boolean;
}

/** "bedWasted" is a minor problem treated in a bed that a sicker patient could have used. */
export type Outcome = "treated" | "clinic" | "bedWasted" | "left" | "transferred";

export const MISTAKES: Record<Outcome, number> = {
  treated: 0,
  clinic: 0,
  bedWasted: 1,
  left: 1,
  transferred: 2,
};

export type EventKind =
  "ambulance" | "arrived" | "checked" | "returned" | "spreading" | "needsBoth" | Outcome;

export interface RoundState {
  round: number;
  time: number;
  status: "playing" | "won" | "lost";
  arrivals: { at: number; case: ShiftCase; warned: boolean }[];
  patients: Patient[];
  /** The patient each nurse is with, or null when free. */
  nurses: [number | null, number | null];
  results: { case: ShiftCase; outcome: Outcome; returned: boolean; spread: boolean }[];
  mistakes: number;
  transfers: number;
  /** The latest thing worth telling the student. The id changes each time. */
  event: { id: number; kind: EventKind; case: ShiftCase } | null;
}

export type Held = { kind: "patient"; key: number } | { kind: "nurse"; id: 0 | 1 };
export type Target = Held | { kind: "bed"; bed: number } | { kind: "clinic" } | { kind: "waiting" };

function emptyRound(round: number): RoundState {
  return {
    round,
    time: 0,
    status: "playing",
    arrivals: [],
    patients: [],
    nurses: [null, null],
    results: [],
    mistakes: 0,
    transfers: 0,
    event: null,
  };
}

function newPatient(shiftCase: ShiftCase, key: number, time: number): Patient {
  return {
    key,
    case: shiftCase,
    bed: null,
    health: TIERS[shiftCase.tier].health,
    patience: MINOR_PATIENCE_SECONDS,
    checking: 0,
    treated: 0,
    // The ambulance crew has already taken readings.
    reading: shiftCase.ambulance ? { vitals: shiftCase.vitals, at: time } : null,
    exposing: 0,
    returned: false,
  };
}

/** Sets up a round, avoiding patients the student has already met in this shift. */
export function createRound(
  round: number,
  cases: ShiftCase[],
  usedIds: string[] = [],
  random: () => number = Math.random
): RoundState {
  const met = new Set(usedIds);
  const here = new Set<string>();
  const pick = (slot: Slot): ShiftCase => {
    const pool = cases.filter((c) =>
      slot === "contagious"
        ? c.contagious
        : slot === "ambulance"
          ? c.ambulance
          : c.tier === slot && !c.contagious && !c.ambulance
    );
    const free = pool.filter((c) => !here.has(c.id));
    const fresh = free.filter((c) => !met.has(c.id));
    const from = fresh.length > 0 ? fresh : free;
    const chosen = from[Math.floor(random() * from.length)];
    here.add(chosen.id);
    return chosen;
  };
  // Swap some neighbours, so the order cannot be learned by heart.
  const slots = ROUNDS[round].arrivals.map(([, slot]) => slot);
  for (let i = 0; i + 1 < slots.length; i += 2) {
    if (slots[i] === "ambulance" || slots[i + 1] === "ambulance" || random() < 0.5) continue;
    [slots[i], slots[i + 1]] = [slots[i + 1], slots[i]];
  }
  const arrivals = ROUNDS[round].arrivals.map(([at], i) => ({
    at,
    case: pick(slots[i]),
    warned: false,
  }));
  return step({ ...emptyRound(round), arrivals }, 0);
}

export function patientTotal(state: RoundState): number {
  return ROUNDS[state.round].arrivals.length;
}

/** 0 to 1. */
export function shareDone(state: RoundState): number {
  return Math.min(1, state.results.length / patientTotal(state));
}

/** A quiet ward with these patients already waiting, for Dreamy's lesson. */
export function createPractice(cases: ShiftCase[]): RoundState {
  return { ...emptyRound(0), patients: cases.map((c, key) => newPatient(c, key, 0)) };
}

export function nursesWith(state: RoundState, key: number): number {
  return state.nurses.filter((at) => at === key).length;
}

/** What a monitor would show right now, worked out from the patient's hidden health. */
export function readVitals(patient: Patient): Vitals {
  const { health, swing } = TIERS[patient.case.tier];
  const base = patient.case.vitals;
  if (patient.health >= health) {
    const better = Math.min(1, (patient.health - health) / (100 - health));
    const mix = (from: number, to: number) => from + (to - from) * better;
    return {
      heart: Math.round(mix(base.heart, NORMAL.heart)),
      oxygen: Math.round(mix(base.oxygen, NORMAL.oxygen)),
      breathing: Math.round(mix(base.breathing, NORMAL.breathing)),
      temperature: Math.round(mix(base.temperature, NORMAL.temperature) * 10) / 10,
    };
  }
  const worse = (1 - patient.health / health) * swing;
  const away = (value: number, normal: number, by: number) =>
    Math.round(value + (value < normal ? -by : by) * worse);
  return {
    heart: away(base.heart, NORMAL.heart, 28),
    oxygen: Math.round(base.oxygen - 13 * worse),
    breathing: Math.max(4, away(base.breathing, NORMAL.breathing, 9)),
    temperature: base.temperature,
  };
}

/** A monitor alarms, and a waiting patient visibly slumps, below this level. */
export function isCritical(patient: Patient): boolean {
  return patient.health < 30;
}

/** 0 to 1. */
export function treatmentProgress(patient: Patient): number {
  return Math.min(1, patient.treated / TIERS[patient.case.tier].treat);
}

export function checkProgress(patient: Patient): number {
  return Math.min(1, patient.checking / CHECK_SECONDS);
}

function nursesNeeded(patient: Patient): 1 | 2 {
  return patient.case.ambulance && patient.bed !== null ? 2 : 1;
}

/** Dropping a patient on a nurse means the same as dropping the nurse on the patient. */
function asAssignment(held: Held, target: Target): { nurse: 0 | 1; key: number } | null {
  if (held.kind === "nurse" && target.kind === "patient")
    return { nurse: held.id, key: target.key };
  if (held.kind === "patient" && target.kind === "nurse")
    return { nurse: target.id, key: held.key };
  return null;
}

export function canDrop(state: RoundState, held: Held, target: Target): boolean {
  if (state.status !== "playing") return false;
  const assignment = asAssignment(held, target);
  if (assignment) {
    const patient = state.patients.find((p) => p.key === assignment.key);
    return (
      !!patient &&
      state.nurses[assignment.nurse] !== patient.key &&
      nursesWith(state, patient.key) < nursesNeeded(patient)
    );
  }
  if (held.kind === "nurse") return target.kind === "waiting" && state.nurses[held.id] !== null;

  const patient = state.patients.find((p) => p.key === held.key);
  if (!patient) return false;
  if (target.kind === "bed") return !state.patients.some((p) => p.bed === target.bed);
  if (target.kind === "clinic") return patient.bed === null && !patient.case.ambulance;
  return target.kind === "waiting" && patient.bed !== null && !patient.case.ambulance;
}

function withEvent(state: RoundState, kind: EventKind, shiftCase: ShiftCase): RoundState {
  return { ...state, event: { id: (state.event?.id ?? 0) + 1, kind, case: shiftCase } };
}

function freeNurses(nurses: RoundState["nurses"], key: number): RoundState["nurses"] {
  return nurses.map((at) => (at === key ? null : at)) as RoundState["nurses"];
}

function finish(state: RoundState, patient: Patient, outcome: Outcome): RoundState {
  return withEvent(
    {
      ...state,
      patients: state.patients.filter((p) => p.key !== patient.key),
      nurses: freeNurses(state.nurses, patient.key),
      results: [
        ...state.results,
        {
          case: patient.case,
          outcome,
          returned: patient.returned,
          spread: patient.exposing >= SPREAD_SECONDS,
        },
      ],
      mistakes: state.mistakes + MISTAKES[outcome],
      transfers: state.transfers + (outcome === "transferred" ? 1 : 0),
    },
    outcome,
    patient.case
  );
}

function updatePatient(state: RoundState, key: number, change: Partial<Patient>): RoundState {
  return {
    ...state,
    patients: state.patients.map((p) => (p.key === key ? { ...p, ...change } : p)),
  };
}

/** Every move in the game is "put this there". Moves that make no sense change nothing. */
export function drop(state: RoundState, held: Held, target: Target): RoundState {
  if (!canDrop(state, held, target)) return state;

  const assignment = asAssignment(held, target);
  if (assignment) {
    const nurses = [...state.nurses] as RoundState["nurses"];
    nurses[assignment.nurse] = assignment.key;
    const next = { ...state, nurses };
    const patient = state.patients.find((p) => p.key === assignment.key)!;
    return nursesWith(next, patient.key) < nursesNeeded(patient)
      ? withEvent(next, "needsBoth", patient.case)
      : next;
  }
  if (held.kind === "nurse") {
    const nurses = [...state.nurses] as RoundState["nurses"];
    nurses[held.id] = null;
    return { ...state, nurses };
  }

  const patient = state.patients.find((p) => p.key === held.key)!;
  if (target.kind === "bed") {
    return updatePatient(state, patient.key, { bed: target.bed, checking: 0 });
  }
  if (target.kind === "waiting") {
    return updatePatient({ ...state, nurses: freeNurses(state.nurses, patient.key) }, patient.key, {
      bed: null,
      checking: 0,
      reading: { vitals: readVitals(patient), at: state.time },
    });
  }
  if (patient.case.tier === "minor") return settle(finish(state, patient, "clinic"));
  // The clinic sends a sick patient straight back, worse than before.
  return withEvent(
    updatePatient(
      {
        ...state,
        nurses: freeNurses(state.nurses, patient.key),
        mistakes: state.mistakes + 1,
      },
      patient.key,
      { health: Math.max(12, patient.health - 20), returned: true, checking: 0 }
    ),
    "returned",
    patient.case
  );
}

function settle(state: RoundState): RoundState {
  if (state.transfers >= MAX_TRANSFERS) return { ...state, status: "lost" };
  if (state.arrivals.length === 0 && state.patients.length === 0)
    return { ...state, status: "won" };
  return state;
}

/** Moves the ward forward by a number of seconds. */
export function step(state: RoundState, seconds: number): RoundState {
  if (state.status !== "playing") return state;
  const time = state.time + seconds;
  let next: RoundState = { ...state, time };

  const upcoming: RoundState["arrivals"] = [];
  for (const arrival of state.arrivals) {
    if (arrival.at <= time) {
      const key = patientTotal(state) - state.arrivals.length + state.arrivals.indexOf(arrival);
      const patient = newPatient(arrival.case, key, time);
      next = withEvent({ ...next, patients: [...next.patients, patient] }, "arrived", arrival.case);
    } else if (
      arrival.case.ambulance &&
      !arrival.warned &&
      arrival.at - AMBULANCE_WARNING_SECONDS <= time
    ) {
      upcoming.push({ ...arrival, warned: true });
      next = withEvent(next, "ambulance", arrival.case);
    } else {
      upcoming.push(arrival);
    }
  }
  next = { ...next, arrivals: upcoming };

  const inOpenBed = (p: Patient) => p.bed !== null && p.bed !== SIDE_ROOM;
  const spreaders = next.patients.filter((p) => p.case.contagious && inOpenBed(p));
  const pace = ROUNDS[state.round].pace;

  for (const before of next.patients) {
    const tier = TIERS[before.case.tier];
    const nurses = nursesWith(next, before.key);
    const p = { ...before };

    p.patience = nurses > 0 ? MINOR_PATIENCE_SECONDS : p.patience - seconds;
    if (p.bed === null && nurses > 0) p.checking += seconds;
    if (p.bed !== null && nurses >= nursesNeeded(p)) {
      p.treated += seconds;
      p.health = Math.min(100, p.health + 2.5 * seconds);
    } else {
      // A bed slows the decline, and so does one nurse when two are needed.
      const care = (p.bed === null ? 1 : 0.5) * (p.bed !== null && nurses > 0 ? 0.5 : 1);
      p.health -= tier.decline * pace * care * seconds;
    }

    if (inOpenBed(p) && spreaders.some((s) => s.key !== p.key)) {
      p.health = Math.max(p.case.tier === "minor" ? 40 : 0, p.health - 0.5 * seconds);
    }
    const exposesOthers =
      spreaders.some((s) => s.key === p.key) &&
      next.patients.some((other) => other.key !== p.key && inOpenBed(other));
    if (exposesOthers) p.exposing += seconds;

    next = updatePatient(next, p.key, p);

    if (exposesOthers && before.exposing < SPREAD_SECONDS && p.exposing >= SPREAD_SECONDS) {
      next = withEvent({ ...next, mistakes: next.mistakes + 1 }, "spreading", p.case);
    }
    if (p.bed === null && p.checking >= CHECK_SECONDS) {
      next = withEvent(
        updatePatient({ ...next, nurses: freeNurses(next.nurses, p.key) }, p.key, {
          checking: 0,
          reading: { vitals: readVitals(p), at: time },
        }),
        "checked",
        p.case
      );
    } else if (p.treated >= tier.treat) {
      next = finish(next, p, p.case.tier === "minor" ? "bedWasted" : "treated");
    } else if (p.health <= 0) next = finish(next, p, "transferred");
    else if (p.case.tier === "minor" && p.patience <= 0) next = finish(next, p, "left");
  }
  return settle(next);
}
