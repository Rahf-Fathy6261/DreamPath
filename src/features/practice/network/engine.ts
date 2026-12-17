import { shuffle } from "@/features/practice/games/types";

/** Keep everyone supplied while demand grows faster than the budget. */

export interface Building {
  id: string;
  /** What it can send out each second. For a store, how fast it fills and empties. */
  output: number;
  cost: number;
  /** Makes nothing in the dark. */
  sun?: boolean;
  /** Fills the limit in the round that has one. Only runs when nothing else is left. */
  dirty?: boolean;
  /** Holds this much, and makes nothing itself. */
  store?: number;
}

export type TroubleKind = "rush" | "spike" | "crash" | "blocked" | "night" | "storm";

export interface NetworkRound {
  seconds: number;
  money: number;
  homes: number;
  /** What each place wants at first, and how much more at the end of the round. */
  demand: [start: number, growth: number];
  builds: string[];
  troubles: { kind: TroubleKind; at: number; lasts: number }[];
  /** How much dirty output is allowed before it counts as a mistake. */
  limit?: number;
}

/** What each game brings. The first building is there from the start. */
export interface NetworkTheme {
  start: string;
  /** What one link carries at each level. */
  links: [number, number, number];
  buildings: Record<string, Building>;
  rounds: NetworkRound[];
}

export interface Place {
  id: number;
  /** In cells. The map is 5 wide and 3 high, and stands on its side on a phone. */
  x: number;
  y: number;
}

export interface Node extends Place {
  kind: "home" | "building";
  building?: string;
  /** Homes only. */
  demand: number;
  served: number;
  /** From 0 to 1. Full means the place goes dark. */
  stress: number;
  outages: number;
  why?: Reason;
  /** Stores only. */
  charge: number;
  /** Output used, for buildings. */
  used: number;
  born: number;
}

export interface Connection {
  a: number;
  b: number;
  level: number;
  flow: number;
}

export interface Trouble {
  kind: TroubleKind;
  at: number;
  until: number;
  /** The node or link it hits, chosen when the warning goes out. Null means everything. */
  node: number | null;
  link: [number, number] | null;
  warned: boolean;
  started: boolean;
}

/** Why a place went dark. Each has its own explanation. */
export type Reason = "noRoute" | "linkFull" | "noSupply" | "trouble";

export type EventKind =
  | "newHome"
  | "short"
  | "outage"
  | "overLimit"
  | "linked"
  | "upgraded"
  | "built"
  | `${TroubleKind}Warning`
  | TroubleKind;

export interface NetworkState {
  round: number;
  time: number;
  seconds: number;
  status: "playing" | "won" | "lost";
  money: number;
  nodes: Node[];
  links: Connection[];
  pads: Place[];
  /** Places that will join later. */
  coming: { at: number; place: Place }[];
  troubles: Trouble[];
  builds: string[];
  demand: [number, number];
  limit: number | null;
  dirt: number;
  overLimit: number;
  mistakes: number;
  event: { id: number; kind: EventKind; node?: number } | null;
}

export type Held = { kind: "node"; id: number } | { kind: "build"; id: string };
export type Target = Held | { kind: "pad"; id: number };

export const LIVES = 3;
export const LINK_LEVELS = 3;
const WARNING_SECONDS = 12;
/** How long a place lasts with nothing at all. */
const PATIENCE_SECONDS = 18;
const RECOVERY_SECONDS = 9;
const INCOME = 0.32;
const PRICE_PER_CELL = 18;
const RUSH = 1.6;
const SPIKE = 2.5;
const STORM_SUN = 0.35;

const isHome = (node: Node) => node.kind === "home";
export const active = (state: NetworkState, kind: TroubleKind) =>
  state.troubles.find((t) => t.kind === kind && t.started && state.time < t.until);

export const linkBetween = (state: NetworkState, a: number, b: number) =>
  state.links.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));

export const isBlocked = (state: NetworkState, link: Connection) => {
  const blocked = active(state, "blocked")?.link;
  return !!blocked && link.a === blocked[0] && link.b === blocked[1];
};

