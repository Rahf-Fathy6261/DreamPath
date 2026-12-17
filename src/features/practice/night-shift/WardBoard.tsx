"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { BellRing, DoorClosed, DoorOpen, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui";
import { copy } from "@/content/i18n/sections/nightShift";
import type { Locale } from "@/content/schemas";
import type { Vitals } from "@/content/shifts/night-shift";
import {
  BED_COUNT,
  SIDE_ROOM,
  canDrop,
  checkProgress,
  isCritical,
  nursesWith,
  readVitals,
  treatmentProgress,
  type Held,
  type Patient,
  type RoundState,
  type Target,
} from "@/features/practice/night-shift/engine";
import { PulseTrace } from "@/features/practice/night-shift/PulseTrace";
import { playEffect } from "@/features/settings/effects";
import { cn } from "@/lib/utils";

const DRAG_THRESHOLD = 6;
const LEAVING_SOON_SECONDS = 15;
const READINGS = ["heart", "oxygen", "breathing", "temperature"] as const;

const same = (a: Held | null, b: Held) => JSON.stringify(a) === JSON.stringify(b);

/** Patients and nurses can be picked up; beds and the clinic are only places. */
const asHeld = (target: Target): Held | null =>
  target.kind === "patient" || target.kind === "nurse" ? target : null;

const targetAt = (element: Element): Target | null => {
  const found = element.closest<HTMLElement>("[data-drop]");
  return found ? (JSON.parse(found.dataset.drop!) as Target) : null;
};

function Readings({
  vitals,
  locale,
  inline,
}: {
  vitals: Vitals;
  locale: Locale;
  /** Beds are narrow on a phone, so each label sits beside its number there. */
  inline?: boolean;
}) {
  return (
    <span
      className={cn(
        "grid gap-x-2.5 gap-y-0.5",
        inline ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-4"
      )}
    >
      {READINGS.map((name) => (
        <span
          key={name}
          className={cn(
            "flex leading-tight",
            inline ? "items-baseline justify-between sm:flex-col" : "flex-col"
          )}
        >
          <span className="text-[11px] text-on-surface-variant">{copy[locale].vitals[name]}</span>
          <span className="text-base font-bold tabular-nums">
            {name === "temperature" ? vitals[name].toFixed(1) : vitals[name]}
          </span>
        </span>
      ))}
    </span>
  );
}

function Meter({ value, label }: { value: number; label: string }) {
  return (
    <span className="flex items-center gap-2 text-xs font-semibold">
      {label}
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container-highest">
        <span
          className="block h-full rounded-full bg-secondary transition-[width] duration-200 ease-linear"
          style={{ width: `${value * 100}%` }}
        />
      </span>
    </span>
  );
}

interface WardBoardProps {
  game: RoundState;
  locale: Locale;
  /** Relaxed mode, with the clock stopped until the student moves or waits. */
  stopped: boolean;
  onDrop: (held: Held, target: Target) => void;
  onWait: () => void;
}

