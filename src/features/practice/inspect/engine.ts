import type { Look } from "@/features/practice/games/Person";
import { shuffle } from "@/features/practice/games/types";

/** Checking a queue of people. Too strict turns honest people away, too loose lets trouble in. */

export interface Part<V = unknown> {
  id: string;
  bad: boolean;
  /** Cannot be read without a scan. */
  sealed?: boolean;
  view: V;
}

export interface Visitor {
  key: number;
  name: string;
  look: Look;
  /** What they say, as a number each theme turns into words. It proves nothing. */
  words: number;
  /** Has been here before without trouble. */
  known: boolean;
  parts: Part[];
}

/** What each game brings: the people, and the documents with their rules. */
export interface InspectTheme {
  people: { name: string; look: Look }[];
  wordCount: number;
  /** The rules in play each round, by part id. The last one is sealed. */
  rules: string[][];
  makePart: (id: string, bad: boolean, visitor: { look: Look }, random: () => number) => unknown;
}

const VISITORS = [8, 10, 12];
const ARRIVAL_SECONDS = [11, 10, 9.5];
/** Round 3: sealed visitors, of which only strangers can be trouble, and the scans to check them. */
const SEALED_STRANGERS = 3;
const SEALED_KNOWN = 2;
const SCANS = 3;
const SCAN_SECONDS = 4;
/** More people than this in the queue, and the first one gives up. */
export const QUEUE_LIMIT = 5;
export const LIVES = 3;

export type Outcome = "welcomed" | "stopped" | "letIn" | "turnedAway" | "gaveUp";
const IS_MISTAKE: Record<Outcome, boolean> = {
  welcomed: false,
  stopped: false,
  letIn: true,
  turnedAway: true,
  gaveUp: true,
};

export type EventKind = Outcome | "partFine" | "scanned" | "scanning";

export interface InspectState {
  round: number;
  time: number;
  status: "playing" | "won" | "lost";
  queue: Visitor[];
  upcoming: { at: number; visitor: Visitor }[];
  total: number;
  scans: number;
  /** Seconds the visitor at the front has been scanned for, or null. */
  scanning: number | null;
  /** Honest people still willing to come, and how much trouble can still be absorbed. */
  trust: number;
  safety: number;
  mistakes: number;
  results: { visitor: Visitor; outcome: Outcome }[];
  event: { id: number; kind: EventKind; name: string } | null;
}

export type Held = { kind: "visitor" } | { kind: "flag" } | { kind: "scan" };
export type Target = Held | { kind: "part"; id: string } | { kind: "gate" };

export const badPart = (visitor: Visitor) => visitor.parts.find((part) => part.bad);

function emptyState(round: number): InspectState {
  return {
    round,
    time: 0,
    status: "playing",
    queue: [],
    upcoming: [],
    total: 0,
    scans: 0,
    scanning: null,
    trust: LIVES,
    safety: LIVES,
    mistakes: 0,
    results: [],
    event: null,
  };
}

function makeVisitor(
  theme: InspectTheme,
  key: number,
  person: { name: string; look: Look },
  rules: string[],
  bad: string | null,
  sealed: string | null,
  known: boolean,
  random: () => number
): Visitor {
  return {
    key,
    ...person,
    words: Math.floor(random() * theme.wordCount),
    known,
    parts: [...rules, ...(sealed ? [sealed] : [])].map((id) => ({
      id,
      bad: id === bad,
      sealed: id === sealed || undefined,
      view: theme.makePart(id, id === bad, person, random),
    })),
  };
}

export function createRound(
  theme: InspectTheme,
  round: number,
  random: () => number = Math.random
): InspectState {
  const total = VISITORS[round];
  const open = theme.rules[round];
  const sealedId = round === 2 ? theme.rules[2][theme.rules[2].length - 1] : null;
  const rules = sealedId ? open.slice(0, -1) : open;
  const people = shuffle(theme.people, random);

  type Plan = { bad: string | null; sealed: boolean; known: boolean };
  const plans: Plan[] = [];
  if (sealedId) {
    const trouble = 1 + Math.floor(random() * 2);
    for (let i = 0; i < SEALED_STRANGERS; i += 1)
      plans.push({ bad: i < trouble ? sealedId : null, sealed: true, known: false });
    for (let i = 0; i < SEALED_KNOWN; i += 1) plans.push({ bad: null, sealed: true, known: true });
  }
  // Every rule is broken at least once. The newest one is broken most.
  const broken = Math.round((total - plans.length) * 0.5);
  for (let i = 0; i < broken; i += 1)
    plans.push({
      bad: rules[rules.length - 1 - (i % rules.length)],
      sealed: false,
      known: random() < 0.3,
    });
  while (plans.length < total) plans.push({ bad: null, sealed: false, known: random() < 0.5 });

  const visitors = shuffle(plans, random).map((plan, key) =>
    makeVisitor(
      theme,
      key,
      people[key % people.length],
      rules,
      plan.bad,
      plan.sealed ? sealedId : null,
      plan.known,
      random
    )
  );
  return step(
    {
      ...emptyState(round),
      total,
      scans: sealedId ? SCANS : 0,
      upcoming: visitors.map((visitor, i) => ({
        at: i < 2 ? i * 2 : (i - 1) * ARRIVAL_SECONDS[round],
        visitor,
      })),
    },
    0
  );
}

