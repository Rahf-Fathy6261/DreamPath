"use client";

import type { ComponentType } from "react";
import { DoorOpen, Hand, Lock, ScanSearch, Shield, Smile, UserCheck } from "lucide-react";
import { copy, type InspectGameCopy } from "@/content/i18n/sections/inspectGames";
import { Person } from "@/features/practice/games/Person";
import { Tray } from "@/features/practice/games/Tray";
import type { BoardProps } from "@/features/practice/games/types";
import { DragLabel, usePickAndPlace } from "@/features/practice/games/usePickAndPlace";
import {
  LIVES,
  canDrop,
  drop,
  scanProgress,
  type Held,
  type InspectState,
  type Part,
  type Target,
} from "@/features/practice/inspect/engine";
import { cn } from "@/lib/utils";

const GESTURES = ["wave", "rest", "finger", "rest", "holdArm", "belly"] as const;

export interface InspectLooks {
  /** The wall behind the queue. */
  Wall: ComponentType;
  /** The picture on a card. */
  PartView: ComponentType<{ part: Part; labels: Record<string, string> }>;
  /** The same in words, for screen readers. */
  describe: (part: Part, labels: Record<string, string>) => string;
}

interface InspectBoardProps extends BoardProps<InspectState>, InspectLooks {
  text: InspectGameCopy;
}

const asHeld = (target: Target): Held | null =>
  target.kind === "visitor" || target.kind === "flag" || target.kind === "scan" ? target : null;

