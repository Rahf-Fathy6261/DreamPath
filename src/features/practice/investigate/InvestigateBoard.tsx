"use client";

import type { ComponentType } from "react";
import { Check, Crosshair, FlaskConical, Heart, X } from "lucide-react";
import { copy, type InvestigateGameCopy } from "@/content/i18n/sections/investigateGames";
import { Tray } from "@/features/practice/games/Tray";
import type { BoardProps } from "@/features/practice/games/types";
import { DragLabel, usePickAndPlace } from "@/features/practice/games/usePickAndPlace";
import {
  LIVES,
  accuse,
  canDrop,
  canTest,
  review,
  runTest,
  toggle,
  type Held,
  type InvestigateState,
  type InvestigateTheme,
  type Target,
  type Test,
} from "@/features/practice/investigate/engine";
import { playEffect } from "@/features/settings/effects";
import { cn } from "@/lib/utils";

export interface PictureProps {
  /** Null while a new test is being prepared. */
  test: Test | null;
  /** The group being prepared. */
  chosen: string[];
  label: string;
}

export interface InvestigateLooks {
  /** What a test looks like. */
  Picture: ComponentType<PictureProps>;
  Suspect: ComponentType<{ id: string }>;
}

interface InvestigateBoardProps extends BoardProps<InvestigateState>, InvestigateLooks {
  theme: InvestigateTheme;
  text: InvestigateGameCopy;
}

const asHeld = (target: Target): Held | null => (target.kind === "accuse" ? target : null);
const example = (signs: number[], noise: boolean): Test => ({ tested: [], signs, noise, seed: 7 });