const isCrashed = (state: NetworkState, node: Node) => active(state, "crash")?.node === node.id;

/** What a building can give right now. */
export function outputOf(theme: NetworkTheme, state: NetworkState, node: Node): number {
  const building = node.building ? theme.buildings[node.building] : null;
  if (!building || isCrashed(state, node)) return 0;
  if (building.store) return 0;
  if (!building.sun) return building.output;
  if (active(state, "night")) return 0;
  return building.output * (active(state, "storm") ? STORM_SUN : 1);
}

const linkCapacity = (theme: NetworkTheme, state: NetworkState, link: Connection) =>
  isBlocked(state, link) ? 0 : theme.links[link.level - 1];

/** How full a link is, from 0 to 1. */
export const load = (theme: NetworkTheme, state: NetworkState, link: Connection) =>
  link.flow / Math.max(1, linkCapacity(theme, state, link));

/**
 * Shares out the supply. Clean sources go first, then stores, then dirty ones, and whatever clean
 * supply is left fills the stores.
 */
function share(theme: NetworkTheme, state: NetworkState, seconds: number): NetworkState {
  const { nodes } = state;
  const count = nodes.length + 2;
  const from = nodes.length;
  const to = from + 1;
  const room = Array.from({ length: count }, () => new Array<number>(count).fill(0));
  const links = state.links.map((link) => {
    const a = nodes.findIndex((n) => n.id === link.a);
    const b = nodes.findIndex((n) => n.id === link.b);
    const capacity = linkCapacity(theme, state, link);
    room[a][b] = capacity;
    room[b][a] = capacity;
    return { link, a, b, capacity };
  });

  /** Sends as much as possible, by the shortest way first. */
  const send = () => {
    for (;;) {
      const before = new Array<number>(count).fill(-1);
      const queue = [from];
      before[from] = from;
      for (const at of queue)
        for (let next = 0; next < count; next += 1)
          if (before[next] < 0 && room[at][next] > 0.001) {
            before[next] = at;
            queue.push(next);
          }
      if (before[to] < 0) return;
      let amount = Infinity;
      for (let at = to; at !== from; at = before[at])
        amount = Math.min(amount, room[before[at]][at]);
      for (let at = to; at !== from; at = before[at]) {
        room[before[at]][at] -= amount;
        room[at][before[at]] += amount;
      }
    }
  };

  const used = new Array<number>(nodes.length).fill(0);
  const open = (kind: "clean" | "store" | "dirty") => {
    const given = nodes.map((node) => {
      const building = node.building ? theme.buildings[node.building] : null;
      if (!building) return 0;
      const own = building.store ? "store" : building.dirty ? "dirty" : "clean";
      if (own !== kind) return 0;
      return building.store
        ? Math.min(building.output, node.charge / seconds || 0)
        : outputOf(theme, state, node);
    });
    given.forEach((amount, i) => (room[from][i] = amount));
    send();
    const left = given.map((_, i) => room[from][i]);
    given.forEach((amount, i) => {
      used[i] += amount - left[i];
      room[from][i] = 0;
    });
    return left;
  };

  nodes.forEach((node, i) => {
    if (isHome(node)) room[i][to] = node.demand;
  });
  const spare = open("clean");
  open("store");
  open("dirty");
  const served = nodes.map((node, i) => (isHome(node) ? node.demand - room[i][to] : 0));

  // The clean supply nobody needed fills the stores.
  nodes.forEach((node, i) => {
    const building = node.building ? theme.buildings[node.building] : null;
    room[i][to] =
      building?.store && used[i] === 0
        ? Math.min(building.output, (building.store - node.charge) / seconds)
        : 0;
  });
  const asked = nodes.map((_, i) => room[i][to]);
  spare.forEach((amount, i) => (room[from][i] = amount));
  send();

  return {
    ...state,
    nodes: nodes.map((node, i) => {
      const building = node.building ? theme.buildings[node.building] : null;
      const filled = building?.store ? asked[i] - room[i][to] : 0;
      return {
        ...node,
        served: served[i],
        used: building && !building.store ? used[i] + (spare[i] - room[from][i]) : used[i],
        charge: node.charge + (filled - (building?.store ? used[i] : 0)) * seconds,
      };
    }),
    links: links.map(({ link, a, b, capacity }) => ({
      ...link,
      flow: Math.abs(room[a][b] - capacity),
    })),
  };
}

