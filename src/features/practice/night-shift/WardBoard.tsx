"use client";

import { Ambulance, BellRing, DoorOpen } from "lucide-react";
import { copy } from "@/content/i18n/sections/nightShift";
import type { Locale } from "@/content/schemas";
import type { Vitals } from "@/content/shifts/night-shift";
import { PATIENT_LOOKS } from "@/content/shifts/patient-looks";
import { Person, type Look } from "@/features/practice/games/Person";
import { Tray } from "@/features/practice/games/Tray";
import { ROUND_COUNT, type BoardProps } from "@/features/practice/games/types";
import { DragLabel, usePickAndPlace } from "@/features/practice/games/usePickAndPlace";
import {
  BED_COUNT,
  READINGS,
  SIDE_ROOM,
  canDrop,
  checkProgress,
  drop,
  isCritical,
  judge,
  nursesWith,
  readVitals,
  shareDone,
  treatmentProgress,
  type Held,
  type Patient,
  type RoundState,
  type Target,
} from "@/features/practice/night-shift/engine";
import { Gauges } from "@/features/practice/night-shift/Gauges";
import { PulseTrace } from "@/features/practice/night-shift/PulseTrace";
import { Bed, WardWall } from "@/features/practice/night-shift/WardScene";
import { cn } from "@/lib/utils";

const LEAVING_SOON_SECONDS = 15;
const NURSE_LOOKS: Look[] = [
  { skin: 2, hair: "bun", cloth: 2 },
  { skin: 3, hair: "hijab", cloth: 5 },
];

const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** Patients and nurses can be picked up; beds and the clinic are only places. */
const asHeld = (target: Target): Held | null =>
  target.kind === "patient" || target.kind === "nurse" ? target : null;

function Meter({ value }: { value: number }) {
  return (
    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-surface-container-highest">
      <span
        className="block h-full rounded-full bg-scene-good transition-[width] duration-300"
        style={{ width: `${value * 100}%` }}
      />
    </span>
  );
}

const describe = (vitals: Vitals, locale: Locale) =>
  READINGS.map((name) => {
    const level = copy[locale].levels[name][judge(name, vitals[name])];
    return `${copy[locale].vitals[name]} ${vitals[name]} (${level})`;
  }).join(", ");