function Lives({ left, label, icon: Icon }: { left: number; label: string; icon: typeof Smile }) {
  return (
    <span role="img" aria-label={label} className="flex gap-1">
      {Array.from({ length: LIVES }, (_, n) => (
        <Icon
          key={n}
          className={cn(
            "h-5 w-5 sm:h-6 sm:w-6",
            n < left ? "text-scene-good" : "text-scene-bad opacity-40"
          )}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function InspectBoard({
  game,
  locale,
  stopped,
  change,
  onWait,
  text,
  Wall,
  PartView,
  describe,
}: InspectBoardProps) {
  const shared = copy[locale];
  const { held, ghost, board, spot } = usePickAndPlace<Held, Target>({
    asHeld,
    canDrop: (from, to) => canDrop(game, from, to),
    onDrop: (from, to) => change((state) => drop(state, from, to)),
    stillHere: (from) => from.kind !== "visitor" || game.queue.length > 0,
  });
  const [front, ...others] = game.queue;
  const event = game.event;
  const message = held
    ? shared.hints[held.kind]
    : event
      ? shared.events[event.kind](event.name)
      : shared.hints.idle;

  return (
    <div className="flex flex-1 flex-col gap-3" {...board}>
      <section aria-label={shared.queue} className="relative h-52 shrink-0 sm:h-80">
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-3xl">
          <Wall />
          <div className="absolute inset-x-0 bottom-0 h-16 border-t-6 border-scene-wall-dark bg-scene-floor" />
        </div>
        <div
          data-coach="lives"
          className="absolute top-3 left-3 z-1 flex gap-4 rounded-2xl bg-scene-night max-sm:flex-col max-sm:gap-1 px-3 py-1.5"
        >
          <Lives left={game.trust} label={shared.trust(game.trust)} icon={Smile} />
          <Lives left={game.safety} label={shared.safety(game.safety)} icon={Shield} />
        </div>
        <div className="absolute inset-x-3 bottom-2 flex items-end justify-end gap-1 sm:gap-4 sm:pr-4">
          <div
            aria-hidden="true"
            className="mb-6 flex min-w-0 flex-row-reverse items-end justify-start overflow-hidden"
          >
            {others.map((visitor) => (
              <Person
                key={visitor.key}
                look={visitor.look}
                pose="standing"
                className="animate-pop h-22 shrink-0 sm:h-36"
              />
            ))}
          </div>
          {front ? (
            <button
              key={front.key}
              data-coach="visitor"
              aria-label={`${front.name}. “${text.words[front.words]}” ${front.known ? shared.known : shared.stranger}`}
              {...spot(
                { kind: "visitor" },
                "animate-pop relative flex w-36 shrink-0 touch-none flex-col items-center p-1 sm:w-44"
              )}
            >
              <span className="relative mb-2 rounded-2xl bg-scene-sheet px-2.5 py-1.5 text-center text-xs leading-tight font-semibold text-inverse-surface after:absolute after:-bottom-1 after:left-1/2 after:h-2.5 after:w-2.5 after:rotate-45 after:bg-scene-sheet">
                {text.words[front.words]}
              </span>
              <Person
                look={front.look}
                pose="standing"
                gesture={GESTURES[front.words]}
                mood={front.words % 2 === 0 ? "worried" : "fine"}
                className="h-22 sm:h-42"
              />
              <span className="mt-1 flex items-center gap-1.5 rounded-full bg-scene-wall-dark px-2.5 py-0.5 text-xs font-bold">
                {front.name}
              </span>
              <span className="flex items-center gap-1 text-xs leading-tight">
                {front.known && (
                  <UserCheck className="h-3.5 w-3.5 text-scene-good" aria-hidden="true" />
                )}
                {front.known ? shared.known : shared.stranger}
              </span>
            </button>
          ) : (
            <span className="w-36 shrink-0 sm:w-44" />
          )}
          <button
            data-coach="gate"
            {...spot(
              { kind: "gate" },
              "mb-6 flex h-36 w-24 shrink-0 flex-col items-center justify-end gap-2 rounded-t-full rounded-b-none border-6 border-b-0 border-scene-sheet bg-secondary-container pb-4 text-on-secondary-fixed sm:h-52 sm:w-36"
            )}
          >
            <DoorOpen className="h-10 w-10 sm:h-14 sm:w-14" aria-hidden="true" />
            <span className="text-sm font-bold">{text.gate}</span>
          </button>
        </div>
      </section>

      <section
        key={front?.key}
        className={cn(
          "grid flex-1 auto-rows-fr grid-cols-2 gap-2 sm:gap-3",
          front?.parts.length === 3 && "lg:grid-cols-3",
          front?.parts.length === 4 && "lg:grid-cols-4"
        )}
      >
        {front?.parts.map((part) => {
          const { name, rule } = text.rules[part.id];
          const scanning = part.sealed && game.scanning !== null;
          return (
            <button
              key={part.id}
              data-coach={`part-${part.id} cards`}
              aria-label={`${name}. ${rule}. ${part.sealed ? shared.sealed : describe(part, text.labels)}`}
              {...spot(
                { kind: "part", id: part.id },
                "animate-pop flex min-h-34 min-w-0 flex-col bg-scene-sheet p-2 text-inverse-surface sm:min-h-48 sm:p-4"
              )}
            >
              <span className="text-sm leading-tight font-bold">{name}</span>
              <span className="text-xs leading-tight">{rule}</span>
              <span className="flex w-full flex-1 flex-col items-center justify-center gap-1 pt-1 text-center sm:gap-2 sm:pt-2">
                {part.sealed ? (
                  <>
                    <Lock
                      className={cn(
                        "h-10 w-10 text-scene-chair sm:h-14 sm:w-14",
                        scanning && "site-alarm"
                      )}
                      aria-hidden="true"
                    />
                    {scanning && (
                      <span className="h-2 w-24 overflow-hidden rounded-full bg-scene-metal/40">
                        <span
                          className="block h-full rounded-full bg-scene-chair"
                          style={{ width: `${scanProgress(game) * 100}%` }}
                        />
                      </span>
                    )}
                  </>
                ) : (
                  <PartView part={part} labels={text.labels} />
                )}
              </span>
            </button>
          );
        })}
      </section>

      <Tray locale={locale} message={message} stopped={stopped && !held} onWait={onWait}>
        <div className="flex gap-2">
          <button
            data-coach="flag"
            {...spot(
              { kind: "flag" },
              "flex h-16 min-w-0 flex-1 touch-none items-center justify-center gap-3 bg-error-container px-3 text-on-error-container shadow-card"
            )}
          >
            <Hand className="h-8 w-8 shrink-0" aria-hidden="true" />
            <span className="leading-tight">
              <span className="block text-base font-bold">{shared.flag}</span>
              <span className={cn("block text-xs", game.round === 2 && "max-sm:hidden")}>
                {shared.flagHint}
              </span>
            </span>
          </button>
          {game.round === 2 && (
            <button
              data-coach="scan"
              {...spot(
                { kind: "scan" },
                cn(
                  "flex h-16 min-w-0 flex-1 touch-none items-center justify-center gap-3 bg-primary-container px-3 shadow-card",
                  game.scans === 0 && "opacity-50"
                )
              )}
            >
              <ScanSearch className="h-8 w-8 shrink-0" aria-hidden="true" />
              <span className="leading-tight">
                <span className="block text-base font-bold">{shared.scan}</span>
                <span className="block text-xs">{shared.scansLeft(game.scans)}</span>
              </span>
            </button>
          )}
        </div>
      </Tray>

      {ghost && held && (
        <DragLabel at={ghost}>
          {held.kind === "visitor" ? (front?.name ?? "") : shared[held.kind]}
        </DragLabel>
      )}
    </div>
  );
}
