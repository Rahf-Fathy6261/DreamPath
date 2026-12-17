"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Moon, Pause, Play, Star, Sunrise } from "lucide-react";
import { Badge, Button, Card, PageHeader } from "@/components/ui";
import { copy } from "@/content/i18n/sections/nightShift";
import type { Locale } from "@/content/schemas";
import { NIGHT_SHIFT, SHIFT_CASES } from "@/content/shifts/night-shift";
import {
  ROUND_COUNT,
  createRound,
  drop,
  patientTotal,
  shiftStars,
  step,
  type Outcome,
  type RoundState,
} from "@/features/practice/night-shift/engine";
import { PulseTrace } from "@/features/practice/night-shift/PulseTrace";
import { NormalReadings, WardBoard } from "@/features/practice/night-shift/WardBoard";
import { playSuccessSound } from "@/features/practice/playSuccessSound";
import { useProgressionStore } from "@/features/progression/useProgressionStore";
import { playEffect } from "@/features/settings/effects";
import { getDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TICK_SECONDS = 0.2;
/** A failed attempt costs the same however badly it went. */
const FAILED_ROUND_MISTAKES = 2;
const ROUND_START_HOURS = [22, 1, 4];
const GOOD_OUTCOMES: Outcome[] = ["treated", "clinic"];

interface Shift {
  phase: "briefing" | "playing" | "end";
  game: RoundState;
  /** Patients from finished rounds, so each round brings new faces. */
  metIds: string[];
  pastMistakes: number;
  firstTime: boolean;
}

function roundMistakes(game: RoundState): number {
  return game.status === "lost" ? FAILED_ROUND_MISTAKES : game.mistakes;
}

function clock(game: RoundState): string {
  const minutes = ROUND_START_HOURS[game.round] * 60 + Math.floor(game.time);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}`;
}

interface NightShiftGameProps {
  locale: Locale;
  localHref: (path: string) => string;
}

/** The nursing simulation: an introduction on the page, then a full-screen ward at night. */
export function NightShiftGame({ locale, localHref }: NightShiftGameProps) {
  const text = copy[locale];
  const dict = getDictionary(locale);
  const { completedActivityIds, completeActivity } = useProgressionStore();
  const done = completedActivityIds.includes(NIGHT_SHIFT.id);

  const [relaxed, setRelaxed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [shift, setShift] = useState<Shift | null>(null);
  /** Relaxed mode: the clock runs until something other than this event happens. */
  const [waitingPast, setWaitingPast] = useState<number | null>(null);
  const panel = useRef<HTMLDialogElement>(null);

  const game = shift?.game;
  const playing = shift?.phase === "playing" && game?.status === "playing";
  const stopped =
    relaxed && !!playing && game!.nurses.includes(null) && waitingPast !== (game!.event?.id ?? 0);
  const running = playing && !paused && !stopped;
  const finished = game?.status === "won" && game.round === ROUND_COUNT - 1;
  const screen = shift ? `${shift.phase}-${game!.round}-${game!.status}` : null;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setShift((s) => s && { ...s, game: step(s.game, TICK_SECONDS) }),
      TICK_SECONDS * 1000
    );
    return () => window.clearInterval(timer);
  }, [running]);

  // Nobody should lose patients because a message took them to another tab.
  useEffect(() => {
    const pause = () => document.hidden && setPaused(true);
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, []);

  const eventKind = game?.event?.kind;
  const eventId = game?.event?.id;
  useEffect(() => {
    if (eventKind === "checked" || eventKind === "treated" || eventKind === "clinic") {
      playEffect("appear");
    }
  }, [eventKind, eventId]);

  // Paid as soon as the last round is won, even if the student closes the game there.
  useEffect(() => {
    if (!finished) return;
    completeActivity({
      activityId: NIGHT_SHIFT.id,
      xpReward: NIGHT_SHIFT.xpReward,
      skillImpacts: NIGHT_SHIFT.skillImpacts,
      missionCountDelta: 1,
    });
    playSuccessSound();
  }, [finished, completeActivity]);

  // Closed again when the student leaves the page, or it would keep the next page blocked.
  const open = shift !== null;
  useEffect(() => {
    const dialog = panel.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  // Each new screen starts at the top, with keyboard focus inside it.
  useEffect(() => {
    if (!screen) return;
    panel.current?.focus();
    panel.current?.scrollTo(0, 0);
  }, [screen]);

  const begin = () => {
    setPaused(false);
    setWaitingPast(null);
    setShift({
      phase: "briefing",
      game: createRound(0, SHIFT_CASES),
      metIds: [],
      pastMistakes: 0,
      firstTime: !done,
    });
  };

  const leave = () => {
    setPaused(false);
    setShift(null);
  };

  const continueFrom = (s: Shift) => {
    setWaitingPast(null);
    const pastMistakes = s.pastMistakes + roundMistakes(s.game);
    const metIds = [...s.metIds, ...s.game.results.map((r) => r.case.id)];
    if (s.game.status === "lost") {
      setShift({
        ...s,
        game: createRound(s.game.round, SHIFT_CASES, metIds),
        metIds,
        pastMistakes,
      });
      return;
    }
    if (s.game.round === ROUND_COUNT - 1) return setShift({ ...s, phase: "end", pastMistakes });
    setShift({
      ...s,
      phase: "briefing",
      game: createRound(s.game.round + 1, SHIFT_CASES, metIds),
      metIds,
      pastMistakes,
    });
  };

  const titles = NIGHT_SHIFT.i18n[locale];

  return (
    <>
      <PageHeader
        title={titles.title}
        subtitle={text.subtitle}
        action={done ? <Badge variant="sage">{dict.practice.completedBadge}</Badge> : undefined}
      />

      <div className="night-scope night-sky overflow-hidden rounded-3xl text-on-surface shadow-card">
        <div className="flex items-center gap-3 px-6 pt-6 sm:px-8 sm:pt-8">
          <Moon className="h-6 w-6 text-primary" aria-hidden="true" />
          <span className="text-2xl font-bold tabular-nums">22:00</span>
        </div>
        <PulseTrace rate={72} className="my-4 h-16 text-secondary" />
        <div className="space-y-5 px-6 pb-6 sm:px-8 sm:pb-8">
          <p className="max-w-[60ch] text-base leading-relaxed">{text.intro}</p>
          <label className="flex max-w-[60ch] cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={relaxed}
              onChange={(event) => setRelaxed(event.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
            />
            <span className="text-sm">
              <span className="block font-bold">{text.relaxed.label}</span>
              <span className="text-on-surface-variant">{text.relaxed.hint}</span>
            </span>
          </label>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button size="lg" onClick={begin}>
              <Play className="h-4 w-4" aria-hidden="true" />
              {text.start}
            </Button>
            <span className="text-sm text-on-surface-variant">{text.length}</span>
          </div>
        </div>
      </div>
      {done && <p className="text-xs text-on-surface-variant">{dict.practice.replayNotice}</p>}

      {shift && game && (
        <dialog
          ref={panel}
          aria-label={titles.title}
          tabIndex={-1}
          // Escape puts down what is held. It must not close the game.
          onKeyDown={(event) => event.key === "Escape" && event.preventDefault()}
          onClose={leave}
          className="night-scope night-sky fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none flex-col overflow-y-auto overscroll-contain text-on-surface outline-none"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 px-4 pt-3 sm:px-6 sm:pt-4">
            <TopBar
              locale={locale}
              shift={shift}
              onPause={playing ? () => setPaused(true) : undefined}
            />
            {paused && playing ? (
              <Panel title={text.paused}>
                <p className="text-sm">{text.controls}</p>
                <NormalReadings locale={locale} />
                <div className="flex flex-wrap gap-3">
                  <Button size="lg" onClick={() => setPaused(false)}>
                    {text.resume}
                  </Button>
                  <Button size="lg" variant="ghost" onClick={leave}>
                    {text.leave}
                  </Button>
                </div>
                <p className="text-xs text-on-surface-variant">{text.leaveNote}</p>
              </Panel>
            ) : shift.phase === "briefing" ? (
              <Briefing
                locale={locale}
                round={game.round}
                onStart={() => setShift({ ...shift, phase: "playing" })}
                onLeave={leave}
              />
            ) : shift.phase === "end" ? (
              <EndScreen
                locale={locale}
                localHref={localHref}
                stars={shiftStars(shift.pastMistakes)}
                mistakes={shift.pastMistakes}
                xp={shift.firstTime ? NIGHT_SHIFT.xpReward : 0}
                onAgain={begin}
              />
            ) : playing ? (
              <WardBoard
                game={game}
                locale={locale}
                stopped={stopped}
                onDrop={(held, target) =>
                  setShift((s) => s && { ...s, game: drop(s.game, held, target) })
                }
                onWait={() => setWaitingPast(game.event?.id ?? 0)}
              />
            ) : (
              <Debrief locale={locale} game={game} onContinue={() => continueFrom(shift)} />
            )}
          </div>
        </dialog>
      )}
    </>
  );
}

function TopBar({
  locale,
  shift,
  onPause,
}: {
  locale: Locale;
  shift: Shift;
  onPause?: () => void;
}) {
  const text = copy[locale];
  const { game } = shift;
  const ended = shift.phase === "end";
  const share = ended ? 1 : (game.round + game.results.length / patientTotal(game)) / ROUND_COUNT;
  const percent = Math.round(share * 100);
  const mistakes = shift.pastMistakes + (shift.phase === "playing" ? roundMistakes(game) : 0);

  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-5">
      <span className="text-xl font-bold tabular-nums">{ended ? "07:00" : clock(game)}</span>
      <div className="order-last flex w-full items-center gap-3 sm:order-none sm:w-auto sm:flex-1">
        <Moon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <div
          role="progressbar"
          aria-label={text.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container-highest"
        >
          <div
            className="night-progress h-full rounded-full transition-[width] duration-700"
            style={{ width: `${percent}%` }}
          />
        </div>
        <Sunrise className="h-4 w-4 shrink-0 text-on-sunshine-container" aria-hidden="true" />
      </div>
      <span className="text-sm">{text.round(game.round + 1, ROUND_COUNT)}</span>
      <span className="text-sm text-on-surface-variant">{text.mistakes(mistakes)}</span>
      {onPause && (
        <Button size="sm" variant="secondary" onClick={onPause} className="ml-auto sm:ml-0">
          <Pause className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">{text.pause}</span>
        </Button>
      )}
    </header>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="my-auto flex w-full justify-center py-6">
      <Card padding="lg" variant="elevated" className="animate-pop w-full max-w-2xl space-y-5">
        <h2 className="text-2xl font-bold">{title}</h2>
        {children}
      </Card>
    </div>
  );
}

function Briefing({
  locale,
  round,
  onStart,
  onLeave,
}: {
  locale: Locale;
  round: number;
  onStart: () => void;
  onLeave: () => void;
}) {
  const text = copy[locale];
  const briefing = text.briefings[round];
  return (
    <Panel title={briefing.rule}>
      <p className="max-w-[60ch] text-base leading-relaxed">{briefing.ruleText}</p>
      <figure className="rounded-2xl bg-surface-container-low p-4">
        <blockquote className="text-sm leading-relaxed">“{briefing.story}”</blockquote>
        <figcaption className="mt-1.5 text-xs text-on-surface-variant">{text.sister}</figcaption>
      </figure>
      {round === 0 && (
        <>
          <ol className="list-decimal space-y-2 pl-5 text-sm marker:font-bold marker:text-primary">
            {text.howTo.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
          <p className="text-sm text-on-surface-variant">{text.controls}</p>
        </>
      )}
      <NormalReadings locale={locale} />
      <div className="flex flex-wrap gap-3">
        <Button size="lg" onClick={onStart}>
          {text.startRound(round + 1)}
        </Button>
        <Button size="lg" variant="ghost" onClick={onLeave}>
          {text.leave}
        </Button>
      </div>
    </Panel>
  );
}

function Debrief({
  locale,
  game,
  onContinue,
}: {
  locale: Locale;
  game: RoundState;
  onContinue: () => void;
}) {
  const text = copy[locale].debrief;
  const lost = game.status === "lost";
  const wentWrong = (r: RoundState["results"][number]) =>
    !GOOD_OUTCOMES.includes(r.outcome) || r.returned || r.spread;
  const results = [...game.results].sort((a, b) => Number(wentWrong(b)) - Number(wentWrong(a)));

  return (
    <Panel title={lost ? text.lost : text.won(game.round + 1)}>
      {lost && <p className="max-w-[60ch] text-base leading-relaxed">{text.lostText}</p>}
      <p className="text-sm text-on-surface-variant">{text.intro}</p>
      <ul className="divide-y divide-hairline">
        {results.map((result) => {
          const words = result.case.i18n[locale];
          const notes = [
            text.outcomes[result.outcome],
            result.returned && text.returned,
            result.spread && text.spread,
          ].filter(Boolean);
          return (
            <li key={result.case.id} className="space-y-1 py-3">
              <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-sm font-bold">{words.name}</span>
                <span
                  className={cn(
                    "text-xs font-semibold",
                    wentWrong(result) ? "text-error" : "text-secondary"
                  )}
                >
                  {notes.join(". ")}
                </span>
              </p>
              <p className="text-sm text-on-surface-variant">{words.truth}</p>
            </li>
          );
        })}
      </ul>
      <Button size="lg" onClick={onContinue}>
        {lost ? text.retry : game.round === ROUND_COUNT - 1 ? text.finish : text.next}
      </Button>
    </Panel>
  );
}

function EndScreen({
  locale,
  localHref,
  stars,
  mistakes,
  xp,
  onAgain,
}: {
  locale: Locale;
  localHref: (path: string) => string;
  stars: 1 | 2 | 3;
  mistakes: number;
  xp: number;
  onAgain: () => void;
}) {
  const text = copy[locale].end;
  const dict = getDictionary(locale);
  const [feeling, setFeeling] = useState<"yes" | "some" | "no" | null>(null);

  return (
    <Panel title={text.title}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span role="img" aria-label={text.stars(stars)} className="flex gap-1.5">
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              aria-hidden="true"
              className={cn(
                "animate-pop h-9 w-9",
                n <= stars
                  ? "fill-on-sunshine-container text-on-sunshine-container"
                  : "text-outline-variant"
              )}
              style={{ animationDelay: `${n * 140}ms` }}
            />
          ))}
        </span>
        <span className="text-sm">
          {copy[locale].mistakes(mistakes)}
          {", "}
          <span className="font-bold">
            +{xp} {dict.common.xpLabel}
          </span>
        </span>
      </div>
      <p className="max-w-[60ch] text-base leading-relaxed">{text.verdicts[stars]}</p>

      <fieldset className="space-y-3 rounded-2xl bg-surface-container-low p-4">
        <legend className="float-left mb-3 w-full text-base font-bold">{text.question}</legend>
        <div className="clear-both flex flex-wrap gap-2">
          {(["yes", "some", "no"] as const).map((option) => (
            <Button
              key={option}
              variant={feeling === option ? "primary" : "secondary"}
              aria-pressed={feeling === option}
              onClick={() => setFeeling(option)}
            >
              {text.feelings[option]}
            </Button>
          ))}
        </div>
        <p aria-live="polite" className="text-sm">
          {feeling ? text.replies[feeling] : null}
        </p>
        <p className="text-xs text-on-surface-variant">{text.notSaved}</p>
      </fieldset>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button size="lg" onClick={onAgain}>
          {text.again}
        </Button>
        <Link
          href={localHref(feeling === "no" ? "/paths" : `/paths/${NIGHT_SHIFT.careerId}`)}
          className="text-sm font-semibold text-primary hover:underline"
        >
          {feeling === "no" ? text.otherCareers : text.career}
        </Link>
        <Link
          href={localHref("/modes")}
          className="text-sm font-semibold text-primary hover:underline"
        >
          {dict.practice.backToModes}
        </Link>
      </div>
    </Panel>
  );
}
