import { describe, expect, it } from "vitest";
import { CLOUD_THEME, ENERGY_THEME, LOGISTICS_THEME } from "@/content/games/networks";
import {
  canDrop,
  createPractice,
  createRound,
  drop,
  isBlocked,
  linkBetween,
  linkPrice,
  load,
  outputOf,
  reachable,
  step,
  type NetworkState,
  type NetworkTheme,
} from "@/features/practice/network/engine";
import { SEEDS, playRound, seeded, summarize } from "./game-players";

const THEMES = { cloud: CLOUD_THEME, logistics: LOGISTICS_THEME, energy: ENERGY_THEME };
const node = (id: number) => ({ kind: "node" as const, id });

const run = (theme: NetworkTheme, state: NetworkState, seconds: number) => {
  for (let i = 0; i < seconds * 5; i += 1) state = step(theme, state, 0.2);
  return state;
};

describe("network rules", () => {
  it("supplies through other places, up to what the first link carries", () => {
    let state = createPractice(CLOUD_THEME);
    state = drop(CLOUD_THEME, state, node(0), node(1));
    expect(state.nodes[1]).toMatchObject({ demand: 4, served: 4 });
    state = drop(CLOUD_THEME, state, node(1), node(2));
    expect(state.nodes[1].served + state.nodes[2].served).toBe(4);
    state = drop(CLOUD_THEME, state, node(1), node(0));
    expect(state.nodes[1].served + state.nodes[2].served).toBe(8);
    expect(linkBetween(state, 0, 1)!.level).toBe(2);
  });

  it("charges for distance, and refuses what cannot be paid for", () => {
    const state = createPractice(CLOUD_THEME);
    expect(linkPrice(state, 0, 2)).toBeGreaterThan(linkPrice(state, 0, 1));
    const poor = { ...state, money: 5 };
    expect(canDrop(CLOUD_THEME, poor, node(0), node(1))).toBe(false);
    expect(drop(CLOUD_THEME, poor, node(0), node(1))).toBe(poor);
  });

  it("counts places going dark together as one mistake, and says why", () => {
    const state = run(CLOUD_THEME, createPractice(CLOUD_THEME), 19);
    expect(state.mistakes).toBe(1);
    expect(state.nodes[1]).toMatchObject({ outages: 1, why: "noRoute" });
  });

  it("fills a battery by day and empties it at night", () => {
    let state = createPractice(ENERGY_THEME);
    state = { ...state, money: 500, builds: ["battery"], pads: [{ id: 9, x: 2, y: 2 }] };
    state = drop(ENERGY_THEME, state, { kind: "build", id: "battery" }, { kind: "pad", id: 9 });
    state = drop(ENERGY_THEME, state, node(0), node(1));
    state = run(ENERGY_THEME, drop(ENERGY_THEME, state, node(0), node(9)), 10);
    const full = state.nodes.at(-1)!.charge;
    expect(full).toBeGreaterThan(30);
    const night = { kind: "night" as const, at: 0, until: 99, node: null, link: null };
    state = { ...state, troubles: [{ ...night, warned: true, started: true }] };
    state = run(ENERGY_THEME, state, 4);
    expect(state.nodes[1].served).toBe(4);
    expect(state.nodes.at(-1)!.charge).toBeLessThan(full);
  });

  it("starts with two places that can both be afforded", () => {
    for (const theme of Object.values(THEMES))
      for (const seed of SEEDS) {
        const state = createRound(theme, 0, seeded(seed));
        const [source, a, b] = state.nodes.map((n) => n.id);
        expect(linkPrice(state, source, a) + linkPrice(state, source, b)).toBeLessThan(state.money);
      }
  });
});

/* Imaginary students. One move every few seconds. */
type Player = (theme: NetworkTheme) => (state: NetworkState) => NetworkState;

/** The cheapest new link between two groups of nodes. */
function join(theme: NetworkTheme, state: NetworkState, from: number[], to: number[]) {
  const pairs = from.flatMap((a) => to.map((b) => [a, b] as const));
  const free = pairs.filter(([a, b]) => a !== b && !linkBetween(state, a, b));
  const best = free.sort((p, q) => linkPrice(state, ...p) - linkPrice(state, ...q))[0];
  return best ? drop(theme, state, node(best[0]), node(best[1])) : state;
}

