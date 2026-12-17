import { PEOPLE } from "@/content/games/people";
import type { InspectTheme } from "@/features/practice/inspect/engine";

export type CyberView =
  | { kind: "sender"; address: string }
  | { kind: "file"; name: string }
  | { kind: "login"; from: string; to: string; minutes: number; far: boolean }
  | { kind: "locked"; virus: boolean };

/** Everyone at the company has an address that ends like this. */
export const COMPANY = "@bintang.my";
const FAKES = ["@b1ntang.my", "@bintang-my.com", "@bintamg.my", "@blntang.my", "@bintang.my.co"];
const GOOD_FILES = ["report.pdf", "photo.png", "budget.xlsx", "URGENT.pdf", "slides.pptx"];
const BAD_FILES = ["invoice.pdf.exe", "prize.exe", "photo.png.exe", "salary.exe", "update.bat"];
/** Two places, the minutes between the two sign-ins, and whether that trip is possible. */
type Trip = readonly [from: string, to: string, minutes: number];
const GOOD_TRIPS: Trip[] = [
  ["Kuala Lumpur", "Ipoh", 180],
  ["Johor Bahru", "Melaka", 200],
  ["Penang", "Ipoh", 150],
  ["Kuala Lumpur", "London", 960],
];
const BAD_TRIPS: Trip[] = [
  ["Kuala Lumpur", "London", 20],
  ["Penang", "Tokyo", 35],
  ["Kuching", "Cairo", 50],
  ["Ipoh", "New York", 15],
];

const pick = <T>(items: readonly T[], random: () => number) =>
  items[Math.floor(random() * items.length)];

export const CYBER_THEME: InspectTheme = {
  people: PEOPLE,
  wordCount: 6,
  rules: [
    ["sender", "file"],
    ["sender", "file", "login"],
    ["sender", "file", "login", "locked"],
  ],
  makePart: (id, bad, _visitor, random): CyberView => {
    if (id === "sender") {
      const user = pick(["hr", "it", "finance", "sales", "admin"], random);
      return { kind: "sender", address: user + (bad ? pick(FAKES, random) : COMPANY) };
    }
    if (id === "file") return { kind: "file", name: pick(bad ? BAD_FILES : GOOD_FILES, random) };
    if (id === "login") {
      const [from, to, minutes] = pick(bad ? BAD_TRIPS : GOOD_TRIPS, random);
      return { kind: "login", from, to, minutes, far: bad || minutes > 500 };
    }
    return { kind: "locked", virus: bad };
  },
};
