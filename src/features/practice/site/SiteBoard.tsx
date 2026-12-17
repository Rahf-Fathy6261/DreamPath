"use client";

import {
  BrickWall,
  Check,
  CloudRain,
  Construction,
  Flame,
  Grid3x3,
  House,
  Lamp,
  Lock,
  MessageCircle,
  Slice,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { copy } from "@/content/i18n/sections/siteGame";
import { Person, type Look } from "@/features/practice/games/Person";
import { Tray } from "@/features/practice/games/Tray";
import type { BoardProps } from "@/features/practice/games/types";
import { DragLabel, usePickAndPlace } from "@/features/practice/games/usePickAndPlace";
import {
  RAIN_WARNING_SECONDS,
  ROUNDS,
  canDrop,
  canWork,
  danger,
  drop,
  fixProgress,
  isRaining,
  nextRain,
  stageOf,
  teamAt,
  workProgress,
  type Held,
  type Problem,
  type ProblemKind,
  type SiteState,
  type Stage,
  type Target,
} from "@/features/practice/site/engine";
import { cn } from "@/lib/utils";

const TEAM_LOOKS: Look[] = [
  { skin: 2, hair: "helmet", cloth: 1 },
  { skin: 1, hair: "helmet", cloth: 2 },
  { skin: 4, hair: "helmet", cloth: 6 },
];
const CLIENT: Look = { skin: 1, hair: "long", cloth: 3, glasses: true };
const STAGE_ICONS: Record<Stage, LucideIcon> = {
  frame: Grid3x3,
  concrete: BrickWall,
  inside: Lamp,
};
export const PROBLEM_ICONS: Record<ProblemKind, LucideIcon> = {
  gas: Flame,
  crack: Slice,
  wire: Zap,
  scaffold: Construction,
  client: MessageCircle,
};

const asHeld = (target: Target): Held | null =>
  target.kind === "team" || target.kind === "rush" ? target : null;

/** One layer of a floor. While a team works on it, it grows from left to right. */
function Layer({ stage, shown }: { stage: Stage; shown: number }) {
  return (
    <svg
      viewBox="0 0 400 80"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
      style={{ clipPath: `inset(0 ${100 - shown * 100}% 0 0)` }}
      aria-hidden="true"
    >
      {stage === "frame" && (
        <path
          d="M6 0v80M103 0v80M200 0v80M297 0v80M394 0v80M0 5h400M6 80l97-75M297 5l97 75M103 5l97 75M297 5l-97 75"
          fill="none"
          className="stroke-scene-metal"
          strokeWidth="7"
        />
      )}
      {stage === "concrete" && (
        <path
          d="M0 0h400v13H0zM0 67h400v13H0zM0 0h14v80H0zM386 0h14v80h-14z"
          className="fill-scene-sheet"
        />
      )}
      {stage === "inside" && (
        <>
          <path d="M14 13h372v54H14z" className="fill-scene-chair" />
          <path
            d="M34 22h52v36H34zM106 22h52v36h-52zM178 22h52v36h-52zM250 22h52v36h-52zM322 22h46v36h-46z"
            className="fill-scene-sun"
          />
          <path
            d="M60 22v36M132 22v36M204 22v36M276 22v36M345 22v36"
            className="stroke-scene-chair"
            strokeWidth="3"
          />
        </>
      )}
    </svg>
  );
}

/** Sky, rain, hills, crane and trees around the building. */
export function SiteScenery({ rain, lifting }: { rain: boolean; lifting: boolean }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-3xl bg-scene-day">
      <div
        className="absolute inset-0 bg-scene-wall transition-opacity duration-1000"
        style={{ opacity: rain ? 0.75 : 0 }}
      />
      <span className="absolute top-6 right-10 h-14 w-14 rounded-full bg-scene-sun" />
      <svg
        viewBox="0 0 1000 500"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full"
      >
        <g className="fill-scene-sheet" opacity=".75">
          <path d="M90 92q4-26 30-24 12-26 40-14 30-6 34 24 20 4 14 20H92q-14 0-2-6z" />
          <path d="M760 150q4-20 24-18 10-20 32-10 24-4 28 18 16 4 10 16h-92q-10 0-2-6z" />
        </g>
        <path
          d="M0 420q140-90 300-50t320-10 380 10v130H0z"
          className="fill-scene-leaf"
          opacity=".7"
        />
        <path d="M0 456h1000v44H0z" className="fill-scene-chair" />
        <g className="stroke-person-helmet" strokeWidth="7" fill="none">
          <path d="M880 456V70M860 456V70M860 100l20 30-20 30 20 30-20 30 20 30-20 30 20 30-20 30 20 30-20 30" />
          <path d="M930 78H560M870 40L600 78M870 40l60 38" />
        </g>
        <g className={lifting ? "crane-lift" : undefined}>
          <path d="M620 78v110" className="stroke-person-ink" strokeWidth="2.5" />
          <path d="M580 188h80v10h-80z" className="fill-scene-metal" />
        </g>
      </svg>
      {rain && <div className="site-rain absolute -inset-y-20 inset-x-0" />}
    </div>
  );
}