export function WardBoard({ game, locale, stopped, change, onWait }: BoardProps<RoundState>) {
  const text = copy[locale];
  const { held, ghost, board, spot } = usePickAndPlace<Held, Target>({
    asHeld,
    canDrop: (from, to) => canDrop(game, from, to),
    onDrop: (from, to) => change((state) => drop(state, from, to)),
    stillHere: (from) => from.kind === "nurse" || game.patients.some((p) => p.key === from.key),
  });

  const find = (key: number) => game.patients.find((p) => p.key === key);
  const nameOf = (key: number) => find(key)?.case.i18n[locale].name ?? "";
  const nurseName = (id: 0 | 1) => (id === 0 ? text.you : text.partner);
  const waiting = game.patients.filter((p) => p.bed === null);

  const withNurses = (patient: Patient) =>
    ([0, 1] as const)
      .filter((id) => game.nurses[id] === patient.key)
      .map((id) => (
        <Person key={id} look={NURSE_LOOKS[id]} pose="standing" className="animate-pop h-full" />
      ));

  const waitingChair = (patient: Patient) => {
    const words = patient.case.i18n[locale];
    const { look, gesture, mood, hopping } = PATIENT_LOOKS[patient.case.id];
    const slump = clamp((60 - patient.health) / 35);
    const checking = nursesWith(game, patient.key) > 0;
    const leaving = patient.case.tier === "minor" && patient.patience < LEAVING_SOON_SECONDS;
    const state = checking
      ? text.checking
      : isCritical(patient)
        ? text.alarm
        : leaving
          ? text.leavingSoon
          : patient.reading
            ? describe(patient.reading.vitals, locale)
            : text.notChecked;
    return (
      <button
        key={patient.key}
        data-coach={`patient-${patient.key}`}
        aria-label={`${words.name}. “${words.words}” ${words.sign}. ${state}`}
        {...spot(
          { kind: "patient", key: patient.key },
          "animate-pop relative flex w-32 shrink-0 touch-pan-x flex-col items-center p-1.5 sm:w-36"
        )}
      >
        <span className="relative mb-1.5 flex min-h-12 w-full items-center justify-center rounded-2xl bg-scene-sheet px-2 py-1.5 text-center text-xs leading-tight font-semibold text-inverse-surface after:absolute after:-bottom-1 after:left-1/2 after:h-2.5 after:w-2.5 after:-translate-x-1/2 after:rotate-45 after:bg-scene-sheet">
          {words.words}
        </span>
        <span className="flex h-28 items-end justify-center sm:h-34">
          <Person
            look={look}
            gesture={gesture}
            mood={slump > 0.7 ? "weak" : mood}
            slump={slump}
            hopping={hopping}
            className="h-full"
          />
          {checking && <span className="-ml-6 h-full">{withNurses(patient)}</span>}
        </span>
        <span className="mt-1 w-full truncate rounded-full bg-scene-wall-dark px-2 py-0.5 text-center text-xs font-bold">
          {words.name}
        </span>
        <span
          data-coach={`gauges-${patient.key} patient-${patient.key}`}
          className="mt-1.5 flex h-14 w-full flex-col items-center justify-start"
        >
          {checking ? (
            <span className="mt-2 w-20">
              <Meter value={checkProgress(patient)} />
            </span>
          ) : (
            patient.reading && (
              <Gauges vitals={patient.reading.vitals} locale={locale} className="animate-pop" />
            )
          )}
        </span>
        {(isCritical(patient) || leaving) && !checking && (
          <span
            className={cn(
              "absolute top-14 right-0 flex h-8 w-8 items-center justify-center rounded-full",
              leaving ? "bg-scene-sun text-inverse-surface" : "bg-scene-bad text-inverse-surface"
            )}
          >
            {leaving ? <DoorOpen className="h-4 w-4" /> : <BellRing className="h-4 w-4" />}
          </span>
        )}
      </button>
    );
  };

  const bedPlace = (bed: number) => {
    const label = bed === SIDE_ROOM ? text.sideRoom : text.bed(bed + 1);
    const patient = game.patients.find((p) => p.bed === bed);
    const glass = bed === SIDE_ROOM;
    const frame = "relative flex min-w-0 flex-col p-2 sm:p-3";

    if (!patient) {
      return (
        <button
          key={bed}
          data-coach={`bed-${bed}`}
          aria-label={`${label}. ${text.bedFree}`}
          {...spot({ kind: "bed", bed }, cn(frame, "bg-scene-wall/60"))}
        >
          <span className="text-xs font-semibold text-on-surface-variant">{label}</span>
          <span className="mt-auto block h-20 w-full opacity-80 sm:h-32">
            <Bed raised={0} glass={glass} />
          </span>
          <span className="mt-1 block h-1.5" />
        </button>
      );
    }

    const person = PATIENT_LOOKS[patient.case.id];
    const vitals = readVitals(patient);
    const alarm = isCritical(patient);
    const needed = patient.case.ambulance ? 2 : 1;
    const treated = nursesWith(game, patient.key) >= needed;
    const state = treated ? text.treating : needed === 2 ? text.needsTwo : text.needsNurse;
    return (
      <button
        key={bed}
        data-coach={`bed-${bed} patient-${patient.key}`}
        aria-label={`${label}. ${nameOf(patient.key)}. ${describe(vitals, locale)}. ${alarm ? text.alarm : ""} ${state}`}
        {...spot(
          { kind: "patient", key: patient.key },
          cn(frame, "touch-none bg-scene-wall", alarm && "bg-error-container")
        )}
      >
        <span className="flex items-start justify-between gap-2 max-sm:flex-col max-sm:gap-1">
          <span className="max-w-full min-w-0">
            <span className="block truncate text-xs font-bold sm:text-sm">
              {nameOf(patient.key)}
            </span>
            <PulseTrace
              rate={vitals.heart}
              className={cn(
                "mt-1 hidden h-9 w-24 rounded-md bg-scene-night px-1 sm:block",
                alarm ? "text-scene-bad" : "text-scene-good"
              )}
            />
          </span>
          <Gauges vitals={vitals} locale={locale} className="shrink-0" />
        </span>
        <span className="relative mt-auto block h-16 w-full sm:h-28">
          <Bed
            patient={person}
            mood={patient.health > 85 ? "fine" : alarm ? "weak" : undefined}
            raised={clamp((patient.health - 45) / 55)}
            glass={glass}
          />
          <span className="absolute right-0 bottom-0 flex h-[115%]">{withNurses(patient)}</span>
        </span>
        <span className="mt-1 block">
          {treated ? (
            <Meter value={treatmentProgress(patient)} />
          ) : (
            <span className="block truncate text-xs leading-none font-bold text-scene-sun">
              {state}
            </span>
          )}
        </span>
      </button>
    );
  };

  const nurseToken = (id: 0 | 1) => {
    const at = game.nurses[id];
    return (
      <button
        key={id}
        data-coach={`nurse-${id}`}
        {...spot(
          { kind: "nurse", id },
          cn(
            "flex h-16 min-w-0 flex-1 touch-none items-end gap-2 overflow-hidden pr-3 pl-2 max-sm:gap-1 max-sm:px-1",
            at === null ? "bg-primary-container shadow-card" : "bg-surface-container-high"
          )
        )}
      >
        <Person
          look={NURSE_LOOKS[id]}
          pose="bust"
          className={cn("h-14 w-12 shrink-0 max-sm:h-10 max-sm:w-9", at !== null && "opacity-40")}
        />
        <span className="min-w-0 self-center leading-tight">
          <span className="block text-sm font-bold">{nurseName(id)}</span>
          <span className="block truncate text-xs">
            {at === null ? text.nurseFree : text.nurseWith(nameOf(at))}
          </span>
        </span>
      </button>
    );
  };

  const heldPatient = held?.kind === "patient" ? find(held.key) : undefined;
  const event = game.event;
  const details = (patient: Patient) => {
    const words = patient.case.i18n[locale];
    const vitals = patient.bed === null ? patient.reading?.vitals : readVitals(patient);
    return `${words.name}: ${words.sign}. ${vitals ? describe(vitals, locale) : text.notChecked}.`;
  };
  const message = heldPatient
    ? details(heldPatient)
    : held
      ? text.hints.nurse
      : event
        ? text.events[event.kind](event.case.i18n[locale].name)
        : text.hints.idle;
  const canReturn = held !== null && canDrop(game, held, { kind: "waiting" });
  const ambulance = game.arrivals.find((a) => a.case.ambulance && a.warned);

  return (
    <div className="flex flex-1 flex-col gap-3" {...board}>
      <section aria-label={text.waiting} className="relative min-w-0">
        <WardWall morning={(game.round + shareDone(game)) / ROUND_COUNT} floor="h-32" />
        <div className="relative flex min-h-64 items-end gap-1 overflow-x-auto px-2 pt-3 pb-1 sm:min-h-72 sm:gap-3 sm:px-6">
          {waiting.map(waitingChair)}
          {canReturn && (
            <button
              {...spot(
                { kind: "waiting" },
                "mb-6 h-28 w-28 shrink-0 bg-scene-wall-dark p-3 text-center text-sm font-semibold"
              )}
            >
              {text.station}
            </button>
          )}
        </div>
        {ambulance && (
          <span className="animate-pop absolute top-3 right-3 flex items-center gap-2 rounded-full bg-error-container px-3 py-1.5 text-sm font-bold text-on-error-container tabular-nums">
            <Ambulance className="h-5 w-5" aria-hidden="true" />
            {text.ambulance(Math.max(0, Math.ceil(ambulance.at - game.time)))}
          </span>
        )}
      </section>

      <section
        aria-label={text.beds}
        className="grid flex-1 auto-rows-[minmax(9.5rem,auto)] grid-cols-2 gap-2 sm:auto-rows-[minmax(13rem,auto)] sm:gap-3 lg:grid-cols-4"
      >
        {Array.from({ length: BED_COUNT }, (_, bed) => bedPlace(bed))}
      </section>

      <Tray locale={locale} message={message} stopped={stopped && !held} onWait={onWait}>
        <div className="flex gap-2">
          <div role="group" aria-label={text.nurses} className="flex min-w-0 flex-2 gap-2">
            {nurseToken(0)}
            {nurseToken(1)}
          </div>
          <button
            data-coach="clinic"
            {...spot(
              { kind: "clinic" },
              "flex h-16 min-w-0 flex-1 items-center gap-2.5 bg-secondary-container px-3 text-on-secondary-fixed"
            )}
          >
            <DoorOpen className="hidden h-7 w-7 shrink-0 sm:block" aria-hidden="true" />
            <span className="leading-tight">
              <span className="block text-sm font-bold">{text.clinic}</span>
              <span className="hidden text-xs sm:block">{text.clinicHint}</span>
            </span>
          </button>
        </div>
      </Tray>

      {ghost && held && (
        <DragLabel at={ghost}>
          {held.kind === "nurse" ? nurseName(held.id) : nameOf(held.key)}
        </DragLabel>
      )}
    </div>
  );
}

/** The picture on the introduction card. */
export function WardCover() {
  const people = ["toe", "heart", "wrist", "flu", "sepsis"];
  return (
    <div className="relative h-full">
      <WardWall morning={0} floor="h-16" />
      <div className="absolute inset-x-0 bottom-2 flex h-40 items-end justify-center gap-2 sm:h-52 sm:gap-8">
        {people.map((id, n) => (
          <Person
            key={id}
            {...PATIENT_LOOKS[id]}
            slump={id === "heart" || id === "sepsis" ? 0.6 : 0}
            className={cn("h-full", n > 2 && "hidden sm:block")}
          />
        ))}
      </div>
    </div>
  );
}
