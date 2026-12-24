import type { ReactNode } from "react";
import {
  Cake,
  Coffee,
  Disc3,
  Droplets,
  Fish,
  Flame,
  Flower2,
  Gamepad2,
  Layers,
  Paintbrush,
  Puzzle,
  Scissors,
  Shirt,
  Sun,
  Zap,
  BookOpen,
  type LucideIcon,
} from "lucide-react";
import type { Test } from "@/features/practice/investigate/engine";
import type {
  InvestigateLooks,
  PictureProps,
} from "@/features/practice/investigate/InvestigateBoard";

/** A repeatable number from 0 to 1, so a drawing does not change while it is shown. */
const scatter = (seed: number, n: number) => {
  const value = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453;
  return value - Math.floor(value);
};

const Frame = ({ box, children }: { box: string; children: ReactNode }) => (
  <svg viewBox={box} className="h-full w-full" aria-hidden="true">
    {children}
  </svg>
);

/* ------------------------------------------------------------------ Semiconductor: a wafer */

const DICE = Array.from({ length: 13 * 13 }, (_, i) => ({
  x: (i % 13) - 6,
  y: Math.floor(i / 13) - 6,
}))
  .map((die) => ({ ...die, far: Math.hypot(die.x, die.y) }))
  .filter(({ far }) => far < 6.5);

const WAFER_SIGNS = [
  // A ring, from uneven heating or coating.
  ({ far }: (typeof DICE)[number]) => far > 3.4 && far < 4.8,
  // A scratch across the wafer.
  ({ x, y }: (typeof DICE)[number]) => Math.abs(x - y * 0.6) < 0.9,
];

function Wafer({ test, chosen }: PictureProps) {
  return (
    <Frame box="-75 -75 150 150">
      <circle r="73" className="fill-scene-metal" />
      <circle r="70" className="fill-scene-chair" />
      {DICE.map((die) => {
        const bad = test?.signs.some((sign) => WAFER_SIGNS[sign](die));
        return (
          <rect
            key={`${die.x}-${die.y}`}
            x={die.x * 10 - 4.4}
            y={die.y * 10 - 4.4}
            width="8.8"
            height="8.8"
            rx="1.2"
            className={bad ? "fill-scene-bad" : test ? "fill-scene-good" : "fill-scene-wall"}
            opacity={bad || !test ? 1 : 0.8}
          />
        );
      })}
      {test?.noise &&
        Array.from({ length: 11 }, (_, n) => {
          const angle = scatter(test.seed, n) * Math.PI * 2;
          const far = 8 + scatter(test.seed, n + 50) * 54;
          return (
            <circle
              key={n}
              cx={Math.cos(angle) * far}
              cy={Math.sin(angle) * far}
              r={2 + scatter(test.seed, n + 90) * 2}
              className="fill-person-ink"
            />
          );
        })}
      {!test && chosen.length === 0 && (
        <text
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-scene-sheet text-[52px] font-extrabold"
        >
          ?
        </text>
      )}
    </Frame>
  );
}

const MACHINES: Record<string, LucideIcon> = {
  coat: Paintbrush,
  print: Sun,
  etch: Zap,
  wash: Droplets,
  heat: Flame,
  metal: Layers,
  polish: Disc3,
  cut: Scissors,
};

function Machine({ id }: { id: string }) {
  const Icon = MACHINES[id];
  return (
    <Frame box="0 0 80 60">
      <path d="M6 10q0-6 6-6h56q6 0 6 6v46H6z" className="fill-scene-sheet" />
      <path d="M13 12h38v33H13z" className="fill-scene-night" />
      <circle cx="62" cy="17" r="4" className="fill-scene-good" />
      <path d="M57 28h10M57 35h10" className="stroke-scene-metal" strokeWidth="3" />
      <path d="M2 50h76v7H2z" className="fill-scene-metal" />
      <Icon x="20" y="16" width="25" height="25" className="text-scene-sun" />
    </Frame>
  );
}

/* ------------------------------------------------------------------ Data: a sales chart */

const DAYS = 16;

/** Sales for each day, from 0 to 1. */
function sales(test: Test) {
  const holiday = 4 + (test.seed % 3);
  return Array.from({ length: DAYS }, (_, day) => {
    let value = 0.72 + scatter(test.seed, day) * 0.08;
    // Falls in the middle of the month and stays down.
    if (test.signs.includes(0) && day > 8) value -= Math.min(0.42, (day - 8) * 0.17);
    // Jumps up and down from day to day: something is counted twice, then not at all.
    if (test.signs.includes(1) && day > 1) value += day % 2 ? 0.17 : -0.2;
    // One quiet day, then back to normal.
    if (test.noise && day === holiday) value -= 0.36;
    return Math.max(0.04, value);
  });
}

