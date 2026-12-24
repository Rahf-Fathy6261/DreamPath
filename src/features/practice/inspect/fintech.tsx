import {
  Banknote,
  BookOpen,
  CalendarX2,
  Coffee,
  Dices,
  KeyRound,
  PackageCheck,
  PiggyBank,
  Shirt,
  Sprout,
  TrendingUp,
  Wine,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { Business, Deal, FintechView } from "@/content/games/islamic-fintech";
import { Person } from "@/features/practice/games/Person";
import type { Part } from "@/features/practice/inspect/engine";
import type { InspectLooks } from "@/features/practice/inspect/InspectBoard";

const SHOPS: Record<Business, LucideIcon> = {
  cafe: Coffee,
  farm: Sprout,
  books: BookOpen,
  clothes: Shirt,
  repair: Wrench,
  casino: Dices,
  bar: Wine,
};
const DEALS: Record<Exclude<Deal, "share">, LucideIcon> = {
  resale: PackageCheck,
  lease: KeyRound,
  interest: TrendingUp,
  lateInterest: CalendarX2,
};

const viewOf = (part: Part) => part.view as FintechView;
const dealText = (view: Extract<FintechView, { kind: "deal" }>, labels: Record<string, string>) =>
  labels[view.deal].replace("{n}", String(view.percent));

/** A bank hall with pointed arches, lanterns and a star pattern. */
function Wall() {
  return (
    <svg
      viewBox="0 0 1000 300"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full bg-scene-wall"
    >
      <defs>
        <pattern id="bank-stars" width="46" height="46" patternUnits="userSpaceOnUse">
          <path
            d="M23 5l5.5 12.5L41 23l-12.5 5.5L23 41l-5.5-12.5L5 23l12.5-5.5zM12 12h22v22H12z"
            fill="none"
            className="stroke-scene-chair"
            strokeWidth="1.6"
          />
        </pattern>
      </defs>
      <path d="M0 0h1000v300H0z" fill="url(#bank-stars)" opacity=".7" />
      {Array.from({ length: 6 }, (_, n) => (
        <g key={n} transform={`translate(${n * 172 + 8} 34)`}>
          <path
            d="M0 250V110Q4 46 72 0q68 46 72 110v140z"
            className="fill-scene-wall-dark stroke-scene-metal"
            strokeWidth="5"
          />
          <path d="M18 250V116q4-52 54-90 50 38 54 90v134z" className="fill-scene-night" />
          <path d="M72 30v44" className="stroke-scene-metal" strokeWidth="2.5" />
          <path d="M60 74h24l5 20-17 14-17-14z" className="fill-scene-sun" />
        </g>
      ))}
    </svg>
  );
}

function PartView({ part, labels }: { part: Part; labels: Record<string, string> }) {
  const view = viewOf(part);
  if (view.kind === "business") {
    const Icon = SHOPS[view.business];
    return (
      <>
        <span className="flex w-20 flex-col sm:w-28 items-center overflow-hidden rounded-xl border-2 border-person-ink bg-scene-day">
          <svg viewBox="0 0 112 18" className="block w-full" aria-hidden="true">
            <path
              d="M0 0h112v9q-8 10-16 0-8 10-16 0-8 10-16 0-8 10-16 0-8 10-16 0-8 10-16 0-8 10-16 0z"
              className="fill-person-cloth-6"
            />
          </svg>
          <Icon className="my-1 h-7 w-7 sm:my-2 sm:h-11 sm:w-11" strokeWidth={1.6} />
        </span>
        <span className="text-base leading-tight font-bold">{labels[view.business]}</span>
      </>
    );
  }
  if (view.kind === "deal") {
    const Icon = view.deal === "share" ? null : DEALS[view.deal];
    return (
      <>
        {Icon ? (
          <Icon className="h-10 w-10 sm:h-14 sm:w-14 text-scene-chair" strokeWidth={1.6} />
        ) : (
          <span
            className="h-11 w-11 sm:h-16 sm:w-16 rounded-full border-2 border-person-ink"
            style={{
              background: `conic-gradient(var(--scene-sun) ${view.percent}%, var(--scene-leaf) 0)`,
            }}
          />
        )}
        <span className="text-xs leading-tight font-bold sm:text-base">
          {dealText(view, labels)}
        </span>
      </>
    );
  }
  if (view.kind === "id") {
    return (
      <span className="flex w-full max-w-56 items-center gap-3 rounded-xl border-2 border-person-ink bg-scene-day p-1 sm:p-2">
        <span className="h-14 w-12 shrink-0 sm:h-22 sm:w-18 overflow-hidden rounded-lg bg-scene-sheet">
          <Person look={view.photo} pose="bust" className="h-full w-full" />
        </span>
        <span className="flex-1 space-y-2">
          <span className="block h-2 rounded-full bg-person-ink/60" />
          <span className="block h-2 w-3/4 rounded-full bg-person-ink/40" />
          <span className="block h-2 w-1/2 rounded-full bg-person-ink/40" />
        </span>
      </span>
    );
  }
  return (
    <>
      {view.split ? (
        <span className="grid grid-cols-6 gap-1 sm:grid-cols-4">
          {Array.from({ length: 12 }, (_, n) => (
            <Banknote key={n} className="h-4 w-4 fill-scene-bad sm:h-6 sm:w-6" strokeWidth={1.4} />
          ))}
        </span>
      ) : (
        <PiggyBank className="h-10 w-10 sm:h-14 sm:w-14 fill-scene-good" strokeWidth={1.4} />
      )}
      <span className="text-sm leading-tight font-bold">
        {view.split ? labels.split : labels.savings}
      </span>
    </>
  );
}

export const FINTECH_LOOKS: InspectLooks = {
  Wall,
  PartView,
  describe: (part, labels) => {
    const view = viewOf(part);
    if (view.kind === "business") return labels[view.business];
    if (view.kind === "deal") return dealText(view, labels);
    // Comparing two faces cannot be done by ear, so the result is said out loud.
    if (view.kind === "id") return part.bad ? labels.otherPerson : labels.samePerson;
    return view.split ? labels.split : labels.savings;
  },
};