function Ring({
  value,
  good,
  children,
}: {
  value: number;
  good: boolean;
  children: React.ReactNode;
}) {
  const color = good ? "var(--scene-good)" : "var(--scene-bad)";
  return (
    <span
      className="flex h-12 w-12 items-center justify-center rounded-full sm:h-14 sm:w-14"
      style={{
        background: `conic-gradient(${color} ${value * 360}deg, var(--scene-wall-dark) 0deg)`,
      }}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-scene-sheet text-inverse-surface sm:h-10 sm:w-10">
        {children}
      </span>
    </span>
  );
}

export function SiteBoard({ game, locale, stopped, change, onWait }: BoardProps<SiteState>) {
  const text = copy[locale];
  const { held, ghost, board, spot } = usePickAndPlace<Held, Target>({
    asHeld,
    canDrop: (from, to) => canDrop(game, from, to),
    onDrop: (from, to) => change((state) => drop(state, from, to)),
  });
  const plan = ROUNDS[game.round];
  const raining = isRaining(game);
  const rain = nextRain(game);
  const lifting = game.floors.some(
    (f, i) => stageOf(f) === "frame" && teamAt(game, { kind: "work", floor: i }) >= 0
  );

  const problemSpot = (problem: Problem, n: number) => {
    const Icon = PROBLEM_ICONS[problem.kind];
    const place = { kind: "problem" as const, key: problem.key };
    const team = teamAt(game, place);
    const client = problem.kind === "client";
    const risk = danger(problem);
    const { name } = text.problems[problem.kind];
    return (
      <button
        key={problem.key}
        data-coach={`problem-${problem.key}`}
        aria-label={`${name}. ${text.floor(problem.floor + 1)}. ${team >= 0 ? text.fixing : ""}`}
        {...spot(place, "animate-pop absolute inset-y-1 flex items-center rounded-full")}
        style={{ right: `${3 + n * 19}%` }}
      >
        {client && (
          <Person look={CLIENT} pose="bust" gesture="wave" mood="annoyed" className="h-12 w-10" />
        )}
        <span className={cn(!client && risk > 0.6 && team < 0 && "site-alarm")}>
          <Ring value={team >= 0 ? fixProgress(problem) : client ? 0 : risk} good={team >= 0}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </Ring>
        </span>
        {team >= 0 && (
          <Person look={TEAM_LOOKS[team]} pose="standing" gesture="wave" className="-ml-3 h-full" />
        )}
      </button>
    );
  };

  const floorRow = (index: number) => {
    const floor = game.floors[index];
    const stage = stageOf(floor);
    const place = { kind: "work" as const, floor: index };
    const team = teamAt(game, place);
    const open = canWork(game, index);
    const Icon = stage ? STAGE_ICONS[stage] : Check;
    const label = stage ? (open ? text.stages[stage] : text.notYet) : text.finished;
    const progress = workProgress(game, floor);
    return (
      <div key={index} className="relative min-h-16 flex-1">
        <button
          data-coach={`floor-${index}`}
          aria-label={`${text.floor(index + 1)}. ${label}. ${team >= 0 ? text.working : ""}`}
          {...spot(
            place,
            cn(
              "absolute inset-0 flex w-full items-center overflow-hidden rounded-none",
              floor.done === 0 && "border border-dashed border-scene-wall/60"
            )
          )}
        >
          {(["frame", "concrete", "inside"] as const).map((layer, n) => (
            <Layer
              key={layer}
              stage={layer}
              shown={n < floor.done ? 1 : n === floor.done ? progress : 0}
            />
          ))}
          {stage && (
            <span
              className={cn(
                "relative ml-[5%] flex h-9 items-center gap-2 rounded-full px-3 text-xs font-bold sm:text-sm",
                open ? "bg-inverse-on-surface text-inverse-surface" : "bg-scene-wall/60"
              )}
            >
              {open ? (
                <Icon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className={cn(!open && "sr-only")}>{label}</span>
              {floor.rushed && <Zap className="h-4 w-4 fill-scene-sun" aria-hidden="true" />}
            </span>
          )}
          {team >= 0 && (
            <Person
              look={TEAM_LOOKS[team]}
              pose="standing"
              gesture={stage === "inside" ? "wave" : "holdArm"}
              className={cn("relative ml-2 h-full py-1", floor.rushed && "person-shiver")}
            />
          )}
        </button>
        {game.problems.filter((p) => p.floor === index).map(problemSpot)}
      </div>
    );
  };

  const event = game.event;
  const message =
    game.closed > 0
      ? text.closed
      : held
        ? text.hints[held.kind]
        : event
          ? text.events[event.kind]
          : text.hints.idle;

  return (
    <div className="flex flex-1 flex-col gap-3" {...board}>
      <section className="relative flex min-h-100 flex-1 justify-center px-3 pt-14 sm:px-8 sm:pt-16">
        <SiteScenery rain={raining} lifting={lifting} />
        {(raining || (rain !== null && plan.rain.length > 0)) && (
          <span
            data-coach="sky"
            className={cn(
              "absolute top-3 left-3 flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold tabular-nums",
              raining || rain! <= RAIN_WARNING_SECONDS
                ? "bg-error-container text-on-error-container"
                : "bg-scene-wall-dark"
            )}
          >
            <CloudRain className="h-5 w-5" aria-hidden="true" />
            {raining ? text.raining : text.rainIn(Math.ceil(rain!))}
          </span>
        )}
        <div
          className={cn(
            "relative flex w-full max-w-2xl flex-col-reverse",
            game.closed > 0 && "opacity-50"
          )}
        >
          <div className="h-10 shrink-0" />
          {game.floors.map((_, index) => floorRow(index))}
        </div>
      </section>

      <Tray locale={locale} message={message} stopped={stopped && !held} onWait={onWait}>
        <div role="group" aria-label={text.teams} className="flex gap-2">
          {TEAM_LOOKS.map((look, id) => {
            const at = game.teams[id];
            return (
              <button
                key={id}
                data-coach={`team-${id}`}
                {...spot(
                  { kind: "team", id },
                  cn(
                    "flex h-16 min-w-0 flex-1 touch-none items-end gap-2 overflow-hidden px-2 max-sm:flex-col-reverse max-sm:items-center max-sm:justify-start max-sm:gap-0 max-sm:px-1",
                    at === null ? "bg-primary-container shadow-card" : "bg-surface-container-high"
                  )
                )}
              >
                <Person
                  look={look}
                  pose="bust"
                  className={cn("h-11 w-11 shrink-0 sm:h-14", at !== null && "opacity-40")}
                />
                <span className="max-w-full min-w-0 leading-tight sm:self-center">
                  <span className="block truncate text-xs font-bold sm:text-sm">
                    {text.teamNames[id]}
                  </span>
                  <span className="hidden truncate text-xs sm:block">
                    {at === null ? text.free : at.kind === "work" ? text.working : text.fixing}
                  </span>
                </span>
              </button>
            );
          })}
          <button
            data-coach="office"
            {...spot(
              { kind: "rest" },
              "flex h-16 w-14 shrink-0 items-center justify-center gap-2 bg-surface-container-high sm:w-auto sm:px-4"
            )}
            aria-label={text.office}
          >
            <House className="h-6 w-6" aria-hidden="true" />
            <span className="hidden text-sm font-bold sm:block">{text.office}</span>
          </button>
          {plan.rush && (
            <button
              data-coach="rush"
              {...spot(
                { kind: "rush" },
                "flex h-16 w-14 shrink-0 touch-none items-center justify-center gap-2 bg-sunshine-container text-on-sunshine-container sm:w-auto sm:px-4"
              )}
              aria-label={`${text.rush}. ${text.rushHint}`}
            >
              <Zap className="h-6 w-6 fill-current" aria-hidden="true" />
              <span className="hidden leading-tight sm:block">
                <span className="block text-sm font-bold">{text.rush}</span>
                <span className="block text-xs">{text.rushHint}</span>
              </span>
            </button>
          )}
        </div>
      </Tray>

      {ghost && held && (
        <DragLabel at={ghost}>
          {held.kind === "team" ? text.teamNames[held.id] : text.rush}
        </DragLabel>
      )}
    </div>
  );
}

/** The picture on the introduction card. */
export function SiteCover() {
  return (
    <div className="relative h-full">
      <SiteScenery rain={false} lifting />
      <div className="absolute bottom-6 left-[12%] flex h-44 w-1/2 flex-col">
        {(["frame", "concrete", "inside"] as const).map((_, n) => (
          <div key={n} className="relative flex-1">
            <Layer stage="frame" shown={n === 0 ? 0.6 : 1} />
            {n > 0 && <Layer stage="concrete" shown={1} />}
            {n > 1 && <Layer stage="inside" shown={1} />}
            {n < 2 && (
              <Person
                look={TEAM_LOOKS[n]}
                pose="standing"
                gesture="wave"
                className="absolute bottom-1 left-1/3 h-[86%]"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