const TICK = 0.2;
const settle = (theme: NetworkTheme, state: NetworkState) => {
  // A very short moment, so that looking at the map does not fill or empty a store.
  const charges = state.nodes.map((n) => n.charge);
  const next = share(theme, state, TICK);
  return { ...next, nodes: next.nodes.map((n, i) => ({ ...n, charge: charges[i] })) };
};

const withEvent = (state: NetworkState, kind: EventKind, node?: number): NetworkState => ({
  ...state,
  event: { id: (state.event?.id ?? 0) + 1, kind, node },
});

const newNode = (place: Place, time: number, building?: string): Node => ({
  ...place,
  kind: building ? "building" : "home",
  building,
  demand: 0,
  served: 0,
  stress: 0,
  outages: 0,
  charge: 0,
  used: 0,
  born: time,
});

const WIDTH = 5;
const HEIGHT = 3;

function emptyState(round: NetworkRound, index: number): NetworkState {
  return {
    round: index,
    time: 0,
    seconds: round.seconds,
    status: "playing",
    money: round.money,
    nodes: [],
    links: [],
    pads: [],
    coming: [],
    troubles: [],
    builds: round.builds,
    demand: round.demand,
    limit: round.limit ?? null,
    dirt: 0,
    overLimit: 0,
    mistakes: 0,
    event: null,
  };
}

export function createRound(
  theme: NetworkTheme,
  index: number,
  random: () => number = Math.random
): NetworkState {
  const round = theme.rounds[index];
  const places: Place[] = Array.from({ length: WIDTH * HEIGHT }, (_, id) => ({
    id,
    x: (id % WIDTH) + 0.5 + (random() - 0.5) * 0.3,
    y: Math.floor(id / WIDTH) + 0.5 + (random() - 0.5) * 0.3,
  }));
  const middle = Math.floor(WIDTH * 1.5);
  const start = random() < 0.5 ? middle - 1 : middle + 1;
  const distance = (p: Place) => Math.hypot(p.x - places[start].x, p.y - places[start].y);
  const free = shuffle(
    places.filter((p) => p.id !== start),
    random
  );
  // The first two places are close, so a new student can always connect them.
  const near = free.filter((p) => distance(p) < 1.7).slice(0, 2);
  const homes = [...near, ...free.filter((p) => !near.includes(p))].slice(0, round.homes);
  const pads = free.filter((p) => !homes.includes(p)).slice(0, round.builds.length > 0 ? 5 : 0);
  const gap = (round.seconds * 0.6) / Math.max(1, round.homes - 2);

  const state: NetworkState = {
    ...emptyState(round, index),
    nodes: [newNode(places[start], 0, theme.start), ...homes.slice(0, 2).map((p) => newNode(p, 0))],
    pads,
    coming: homes.slice(2).map((place, i) => ({ at: 8 + i * gap, place })),
    troubles: round.troubles.map(({ kind, at, lasts }) => ({
      kind,
      at,
      until: at + lasts,
      node: null,
      link: null,
      warned: false,
      started: false,
    })),
  };
  return step(theme, state, 0);
}

/** A small map for Dreamy's lesson: one source and two places, and one link to pay for. */
export function createPractice(theme: NetworkTheme): NetworkState {
  const round = theme.rounds[0];
  const base = emptyState({ ...round, money: 150, homes: 2, troubles: [], builds: [] }, 0);
  return step(
    theme,
    {
      ...base,
      demand: [4, 0],
      nodes: [
        newNode({ id: 0, x: 1.5, y: 1.4 }, 0, theme.start),
        newNode({ id: 1, x: 2.8, y: 0.8 }, 0),
        newNode({ id: 2, x: 3.9, y: 1.5 }, 0),
      ],
    },
    0
  );
}