function Chart({ test, chosen }: PictureProps) {
  const points = test ? sales(test) : [];
  const at = (value: number, day: number) => `${12 + day * 14.4} ${122 - value * 108}`;
  const line = points.map((value, day) => `${day ? "L" : "M"}${at(value, day)}`).join("");
  const holiday = test ? 4 + (test.seed % 3) : 0;
  const trouble = !!test && test.signs.length > 0;
  return (
    <Frame box="0 0 240 134">
      <path
        d="M12 22h216M12 47h216M12 72h216M12 97h216"
        className="stroke-scene-wall"
        strokeWidth="1.5"
      />
      <path d="M12 8v114h218" fill="none" className="stroke-scene-metal" strokeWidth="3" />
      {test ? (
        <>
          <path
            d={`${line}L228 122L12 122Z`}
            className={trouble ? "fill-scene-bad" : "fill-scene-good"}
            opacity=".22"
          />
          <path
            d={line}
            fill="none"
            className={trouble ? "stroke-scene-bad" : "stroke-scene-good"}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {test.noise && (
            <g transform={`translate(${12 + holiday * 14.4} 0)`}>
              <path d="M0 8v28" className="stroke-scene-sheet" strokeWidth="2.5" />
              <path d="M0 8h17l-5 6 5 6H0z" className="fill-scene-sun" />
            </g>
          )}
        </>
      ) : (
        chosen.length === 0 && (
          <text
            x="120"
            y="70"
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-scene-metal text-[52px] font-extrabold"
          >
            ?
          </text>
        )
      )}
    </Frame>
  );
}

const SHOPS: Record<string, [icon: LucideIcon, awning: string]> = {
  bakery: [Cake, "fill-scene-bad"],
  clothes: [Shirt, "fill-scene-water"],
  books: [BookOpen, "fill-scene-leaf"],
  flowers: [Flower2, "fill-person-cloth-6"],
  games: [Gamepad2, "fill-scene-chair"],
  fish: [Fish, "fill-scene-day"],
  coffee: [Coffee, "fill-scene-dawn"],
  toys: [Puzzle, "fill-scene-sun"],
};

function Shop({ id }: { id: string }) {
  const [Icon, awning] = SHOPS[id];
  return (
    <Frame box="0 0 80 60">
      <path d="M9 16h62v42H9z" className="fill-scene-sheet" />
      <path d="M15 28h50v24H15z" className="fill-scene-night" />
      <path
        d="M9 4h62l6 15q-4.8 7-9.6 0-4.8 7-9.2 0-4.6 7-9.2 0-4.6 7-9.2 0-4.6 7-9.2 0-4.6 7-9.2 0-4.6 7-9.2 0-4.6 7-9.2 0z"
        className={awning}
      />
      <Icon x="29" y="29" width="22" height="22" className="text-scene-sheet" />
    </Frame>
  );
}

/* ------------------------------------------------------------------ AI: a photo and an answer */

/** One part of the photo, drawn where it belongs. The photo is 240 by 110. */
const PARTS: Record<string, ReactNode> = {
  snow: (
    <>
      <path d="M0 84q60-12 120-2t120-4v32H0z" className="fill-scene-sheet" />
      <g className="fill-scene-sheet">
        {Array.from({ length: 18 }, (_, n) => (
          <circle key={n} cx={scatter(3, n) * 240} cy={scatter(5, n) * 76} r="2.2" />
        ))}
      </g>
    </>
  ),
  tree: (
    <>
      <path d="M36 70h9v22h-9z" className="fill-person-hair" />
      <path d="M40.5 10l19 30H50l15 32H16l15-32h-9.500z" className="fill-scene-leaf" />
    </>
  ),
  moon: <path d="M205 8a17 17 0 1 0 17 23 14 14 0 0 1-17-23z" className="fill-scene-sun" />,
  fence: (
    <path
      d="M158 92V60l6-6 6 6v32M178 92V60l6-6 6 6v32M198 92V60l6-6 6 6v32M218 92V60l6-6 6 6v32M152 68h84M152 81h84"
      fill="none"
      className="stroke-scene-dawn"
      strokeWidth="4"
    />
  ),
  flower: (
    <g>
      {[14, 62, 84].map((x) => (
        <g key={x} transform={`translate(${x} 88)`}>
          <path d="M0 0v13" className="stroke-scene-leaf" strokeWidth="2.5" />
          <circle r="6" className="fill-scene-bad" />
          <circle r="2.4" className="fill-scene-sun" />
        </g>
      ))}
    </g>
  ),
};

