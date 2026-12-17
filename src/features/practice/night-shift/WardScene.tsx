import type { Mood } from "@/features/practice/games/Person";
import { Head } from "@/features/practice/games/Person";
import type { PatientLook } from "@/content/shifts/patient-looks";
import { cn } from "@/lib/utils";

const STARS = [
  [8, 18],
  [27, 40],
  [46, 14],
  [63, 34],
  [82, 20],
];

/** The ward wall, its windows and the floor. The sky turns from night to sunrise. */
export function WardWall({ morning, floor }: { morning: number; floor: string }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-3xl bg-scene-wall">
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 border-t-6 border-scene-wall-dark bg-scene-floor",
          floor
        )}
      />
      <div className="absolute inset-x-6 top-4 flex justify-between gap-6 sm:inset-x-10">
        {[0, 1, 2, 3].map((n) => (
          <div
            key={n}
            className="relative h-24 max-w-48 flex-1 overflow-hidden rounded-xl border-4 border-scene-wall-dark bg-scene-night first:hidden sm:first:block"
          >
            <div
              className="absolute inset-0 bg-linear-to-b from-scene-day to-scene-dawn transition-opacity duration-1000"
              style={{ opacity: morning }}
            />
            {n === 2 && (
              <span
                className="absolute left-1/2 h-10 w-10 rounded-full bg-scene-sun transition-[top] duration-1000"
                style={{ top: `${130 - morning * 100}%` }}
              />
            )}
            {STARS.map(([x, y]) => (
              <span
                key={x}
                className="absolute h-0.5 w-0.5 rounded-full bg-scene-sheet transition-opacity duration-1000"
                style={{ left: `${(x + n * 23) % 100}%`, top: `${y}%`, opacity: 1 - morning }}
              />
            ))}
            {n === 1 && (
              <span
                className="absolute top-4 left-1/3 h-6 w-6 rounded-full bg-scene-sheet transition-opacity duration-1000"
                style={{ opacity: 1 - morning }}
              />
            )}
            <svg
              viewBox="0 0 120 40"
              preserveAspectRatio="xMidYMax slice"
              className={cn(
                "absolute inset-x-0 bottom-0 h-10 w-full",
                n % 2 === 1 && "-scale-x-100"
              )}
            >
              <path
                d="M0 40V24h14v-8h12v14h8V10h4V4h2v6h4v20h10V18h16v10h8V12h14v14h10v-6h18v20z"
                className="fill-scene-wall-dark"
              />
              <path
                d="M4 28h2M9 32h2M18 20h2M22 26h2M37 15h2M37 24h2M58 22h2M64 27h2M82 17h2M88 22h2M82 28h2M106 26h2M112 31h2"
                className="stroke-scene-sun"
                strokeWidth="2"
              />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A hospital bed from the side. The back of the bed rises as the patient recovers. */
export function Bed({
  patient,
  mood,
  raised,
  glass,
}: {
  patient?: PatientLook;
  mood?: Mood;
  /** 0 lies flat, 1 sits up. */
  raised: number;
  glass?: boolean;
}) {
  const tilt = patient ? 14 + raised * 40 : 24;
  const turn = { transform: `rotate(${tilt}deg)`, transformOrigin: "78px 78px" };
  const cloth = patient && `var(--person-cloth-${patient.look.cloth})`;
  return (
    <svg viewBox="0 0 200 124" aria-hidden="true" className="block h-full w-full">
      <path d="M18 112h160" stroke="var(--person-ink)" strokeWidth="5" opacity=".2" />
      <path d="M34 88v20M162 88v20" stroke="var(--scene-metal)" strokeWidth="5" />
      <circle cx="34" cy="110" r="5" fill="var(--person-ink)" />
      <circle cx="162" cy="110" r="5" fill="var(--person-ink)" />
      <path
        d="M14 46v46M180 60v32"
        stroke="var(--scene-metal)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M16 84h164v9H16z" fill="var(--scene-metal)" />
      <path d="M72 72h106v13H72z" fill="var(--scene-sheet)" />
      <g style={{ ...turn, transition: "transform .8s" }}>
        <path d="M16 72h62v13H16z" fill="var(--scene-sheet)" />
        <rect x="14" y="62" width="30" height="13" rx="6" fill="var(--person-ink)" opacity=".12" />
        {patient && (
          <>
            <path d="M44 50h44v24H44q-4-12 0-24z" fill={cloth} />
            <g transform="translate(-2 103) rotate(-90) scale(.86)">
              <Head look={patient.look} mood={mood ?? patient.mood} />
            </g>
            <path
              d="M52 56l22 8 14-2"
              fill="none"
              stroke={cloth}
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: "brightness(.9)" }}
            />
            <circle cx="90" cy="62" r="4.6" fill={`var(--person-skin-${patient.look.skin})`} />
          </>
        )}
      </g>
      {patient ? (
        <path
          d="M74 60q12-9 34-7 28-9 46 2 18-3 24 6v26H74q-5-14 0-27z"
          fill="var(--scene-blanket)"
        />
      ) : (
        <path d="M96 64h82v22H96z" fill="var(--scene-blanket)" />
      )}
      {glass && (
        <g>
          <path d="M4 4h192v116H4z" fill="var(--scene-glass)" opacity=".16" />
          <path
            d="M4 4h192v116H4zM100 4v116"
            fill="none"
            stroke="var(--scene-glass)"
            strokeWidth="3"
            opacity=".7"
          />
          <path
            d="M20 60l40-50M34 66l44-56M120 84l50-64"
            stroke="var(--scene-sheet)"
            strokeWidth="3"
            opacity=".22"
          />
        </g>
      )}
    </svg>
  );
}