const careful =
  (wish: string[], { backup = true, reserve = 35 } = {}): Player =>
  (theme) =>
  (state) => {
    const ids = state.nodes.map((n) => n.id);
    const homes = state.nodes.filter((n) => n.kind === "home");
    const main = reachable({ ...state, troubles: [] }, ids[0]);
    const lonely = ids.filter((id) => !main.has(id));
    if (lonely.length > 0) return join(theme, state, lonely, [...main]);

    // A road is about to flood: find another way round.
    const threat = state.troubles.find((t) => t.link && t.warned && state.time < t.until)?.link;
    if (threat && backup) {
      const links = state.links.filter((l) => !(l.a === threat[0] && l.b === threat[1]));
      const safe = reachable({ ...state, links, troubles: [] }, ids[0]);
      const cut = ids.filter((id) => !safe.has(id));
      if (cut.length > 0) return join(theme, state, cut, [...safe]);
    }

    const short = homes.some((h) => h.served < h.demand - 0.01);
    const wanted = homes.reduce((sum, h) => sum + h.demand, 0);
    const supply = state.nodes.reduce((sum, n) => sum + outputOf(theme, state, n), 0);
    const rich = (price: number) => state.money >= price + (short ? 0 : reserve);
    const full = state.links
      .filter((l) => load(theme, state, l) > 0.99 && l.level < 3 && !isBlocked(state, l))
      .sort((a, b) => linkPrice(state, a.a, a.b) - linkPrice(state, b.a, b.b))[0];
    const widen = () =>
      rich(linkPrice(state, full.a, full.b))
        ? drop(theme, state, node(full.a), node(full.b))
        : state;
    if (short && supply >= wanted && full) return widen();

    const have = state.nodes.map((n) => n.building);
    const next = wish.find((id) => {
      if (!state.builds.includes(id)) return false;
      const at = have.indexOf(id);
      if (at >= 0) have.splice(at, 1);
      return at < 0;
    });
    const early = state.round > 0 || supply < wanted * 1.25;
    if (next && state.pads.length > 0 && early) {
      const away = (p: { x: number; y: number }) =>
        Math.min(...state.nodes.map((n) => Math.hypot(n.x - p.x, n.y - p.y)));
      const pad = [...state.pads].sort((p, q) => away(p) - away(q))[0];
      if (rich(theme.buildings[next].cost))
        return drop(theme, state, { kind: "build", id: next }, { kind: "pad", id: pad.id });
      return state;
    }
    if (full) return widen();
    const weak = homes.find(
      (h) => state.links.filter((l) => l.a === h.id || l.b === h.id).length < 2
    );
    return backup && weak && state.money > 90 ? join(theme, state, [weak.id], ids) : state;
  };

const PLANS: Record<keyof typeof THEMES, string[]> = {
  cloud: ["server", "server", "server"],
  logistics: ["depot", "warehouse", "depot", "warehouse"],
  energy: ["battery", "solar", "battery", "gas", "solar", "wind"],
};

describe.each(Object.entries(THEMES))("%s difficulty", (name, theme) => {
  const play = (round: number, player: Player, pace: number) =>
    summarize(
      SEEDS.map((seed) =>
        playRound(
          createRound(theme, round, seeded(seed)),
          (state, seconds) => step(theme, state, seconds),
          player(theme),
          pace
        )
      )
    );
  const good = careful(PLANS[name as keyof typeof THEMES]);
  const linksOnly = careful([], { backup: false });

  const perRound = [0, 1, 2] as const;

  it.each(perRound)("lets a careful student win round %i, usually well", (round) => {
    const result = play(round, good, 2.5);
    expect(result.won).toBeGreaterThan(0.75);
    expect(result.good).toBeGreaterThan(0.7);
    expect(play(round, good, 5).won).toBeGreaterThan(0.7);
  });

  it("gets harder, so that the last round is not always clean", () => {
    expect(play(2, good, 2.5).clean).toBeLessThan(play(0, good, 2.5).clean);
  });

  it("is not won by links alone once round 2 starts, or by doing nothing", () => {
    expect(play(1, linksOnly, 2.5).won).toBeLessThan(0.1);
    expect(play(2, linksOnly, 2.5).good).toBeLessThan(0.1);
    for (const round of perRound) expect(play(round, () => (s) => s, 2).won).toBe(0);
  });

  it("takes about 4 to 8 minutes", () => {
    const minutes = theme.rounds.reduce((sum, round) => sum + round.seconds, 0) / 60;
    expect(minutes).toBeGreaterThan(4);
    expect(minutes).toBeLessThan(8);
  });

  if (name === "energy")
    it("makes a grid of gas plants break the carbon limit", () => {
      expect(play(2, careful(["gas", "gas", "gas"]), 2.5).won).toBeLessThan(0.2);
    });
  if (name === "logistics")
    it("rewards a second road before the flood", () => {
      const trusting = careful(PLANS.logistics, { backup: false });
      expect(play(2, trusting, 2.5).clean).toBeLessThan(play(2, good, 2.5).clean - 0.3);
    });
});