export const shareDone = (state: NetworkState) => Math.min(1, state.time / state.seconds);

export function linkPrice(state: NetworkState, a: number, b: number): number {
  const [from, to] = [a, b].map((id) => state.nodes.find((n) => n.id === id)!);
  return Math.round((Math.hypot(from.x - to.x, from.y - to.y) * PRICE_PER_CELL) / 5) * 5;
}

export function canDrop(
  theme: NetworkTheme,
  state: NetworkState,
  held: Held,
  target: Target
): boolean {
  if (state.status !== "playing") return false;
  if (held.kind === "build")
    return (
      target.kind === "pad" &&
      state.builds.includes(held.id) &&
      state.pads.some((p) => p.id === target.id) &&
      state.money >= theme.buildings[held.id].cost
    );
  if (target.kind !== "node" || target.id === held.id) return false;
  const known = [held.id, target.id].every((id) => state.nodes.some((n) => n.id === id));
  if (!known) return false;
  const link = linkBetween(state, held.id, target.id);
  return (link?.level ?? 0) < LINK_LEVELS && state.money >= linkPrice(state, held.id, target.id);
}

export function drop(
  theme: NetworkTheme,
  state: NetworkState,
  held: Held,
  target: Target
): NetworkState {
  if (!canDrop(theme, state, held, target)) return state;
  if (held.kind === "build") {
    const pad = state.pads.find((p) => p.id === target.id)!;
    return withEvent(
      settle(theme, {
        ...state,
        money: state.money - theme.buildings[held.id].cost,
        pads: state.pads.filter((p) => p !== pad),
        nodes: [...state.nodes, newNode(pad, state.time, held.id)],
      }),
      "built",
      pad.id
    );
  }
  const to = target.id as number;
  const link = linkBetween(state, held.id, to);
  const links = link
    ? state.links.map((l) => (l === link ? { ...l, level: l.level + 1 } : l))
    : [...state.links, { a: held.id, b: to, level: 1, flow: 0 }];
  const money = state.money - linkPrice(state, held.id, to);
  return withEvent(settle(theme, { ...state, money, links }), link ? "upgraded" : "linked", to);
}

/** Everything that can be reached over open links. */
export function reachable(state: NetworkState, start: number): Set<number> {
  const found = new Set([start]);
  for (const at of found)
    for (const link of state.links) {
      if (isBlocked(state, link)) continue;
      if (link.a === at) found.add(link.b);
      if (link.b === at) found.add(link.a);
    }
  return found;
}

/** Why a place is not getting what it needs. */
export function reasonFor(theme: NetworkTheme, state: NetworkState, home: Node): Reason {
  const linked = state.links.some((l) => l.a === home.id || l.b === home.id);
  if (!linked) return "noRoute";
  const around = reachable(state, home.id);
  const near = state.nodes.filter((n) => around.has(n.id));
  const buildings = near.filter((n) => n.building);
  if (buildings.length === 0) return active(state, "blocked") ? "trouble" : "noRoute";
  const supply = buildings.reduce((sum, n) => sum + outputOf(theme, state, n), 0);
  const wanted = near.reduce((sum, n) => sum + n.demand, 0);
  if (supply >= wanted) return "linkFull";
  return state.troubles.some((t) => t.started && state.time < t.until) ? "trouble" : "noSupply";
}