/** Two visitors for Dreamy's lesson: one with the second part broken, then an honest one. */
export function createPractice(theme: InspectTheme): InspectState {
  const random = () => 0;
  const rules = theme.rules[0];
  const queue = [rules[0], null].map((bad, key) =>
    makeVisitor(theme, key, theme.people[key], rules, bad, null, false, random)
  );
  return { ...emptyState(0), total: 2, queue };
}

export function shareDone(state: InspectState): number {
  return state.total === 0 ? 0 : state.results.length / state.total;
}

export function canDrop(state: InspectState, held: Held, target: Target): boolean {
  const front = state.queue[0];
  if (state.status !== "playing" || !front || state.scanning !== null) return false;
  if (held.kind === "visitor") return target.kind === "gate";
  if (target.kind !== "part") return false;
  const part = front.parts.find((p) => p.id === target.id);
  if (!part) return false;
  return held.kind === "scan" ? !!part.sealed && state.scans > 0 : true;
}

const withEvent = (state: InspectState, kind: EventKind, name: string): InspectState => ({
  ...state,
  event: { id: (state.event?.id ?? 0) + 1, kind, name },
});

function finish(state: InspectState, outcome: Outcome): InspectState {
  const [visitor, ...queue] = state.queue;
  const next: InspectState = {
    ...state,
    queue,
    scanning: null,
    trust: state.trust - (outcome === "turnedAway" || outcome === "gaveUp" ? 1 : 0),
    safety: state.safety - (outcome === "letIn" ? 1 : 0),
    mistakes: state.mistakes + (IS_MISTAKE[outcome] ? 1 : 0),
    results: [...state.results, { visitor, outcome }],
  };
  const lost = next.trust <= 0 || next.safety <= 0;
  const won = next.results.length === next.total;
  return withEvent(
    { ...next, status: lost ? "lost" : won ? "won" : "playing" },
    outcome,
    visitor.name
  );
}

export const isRight = (outcome: Outcome) => !IS_MISTAKE[outcome];

export function drop(state: InspectState, held: Held, target: Target): InspectState {
  if (!canDrop(state, held, target)) return state;
  const front = state.queue[0];
  if (held.kind === "visitor") return finish(state, badPart(front) ? "letIn" : "welcomed");
  if (target.kind !== "part") return state;
  if (held.kind === "scan") {
    return withEvent({ ...state, scans: state.scans - 1, scanning: 0 }, "scanning", front.name);
  }
  const wrong = badPart(front);
  if (!wrong) return finish(state, "turnedAway");
  // Stopping somebody needs the real reason. A wrong one only wastes time.
  return wrong.id === target.id
    ? finish(state, "stopped")
    : withEvent(state, "partFine", front.name);
}

/** Moves the queue forward by a number of seconds. */
export function step(state: InspectState, seconds: number): InspectState {
  if (state.status !== "playing") return state;
  let next: InspectState = { ...state, time: state.time + seconds };

  // Nobody waits for an empty desk.
  if (next.queue.length === 0 && next.upcoming.length > 0) {
    const ahead = Math.max(0, next.upcoming[0].at - next.time - 1);
    next.upcoming = next.upcoming.map((u) => ({ ...u, at: u.at - ahead }));
  }
  const arrived = next.upcoming.filter(({ at }) => at <= next.time).map(({ visitor }) => visitor);
  if (arrived.length > 0) {
    next = {
      ...next,
      queue: [...next.queue, ...arrived],
      upcoming: next.upcoming.slice(arrived.length),
    };
  }

  if (next.scanning !== null) {
    const scanning = next.scanning + seconds;
    if (scanning < SCAN_SECONDS) return { ...next, scanning };
    const [front, ...rest] = next.queue;
    const opened = { ...front, parts: front.parts.map((p) => ({ ...p, sealed: undefined })) };
    return withEvent({ ...next, scanning: null, queue: [opened, ...rest] }, "scanned", front.name);
  }
  return next.queue.length > QUEUE_LIMIT ? finish(next, "gaveUp") : next;
}

export const scanProgress = (state: InspectState) => (state.scanning ?? 0) / SCAN_SECONDS;