const DOG = (
  <g className="fill-scene-metal">
    <path d="M97 88V66q0-12 14-12h30q11 0 11 12v34h-9V84h-29v16h-9V84z" />
    <path d="M150 62q15-4 13-22 9 22-8 32z" />
    <path d="M84 44q0-17 18-17t18 17v8q0 12-18 12T84 52z" />
    <path d="M86 33l-3-17 14 10zM118 33l3-17-14 10z" />
    <path d="M94 50q8-6 16 0l-3 10h-10z" className="fill-scene-sheet" />
    <circle cx="95" cy="43" r="2.4" className="fill-person-ink" />
    <circle cx="109" cy="43" r="2.4" className="fill-person-ink" />
    <path d="M98.5 50h7L102 54z" className="fill-person-ink" />
  </g>
);

const FRONT_PARTS: Record<string, ReactNode> = {
  collar: (
    <>
      <path d="M89 61q13 8 26 0v6q-13 8-26 0z" className="fill-scene-bad" />
      <circle cx="102" cy="71" r="4" className="fill-scene-sun" />
    </>
  ),
  ball: (
    <>
      <circle cx="74" cy="94" r="9" className="fill-scene-water" />
      <path d="M66 90q8 6 16 0" fill="none" className="stroke-scene-sheet" strokeWidth="2.5" />
    </>
  ),
  bowl: (
    <>
      <ellipse cx="178" cy="91" rx="14" ry="4" className="fill-person-hair" />
      <path d="M163 91h30l-4 13h-22z" className="fill-scene-dawn" />
    </>
  ),
};

const sure = (test: { signs: number[]; noise: boolean; seed: number }) =>
  test.signs.length > 0 ? 91 + (test.seed % 8) : (test.noise ? 36 : 5) + (test.seed % 8);

function Photo({ test, chosen, label }: PictureProps) {
  const shown = test ? test.tested : chosen;
  const percent = test ? sure(test) : 0;
  const fooled = percent > 50;
  return (
    <Frame box="0 0 240 142">
      <clipPath id="photo-edge">
        <path d="M0 0h240v110H0z" />
      </clipPath>
      <g clipPath="url(#photo-edge)">
        <path d="M0 0h240v110H0z" className="fill-scene-blanket" />
        <path d="M0 84q60-12 120-2t120-4v32H0z" className="fill-scene-chair" />
        {Object.entries(PARTS).map(([id, part]) => shown.includes(id) && <g key={id}>{part}</g>)}
        {DOG}
        {Object.entries(FRONT_PARTS).map(
          ([id, part]) => shown.includes(id) && <g key={id}>{part}</g>
        )}
      </g>
      <path d="M0 118h240v20H0z" className="fill-scene-wall" />
      {test && (
        <path
          d={`M0 118h${percent * 2.4}v20H0z`}
          className={fooled ? "fill-scene-bad" : "fill-scene-good"}
        />
      )}
      <path d="M120 114v28" className="stroke-scene-sheet" strokeWidth="2" />
      {label && (
        <text
          x="8"
          y="132.5"
          className={`text-[12px] font-bold ${fooled ? "fill-person-ink" : "fill-scene-sheet"}`}
        >
          {test ? `${label} ${percent}%` : `${label} ?`}
        </text>
      )}
    </Frame>
  );
}

/** A close-up of one part of the photo. */
const CLOSE_UPS: Record<string, string> = {
  snow: "130 50 80 60",
  tree: "-6 6 94 90",
  moon: "176 0 60 45",
  collar: "76 46 52 39",
  ball: "46 76 56 36",
  bowl: "152 78 52 34",
  fence: "148 44 92 62",
  flower: "46 74 56 34",
};

function PhotoPart({ id }: { id: string }) {
  return (
    <Frame box={CLOSE_UPS[id]}>
      {id === "snow" && <path d="M130 50h80v60h-80z" className="fill-scene-blanket" />}
      {PARTS[id] ?? FRONT_PARTS[id]}
    </Frame>
  );
}

/** The two pictures on each introduction card. */
export const COVER_TESTS = {
  bad: { tested: ["snow", "tree", "collar", "moon"], signs: [0], noise: false, seed: 6 },
  good: { tested: ["flower", "ball", "fence"], signs: [], noise: false, seed: 2 },
};

export const CHIP_LOOKS: InvestigateLooks = { Picture: Wafer, Suspect: Machine };
export const DATA_LOOKS: InvestigateLooks = { Picture: Chart, Suspect: Shop };
export const AI_LOOKS: InvestigateLooks = { Picture: Photo, Suspect: PhotoPart };