/** The ward. Everything is "put this there", by dragging or by tapping one thing and then another. */
export function WardBoard({ game, locale, stopped, onDrop, onWait }: WardBoardProps) {
  const text = copy[locale];
  const [picked, setPicked] = useState<Held | null>(null);
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null);
  const press = useRef<{ x: number; y: number; held: Held; moved: boolean } | null>(null);
  const justDragged = useRef(false);

  // A patient can leave or be moved to intensive care while still picked up.
  const held =
    picked?.kind === "patient" && !game.patients.some((p) => p.key === picked.key) ? null : picked;

  useEffect(() => {
    const cancel = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPicked(null);
    };
    document.addEventListener("keydown", cancel);
    return () => document.removeEventListener("keydown", cancel);
  }, []);

  const name = (patient: Patient) => patient.case.i18n[locale].name;
  const nameOf = (key: number) => {
    const patient = game.patients.find((p) => p.key === key);
    return patient ? name(patient) : "";
  };
  const nurseName = (id: 0 | 1) => (id === 0 ? text.you : text.partner);

  const place = (from: Held, target: Target) => {
    onDrop(from, target);
    playEffect("pop");
    setPicked(null);
  };

  const tap = (target: Target) => {
    if (held && canDrop(game, held, target)) return place(held, target);
    const self = asHeld(target);
    if (!self || same(held, self)) return setPicked(null);
    playEffect("click");
    setPicked(self);
  };

  const onPointerDown = (event: PointerEvent) => {
    justDragged.current = false;
    const target = targetAt(event.target as Element);
    const self = target && asHeld(target);
    if (event.button !== 0 || !self) return;
    press.current = { x: event.clientX, y: event.clientY, held: self, moved: false };
  };

  const onPointerMove = (event: PointerEvent) => {
    const start = press.current;
    if (!start) return;
    const distance = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    if (!start.moved && distance < DRAG_THRESHOLD) return;
    if (!start.moved) {
      start.moved = true;
      // Held by the board, because the card being dragged can leave the ward.
      event.currentTarget.setPointerCapture(event.pointerId);
      setPicked(start.held);
    }
    setGhost({ x: event.clientX, y: event.clientY });
  };

  const onPointerUp = (event: PointerEvent) => {
    const start = press.current;
    press.current = null;
    setGhost(null);
    if (!start?.moved) return;
    // The browser may send a click after a drag. It must not count as a tap.
    justDragged.current = true;
    setTimeout(() => (justDragged.current = false));
    const target = document
      .elementsFromPoint(event.clientX, event.clientY)
      .map(targetAt)
      .find(Boolean);
    if (target && canDrop(game, start.held, target)) place(start.held, target);
    else setPicked(null);
  };

  // The browser took the gesture over, for example to scroll the waiting area.
  const onPointerCancel = () => {
    if (press.current?.moved) setPicked(null);
    press.current = null;
    setGhost(null);
  };

  const onClick = (event: MouseEvent) => {
    const target = targetAt(event.target as Element);
    if (target && !justDragged.current) tap(target);
  };

  /** Marks something that can be dropped on. The board itself handles the pointer. */
  const spot = (target: Target, className?: string) => {
    const self = asHeld(target);
    const isHeld = self !== null && same(held, self);
    return {
      type: "button" as const,
      "data-drop": JSON.stringify(target),
      "aria-pressed": self ? isHeld : undefined,
      className: cn(
        "rounded-2xl text-left transition-[background-color,box-shadow,opacity] duration-200 cursor-pointer",
        className,
        held && canDrop(game, held, target) && "ring-2 ring-primary",
        isHeld && "ring-2 ring-sunshine-container bg-surface-container-highest"
      ),
    };
  };

  const withNurses = (patient: Patient) =>
    ([0, 1] as const)
      .filter((id) => game.nurses[id] === patient.key)
      .map((id) => (
        <span
          key={id}
          className="animate-pop inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-on-primary"
        >
          <Stethoscope className="h-3 w-3" aria-hidden="true" />
          {nurseName(id)}
        </span>
      ));

  const waiting = game.patients.filter((p) => p.bed === null);

  const waitingCard = (patient: Patient) => {
    const words = patient.case.i18n[locale];
    const leaving = patient.case.tier === "minor" && patient.patience < LEAVING_SOON_SECONDS;
    return (
      <button
        key={patient.key}
        {...spot(
          { kind: "patient", key: patient.key },
          "animate-pop w-64 shrink-0 space-y-2 bg-surface-container-lowest p-3.5 shadow-card touch-pan-x select-none lg:w-full lg:touch-pan-y"
        )}
      >
        <span className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="text-sm font-bold">{words.name}</span>
          {withNurses(patient)}
        </span>
        <span className="block text-sm">“{words.words}”</span>
        <span className="block text-xs text-on-surface-variant">{words.sign}</span>
        {patient.reading && <Readings vitals={patient.reading.vitals} locale={locale} />}
        {nursesWith(game, patient.key) > 0 ? (
          <Meter value={checkProgress(patient)} label={text.checking} />
        ) : isCritical(patient) ? (
          <span className="flex items-center gap-1.5 text-xs font-bold text-error">
            <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
            {text.slumped}
          </span>
        ) : leaving ? (
          <span className="block text-xs font-bold text-on-sunshine-container">
            {text.leavingSoon}
          </span>
        ) : (
          <span className="block text-xs text-on-surface-variant">
            {patient.reading
              ? text.checkedAgo(Math.floor(game.time - patient.reading.at))
              : text.notChecked}
          </span>
        )}
      </button>
    );
  };

  const bedCard = (bed: number) => {
    const label = bed === SIDE_ROOM ? text.sideRoom : text.bed(bed + 1);
    const patient = game.patients.find((p) => p.bed === bed);
    const heading = (extra: ReactNode) => (
      <span className="flex flex-wrap items-center justify-between gap-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant">
          {bed === SIDE_ROOM && <DoorClosed className="h-3.5 w-3.5" aria-hidden="true" />}
          {label}
        </span>
        {extra}
      </span>
    );

    if (!patient) {
      return (
        <button
          key={bed}
          {...spot(
            { kind: "bed", bed },
            "flex flex-col border-2 border-dashed border-outline-variant p-3"
          )}
        >
          {heading(null)}
          <span className="m-auto text-sm text-on-surface-variant">
            {bed === SIDE_ROOM ? text.sideRoomFree : text.bedFree}
          </span>
        </button>
      );
    }

    const vitals = readVitals(patient);
    const alarm = isCritical(patient);
    const nurses = nursesWith(game, patient.key);
    const needed = patient.case.ambulance ? 2 : 1;
    return (
      <button
        key={bed}
        {...spot(
          { kind: "patient", key: patient.key },
          cn(
            "flex flex-col gap-1.5 bg-surface-container-lowest p-3 shadow-card touch-none select-none",
            alarm && "bg-error-container"
          )
        )}
      >
        {heading(
          alarm ? (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-on-error-container">
              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
              {text.alarm}
            </span>
          ) : null
        )}
        <span className="flex flex-wrap items-center justify-between gap-1">
          <span className="text-sm font-bold">{name(patient)}</span>
          <span className="flex gap-1">{withNurses(patient)}</span>
        </span>
        <PulseTrace
          rate={vitals.heart}
          className={cn("h-5 sm:h-8", alarm ? "text-error" : "text-secondary")}
        />
        <Readings vitals={vitals} locale={locale} inline />
        <span className="mt-auto block">
          {nurses >= needed ? (
            <Meter value={treatmentProgress(patient)} label={text.treating} />
          ) : (
            <span className="text-xs font-bold text-on-sunshine-container">
              {needed === 2 ? text.needsTwo : text.needsNurse}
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
        {...spot(
          { kind: "nurse", id },
          cn(
            "flex min-h-14 min-w-0 flex-1 items-center gap-2.5 px-3 py-2 touch-none select-none",
            at === null ? "bg-primary-container shadow-card" : "bg-surface-container-high"
          )
        )}
      >
        <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary sm:flex">
          <Stethoscope className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block text-sm font-bold">{nurseName(id)}</span>
          <span className="block truncate text-xs text-on-surface-variant">
            {at === null ? text.nurseFree : text.nurseWith(nameOf(at))}
          </span>
        </span>
      </button>
    );
  };

  const event = game.event;
  const message = held
    ? text.hints[held.kind]
    : stopped
      ? text.hints.stopped
      : event
        ? text.events[event.kind](event.case.i18n[locale].name)
        : text.hints.idle;
  const canReturn = held !== null && canDrop(game, held, { kind: "waiting" });

  return (
    <div
      className="flex flex-1 flex-col gap-4"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onClick={onClick}
    >
      <div className="grid flex-1 content-start gap-2 sm:gap-4 lg:grid-cols-2 lg:gap-6">
        <section aria-label={text.waiting} className="min-w-0 space-y-2">
          <h2 className="text-sm font-bold">{text.waiting}</h2>
          <div className="-mx-4 flex min-h-48 items-start gap-3 overflow-x-auto px-4 pt-1 pb-2 lg:mx-0 lg:grid lg:grid-cols-2 lg:items-start lg:overflow-visible lg:px-0">
            {waiting.map(waitingCard)}
            {waiting.length === 0 && !canReturn && (
              <p className="py-6 text-sm text-on-surface-variant">{text.waitingEmpty}</p>
            )}
            {canReturn && (
              <button
                {...spot(
                  { kind: "waiting" },
                  "min-h-14 w-64 shrink-0 border-2 border-dashed border-outline-variant p-3 text-sm font-semibold lg:w-full"
                )}
              >
                {text.station}
              </button>
            )}
          </div>
        </section>

        <section aria-label={text.beds} className="min-w-0 space-y-2">
          <h2 className="sr-only text-sm font-bold sm:not-sr-only">{text.beds}</h2>
          <div className="grid auto-rows-[minmax(9.75rem,auto)] sm:auto-rows-[minmax(11rem,auto)] grid-cols-2 gap-3 pt-1">
            {Array.from({ length: BED_COUNT }, (_, bed) => bedCard(bed))}
          </div>
        </section>
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 space-y-2.5 border-t border-hairline bg-surface-container-low px-4 pt-3 pb-4 sm:mx-0 sm:rounded-t-3xl sm:border-x">
        <div className="flex min-h-9 items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm font-semibold sm:text-base">
            <span key={message} className="animate-rise inline-block">
              {message}
            </span>
          </p>
          {stopped && (
            <Button size="sm" variant="secondary" onClick={onWait}>
              {text.wait}
            </Button>
          )}
        </div>
        <div className="flex gap-2 sm:gap-2.5">
          <div
            role="group"
            aria-label={text.nurses}
            className="flex min-w-0 flex-2 gap-2 sm:gap-2.5"
          >
            {nurseToken(0)}
            {nurseToken(1)}
          </div>
          <button
            {...spot(
              { kind: "clinic" },
              "flex min-h-14 min-w-0 flex-1 items-center gap-2.5 bg-secondary-container px-3 py-2 text-on-secondary-fixed"
            )}
          >
            <DoorOpen className="hidden h-5 w-5 shrink-0 sm:block" aria-hidden="true" />
            <span className="leading-tight">
              <span className="block text-sm font-bold">{text.clinic}</span>
              <span className="hidden text-xs sm:block">{text.clinicHint}</span>
            </span>
          </button>
        </div>
        <NormalReadings locale={locale} />
      </div>

      {ghost && held && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[90] rounded-full bg-primary px-4 py-2 text-sm font-bold text-on-primary shadow-float"
          style={{ transform: `translate(${ghost.x}px, ${ghost.y}px) translate(-50%, -130%)` }}
        >
          {held.kind === "nurse" ? nurseName(held.id) : nameOf(held.key)}
        </div>
      )}
    </div>
  );
}

export function NormalReadings({ locale }: { locale: Locale }) {
  const text = copy[locale];
  return (
    <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-on-surface-variant">
      <dt className="font-bold text-on-surface">{text.normal.title}</dt>
      {READINGS.map((name) => (
        <dd key={name}>
          {text.vitals[name]}{" "}
          <span className="font-semibold text-on-surface tabular-nums">{text.normal[name]}</span>
        </dd>
      ))}
    </dl>
  );
}
