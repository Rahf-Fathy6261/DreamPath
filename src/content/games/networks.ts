import type { NetworkTheme } from "@/features/practice/network/engine";

/** Round 1 grows, round 2 brings a rush for one app, round 3 takes a data centre down. */
export const CLOUD_THEME: NetworkTheme = {
  start: "centre",
  links: [4, 9, 16],
  buildings: {
    centre: { id: "centre", output: 16, cost: 0 },
    server: { id: "server", output: 10, cost: 70 },
  },
  rounds: [
    { seconds: 75, money: 110, homes: 4, demand: [2, 3], builds: ["server"], troubles: [] },
    {
      seconds: 95,
      money: 120,
      homes: 5,
      demand: [2, 3],
      builds: ["server"],
      troubles: [
        { kind: "spike", at: 34, lasts: 14 },
        { kind: "spike", at: 70, lasts: 14 },
      ],
    },
    {
      seconds: 110,
      money: 130,
      homes: 5,
      demand: [2, 3],
      builds: ["server"],
      troubles: [
        { kind: "crash", at: 42, lasts: 16 },
        { kind: "spike", at: 68, lasts: 12 },
        { kind: "crash", at: 90, lasts: 14 },
      ],
    },
  ],
};

/** Round 2 brings the festival rush, round 3 floods the busiest road. */
export const LOGISTICS_THEME: NetworkTheme = {
  start: "port",
  links: [4, 9, 16],
  buildings: {
    port: { id: "port", output: 16, cost: 0 },
    depot: { id: "depot", output: 8, cost: 65 },
    warehouse: { id: "warehouse", output: 10, cost: 45, store: 110 },
  },
  rounds: [
    { seconds: 75, money: 110, homes: 4, demand: [2, 3], builds: ["depot"], troubles: [] },
    {
      seconds: 95,
      money: 120,
      homes: 5,
      demand: [2, 3],
      builds: ["depot", "warehouse"],
      troubles: [
        { kind: "rush", at: 36, lasts: 14 },
        { kind: "rush", at: 74, lasts: 14 },
      ],
    },
    {
      seconds: 110,
      money: 160,
      homes: 5,
      demand: [2, 2],
      builds: ["depot", "warehouse"],
      troubles: [
        { kind: "blocked", at: 40, lasts: 20 },
        { kind: "rush", at: 66, lasts: 12 },
        { kind: "blocked", at: 86, lasts: 20 },
      ],
    },
  ],
};

/** Round 2 brings the night, round 3 storms, and a gas plant with a carbon limit. */
export const ENERGY_THEME: NetworkTheme = {
  start: "solar",
  links: [8, 14, 22],
  buildings: {
    solar: { id: "solar", output: 16, cost: 55, sun: true },
    wind: { id: "wind", output: 6, cost: 75 },
    battery: { id: "battery", output: 14, cost: 40, store: 220 },
    gas: { id: "gas", output: 14, cost: 50, dirty: true },
  },
  rounds: [
    { seconds: 75, money: 110, homes: 4, demand: [2, 3], builds: ["solar"], troubles: [] },
    {
      seconds: 126,
      money: 190,
      homes: 4,
      demand: [2, 1.5],
      builds: ["solar", "battery", "wind"],
      troubles: [
        { kind: "night", at: 40, lasts: 19 },
        { kind: "night", at: 72, lasts: 19 },
        { kind: "night", at: 104, lasts: 19 },
      ],
    },
    {
      seconds: 126,
      money: 190,
      homes: 5,
      demand: [2, 2],
      builds: ["solar", "battery", "wind", "gas"],
      troubles: [
        { kind: "night", at: 40, lasts: 19 },
        { kind: "storm", at: 70, lasts: 22 },
        { kind: "night", at: 103, lasts: 19 },
      ],
      limit: 220,
    },
  ],
};