/** Moves the clock forward by a number of seconds. */
export function step(theme: NetworkTheme, state: NetworkState, seconds: number): NetworkState {
  if (state.status !== "playing") return state;
  let next: NetworkState = { ...state, time: state.time + seconds };

  const joined = next.coming.filter(({ at }) => at <= next.time);
  if (joined.length > 0) {
    next = withEvent(
      {
        ...next,
        coming: next.coming.filter(({ at }) => at > next.time),
        nodes: [...next.nodes, ...joined.map(({ place }) => newNode(place, next.time))],
      },
      "newHome",
      joined[0].place.id
    );
  }

  for (const trouble of next.troubles) {
    if (!trouble.warned && next.time >= trouble.at - WARNING_SECONDS) {
      const homes = next.nodes.filter(isHome);
      const busiest = [...next.links].sort((a, b) => b.flow - a.flow)[0];
      const hardest = [...next.nodes].filter((n) => n.building).sort((a, b) => b.used - a.used)[0];
      const target: Partial<Trouble> =
        trouble.kind === "spike"
          ? { node: homes[Math.floor(next.time * 7) % homes.length].id }
          : trouble.kind === "crash"
            ? { node: hardest.id }
            : trouble.kind === "blocked" && busiest
              ? { link: [busiest.a, busiest.b] }
              : {};
      const troubles = next.troubles.map((t) =>
        t === trouble ? { ...t, ...target, warned: true } : t
      );
      next = withEvent({ ...next, troubles }, `${trouble.kind}Warning`, target.node ?? undefined);
    } else if (trouble.warned && !trouble.started && next.time >= trouble.at) {
      const troubles = next.troubles.map((t) => (t === trouble ? { ...t, started: true } : t));
      next = withEvent({ ...next, troubles }, trouble.kind, trouble.node ?? undefined);
    }
  }

  const [base, growth] = next.demand;
  const rush = active(next, "rush") ? RUSH : 1;
  const spiking = active(next, "spike")?.node;
  next.nodes = next.nodes.map((node) =>
    isHome(node)
      ? {
          ...node,
          demand: Math.round(
            (base + (growth * next.time) / next.seconds) * rush * (node.id === spiking ? SPIKE : 1)
          ),
        }
      : node
  );
  const wasShort = new Set(
    state.nodes.filter((n) => isHome(n) && n.served < n.demand - 0.01).map((n) => n.id)
  );
  next = seconds > 0 ? share(theme, next, seconds) : settle(theme, next);

  let income = 0;
  let nowShort: number | null = null;
  let dark: number | null = null;
  next.nodes = next.nodes.map((node) => {
    if (!isHome(node)) return node;
    income += node.served;
    const missing = 1 - node.served / node.demand;
    if (missing < 0.01)
      return { ...node, stress: Math.max(0, node.stress - seconds / RECOVERY_SECONDS) };
    if (!wasShort.has(node.id) && node.born < next.time) nowShort = node.id;
    const stress = node.stress + (missing * seconds) / PATIENCE_SECONDS;
    if (stress < 1) return { ...node, stress };
    dark = node.id;
    return {
      ...node,
      stress: 0,
      outages: node.outages + 1,
      why: node.why ?? reasonFor(theme, next, node),
    };
  });
  next.money += income * INCOME * seconds;

  if (next.limit !== null) {
    const dirt = next.nodes.reduce(
      (sum, n) => sum + (n.building && theme.buildings[n.building].dirty ? n.used * seconds : 0),
      0
    );
    next.dirt += dirt;
    if (next.dirt >= next.limit) {
      next = withEvent(
        { ...next, dirt: 0, overLimit: next.overLimit + 1, mistakes: next.mistakes + 1 },
        "overLimit"
      );
    }
  }

  if (dark !== null) next = withEvent({ ...next, mistakes: next.mistakes + 1 }, "outage", dark);
  else if (nowShort !== null) next = withEvent(next, "short", nowShort);

  if (next.mistakes >= LIVES) return { ...next, status: "lost" };
  return next.time >= next.seconds ? { ...next, status: "won" } : next;
}

/** The trouble to show as a forecast: what is happening now, or what comes next. */
export function forecast(state: NetworkState) {
  return state.troubles
    .filter((t) => t.warned && state.time < t.until)
    .map((t) => ({
      kind: t.kind,
      started: t.started,
      seconds: Math.ceil((t.started ? t.until : t.at) - state.time),
      node: t.node,
      link: t.link,
    }));
}