export function InvestigateBoard({
  game,
  locale,
  stopped,
  change,
  onWait,
  theme,
  text,
  Picture,
  Suspect,
}: InvestigateBoardProps) {
  const shared = copy[locale];
  const { held, ghost, board, spot } = usePickAndPlace<Held, Target>({
    asHeld,
    canDrop: (from, to) => canDrop(game, from, to),
    onDrop: (_, to) => change((state) => (to.kind === "suspect" ? accuse(state, to.id) : state)),
  });
  const now = game.cases[game.current];
  const shown = game.view === null ? null : game.history[game.view];
  const event = game.event;
  const describe = (test: Test) =>
    test.signs.length > 0
      ? shared.found(test.signs.map((sign) => text.signs[sign]))
      : test.noise
        ? shared.harmless(text.noise)
        : theme.pair === "together" && game.round === 2
          ? shared.cleanTogether
          : shared.clean;
  const message = held
    ? text.accuseHint
    : shown
      ? describe(shown)
      : event && event.kind !== "tested" && event.kind !== "noTests" && game.chosen.length === 0
        ? shared.events[event.kind](text.suspects[event.name!])
        : game.testsLeft === 0
          ? shared.noTests
          : game.chosen.length > 0
            ? shared.ready(game.chosen.length)
            : shared.idle;

  return (
    <div className="flex flex-1 flex-col gap-3" {...board}>
      <div className="flex flex-wrap items-center gap-2">
        <span
          data-coach="case"
          className="flex h-9 items-center rounded-full bg-scene-night px-4 text-sm font-bold"
        >
          {shared.caseOf(game.current + 1, game.cases.length)}
        </span>
        <span
          data-coach="lives"
          role="img"
          aria-label={shared.lives(LIVES - game.mistakes)}
          className="flex h-9 items-center gap-1 rounded-full bg-scene-night px-3"
        >
          {Array.from({ length: LIVES }, (_, n) => (
            <Heart
              key={n}
              aria-hidden="true"
              className={cn(
                "h-5 w-5",
                n < LIVES - game.mistakes
                  ? "fill-scene-good text-scene-good"
                  : "text-scene-bad opacity-50"
              )}
            />
          ))}
        </span>
      </div>

      <section
        key={game.current}
        aria-label={text.stage}
        className="animate-pop grid gap-3 sm:grid-cols-[1fr_15rem]"
      >
        <div
          data-coach="stage"
          className="relative flex h-44 items-center justify-center overflow-hidden rounded-3xl bg-scene-night sm:h-72"
        >
          <div
            key={shown ? `test-${game.view}` : "empty"}
            className={cn("h-full w-full p-3", shown && "animate-pop")}
          >
            <Picture test={shown} chosen={game.chosen} label={text.answer} />
          </div>
        </div>

        <div className="flex gap-3 max-sm:min-h-19 sm:flex-col">
          {game.round > 0 && (
            <dl
              data-coach="legend"
              className="flex shrink-0 gap-2 rounded-2xl bg-scene-night p-2 sm:gap-3 sm:p-3"
            >
              {[
                ...(game.round === 2 && theme.pair === "each" ? [0, 1] : [0]).map((sign) => ({
                  key: `sign-${sign}`,
                  test: example([sign], false),
                  label: shared.problem,
                  tone: "text-scene-bad",
                })),
                {
                  key: "noise",
                  test: example([], true),
                  label: shared.ignore,
                  tone: "text-scene-good",
                },
              ].map(({ key, test, label, tone }) => (
                <div key={key} className="flex w-13 flex-col-reverse items-center sm:w-16">
                  <dt className={cn("text-[11px] leading-tight font-bold sm:text-xs", tone)}>
                    {label}
                  </dt>
                  <dd className="h-11 w-full sm:h-14">
                    <Picture test={test} chosen={[]} label="" />
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <ol
            data-coach="history"
            aria-label={shared.history}
            className="flex min-w-0 flex-1 content-start gap-2 overflow-x-auto rounded-2xl bg-scene-night p-2 sm:flex-wrap sm:p-3"
          >
            {game.history.map((test, index) => (
              <li key={index} className="shrink-0">
                <button
                  type="button"
                  aria-label={`${shared.testNumber(index + 1)}: ${test.tested
                    .map((id) => text.suspects[id])
                    .join(", ")}. ${describe(test)}`}
                  aria-pressed={game.view === index}
                  onClick={() => change((state) => review(state, index))}
                  className={cn(
                    "animate-pop flex w-15 cursor-pointer flex-col items-center gap-1 rounded-xl p-1",
                    game.view === index && "bg-scene-wall ring-2 ring-primary"
                  )}
                >
                  <span className="h-10 w-full">
                    <Picture test={test} chosen={[]} label="" />
                  </span>
                  <span aria-hidden="true" className="grid grid-cols-4 gap-0.75">
                    {game.suspects.map((id) => (
                      <span
                        key={id}
                        className={cn(
                          "h-2 w-2 rounded-full",
                          test.tested.includes(id) ? "bg-scene-sun" : "bg-scene-wall"
                        )}
                      />
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        aria-label={text.line}
        className="grid flex-1 auto-rows-fr grid-cols-4 gap-2 sm:gap-3"
      >
        {game.suspects.map((id) => {
          const chosen = game.chosen.includes(id);
          const wasIn = shown?.tested.includes(id);
          const wrong = now.wrong.includes(id);
          const found = now.found.includes(id);
          const place = spot({ kind: "suspect", id });
          return (
            <button
              key={id}
              data-coach={`suspect-${id} suspects`}
              {...place}
              aria-pressed={chosen}
              aria-label={`${text.suspects[id]}${wrong ? `, ${shared.notIt}` : ""}${found ? `, ${shared.gotIt}` : ""}`}
              onClick={() => {
                if (held) return;
                playEffect("click");
                change((state) => toggle(state, id));
              }}
              className={cn(
                place.className,
                "relative flex min-h-22 min-w-0 flex-col items-center justify-center gap-1 border-2 p-1.5 sm:min-h-26",
                chosen
                  ? "border-scene-sun bg-scene-sun/20"
                  : wasIn
                    ? "border-scene-metal bg-scene-wall"
                    : "border-transparent bg-scene-wall",
                wrong && "opacity-45"
              )}
            >
              <span className="h-12 w-full max-w-20 sm:h-16 sm:max-w-24">
                <Suspect id={id} />
              </span>
              <span className="max-w-full truncate text-xs leading-tight font-bold sm:text-sm">
                {text.suspects[id]}
              </span>
              {(wrong || found) && (
                <span
                  className={cn(
                    "animate-pop absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full text-person-ink",
                    found ? "bg-scene-good" : "bg-scene-bad"
                  )}
                >
                  {found ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <X className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
              )}
            </button>
          );
        })}
      </section>

      <Tray locale={locale} message={message} stopped={stopped} onWait={onWait}>
        <div className="flex gap-2">
          <button
            type="button"
            data-coach="run"
            aria-disabled={!canTest(game)}
            onClick={() => {
              playEffect("pop");
              change((state) => runTest(theme, state));
            }}
            className={cn(
              "flex h-16 min-w-0 flex-1 cursor-pointer items-center justify-center gap-3 rounded-2xl bg-primary-container px-3 text-left shadow-card transition-opacity",
              !canTest(game) && "cursor-default opacity-50"
            )}
          >
            <FlaskConical className="h-8 w-8 shrink-0" aria-hidden="true" />
            <span className="leading-tight">
              <span className="block text-base font-bold">{text.run}</span>
              <span className="block text-xs">{shared.testsLeft(game.testsLeft)}</span>
            </span>
          </button>
          <button
            data-coach="accuse"
            {...spot(
              { kind: "accuse" },
              "flex h-16 min-w-0 flex-1 touch-none items-center justify-center gap-3 bg-error-container px-3 text-on-error-container shadow-card"
            )}
          >
            <Crosshair className="h-8 w-8 shrink-0" aria-hidden="true" />
            <span className="leading-tight">
              <span className="block text-base font-bold">{text.accuse}</span>
              <span className="block text-xs max-sm:hidden">
                {now.causes.length > 1 ? shared.twoCauses(now.found.length) : shared.whenSure}
              </span>
            </span>
          </button>
        </div>
      </Tray>

      {ghost && held && <DragLabel at={ghost}>{text.accuse}</DragLabel>}
    </div>
  );
}
