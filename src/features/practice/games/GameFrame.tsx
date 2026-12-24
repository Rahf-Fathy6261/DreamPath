"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Check, GraduationCap, Pause, Play, Star, X } from "lucide-react";
import { Badge, Button, Card, PageHeader } from "@/components/ui";
import { copy } from "@/content/i18n/sections/games";
import type { Locale } from "@/content/schemas";
import { Coach } from "@/features/practice/games/Coach";
import { hasSeenTutorial, markTutorialSeen } from "@/features/practice/games/seenTutorials";
import {
  ROUND_COUNT,
  gameStars,
  type GameKit,
  type GameState,
  type RoundResult,
} from "@/features/practice/games/types";
import { playSuccessSound } from "@/features/practice/playSuccessSound";
import { useProgressionStore } from "@/features/progression/useProgressionStore";
import { playEffect } from "@/features/settings/effects";
import { getDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TICK_SECONDS = 0.2;
/** A failed attempt costs the same however badly it went. */
const FAILED_ROUND_MISTAKES = 2;

interface Run<S> {
  phase: "practice" | "briefing" | "playing" | "end";
  game: S;
  /** Ids from finished rounds, so each round brings something new. */
  seen: string[];
  pastMistakes: number;
  firstTime: boolean;
  /** Dreamy is showing this round's new part. */
  demo: boolean;
}

const roundMistakes = (game: GameState) =>
  game.status === "lost" ? FAILED_ROUND_MISTAKES : game.mistakes;

interface GameFrameProps<S extends GameState> {
  kit: GameKit<S>;
  locale: Locale;
  localHref: (path: string) => string;
}

/** Everything around a game: introduction, lesson, three rounds, results and stars. */
export function GameFrame<S extends GameState>({ kit, locale, localHref }: GameFrameProps<S>) {
  const { activity, Board, Cover } = kit;
  const text = copy[locale];
  const words = kit.copy[locale];
  const dict = getDictionary(locale);
  const { completedActivityIds, completeActivity } = useProgressionStore();
  const done = completedActivityIds.includes(activity.id);

  const [relaxed, setRelaxed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState<Run<S> | null>(null);
  const [lessonRuns, setLessonRuns] = useState(false);
  /** Relaxed mode: the clock runs until something other than this event happens. */
  const [waitingPast, setWaitingPast] = useState<number | null>(null);
  const panel = useRef<HTMLDialogElement>(null);

  const game = run?.game;
  const taught = run?.phase === "practice" || !!run?.demo;
  const playing = run?.phase === "playing" && game?.status === "playing";
  const stopped =
    relaxed &&
    !!playing &&
    !taught &&
    (kit.idle?.(game!) ?? false) &&
    waitingPast !== (game!.event?.id ?? 0);
  const running = taught ? lessonRuns && !paused : playing && !paused && !stopped;
  const finished = run?.phase === "playing" && game?.status === "won" && game.round === 2;
  const screen = run ? `${run.phase}-${game!.round}-${game!.status}` : null;
  const step = kit.step;

  const change = useCallback((move: (state: S) => S) => {
    setRun((r) => r && { ...r, game: move(r.game) });
  }, []);

  useEffect(() => {
    if (!running || !step) return;
    const timer = window.setInterval(
      () => change((state) => step(state, TICK_SECONDS)),
      TICK_SECONDS * 1000
    );
    return () => window.clearInterval(timer);
  }, [running, step, change]);

  // Nobody should lose a round because a message took them to another tab.
  useEffect(() => {
    const pause = () => document.hidden && setPaused(true);
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, []);

  // Paid as soon as the last round is won, even if the student closes the game there.
  useEffect(() => {
    if (!finished) return;
    completeActivity({
      activityId: activity.id,
      xpReward: activity.xpReward,
      skillImpacts: activity.skillImpacts,
      missionCountDelta: 1,
    });
    playSuccessSound();
  }, [finished, completeActivity, activity]);

  // Closed again when the student leaves the page, or it would keep the next page blocked.
  const open = run !== null;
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

  const practise = () => {
    setPaused(false);
    setRun({
      phase: "practice",
      game: kit.practice.create(),
      seen: [],
      pastMistakes: 0,
      firstTime: !done,
      demo: false,
    });
  };

  const begin = () => {
    if (!hasSeenTutorial(activity.id)) return practise();
    setPaused(false);
    startRounds();
  };

  const startRounds = () => {
    setWaitingPast(null);
    setRun({
      phase: "briefing",
      game: kit.create(0, []),
      seen: [],
      pastMistakes: 0,
      firstTime: !done,
      demo: false,
    });
  };

  const endPractice = () => {
    markTutorialSeen(activity.id);
    startRounds();
  };

  const demoId = (round: number) => `${activity.id}:${round}`;

  const startRound = (r: Run<S>) => {
    const { round } = r.game;
    setRun({
      ...r,
      phase: "playing",
      demo: !!kit.demos?.[round] && !hasSeenTutorial(demoId(round)),
    });
  };

  const endDemo = () => {
    markTutorialSeen(demoId(run!.game.round));
    setRun((r) => r && { ...r, demo: false });
  };

  const leave = () => {
    setPaused(false);
    setRun(null);
  };

  const continueFrom = (r: Run<S>) => {
    setWaitingPast(null);
    const pastMistakes = r.pastMistakes + roundMistakes(r.game);
    const seen = [...r.seen, ...kit.seen(r.game)];
    const { round, status } = r.game;
    if (status === "lost") {
      return setRun({ ...r, game: kit.create(round, seen), seen, pastMistakes });
    }
    if (round === ROUND_COUNT - 1) return setRun({ ...r, phase: "end", pastMistakes });
    setRun({ ...r, phase: "briefing", game: kit.create(round + 1, seen), seen, pastMistakes });
  };

  const title = activity.i18n[locale].title;
  const board = run && game && (
    <Board
      game={game}
      locale={locale}
      stopped={stopped}
      change={change}
      onWait={() => setWaitingPast(game.event?.id ?? 0)}
    />
  );

  return (
    <>
      <PageHeader
        title={title}
        subtitle={words.subtitle}
        action={done ? <Badge variant="sage">{dict.practice.completedBadge}</Badge> : undefined}
      />

      <div className="night-scope night-sky overflow-hidden rounded-3xl text-on-surface shadow-card">
        <div className="h-52 overflow-hidden sm:h-64" aria-hidden="true">
          <Cover />
        </div>
        <div className="space-y-5 p-6 sm:p-8">
          <p className="max-w-[60ch] text-base leading-relaxed">{words.intro}</p>
          {step && (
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
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button size="lg" onClick={begin}>
              <Play className="h-4 w-4" aria-hidden="true" />
              {text.start}
            </Button>
            <Button size="lg" variant="ghost" onClick={practise}>
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              {text.showMe}
            </Button>
            <span className="text-sm text-on-surface-variant">{words.length}</span>
          </div>
        </div>
      </div>
      {done && <p className="text-xs text-on-surface-variant">{dict.practice.replayNotice}</p>}

      {run && game && (
        <dialog
          ref={panel}
          aria-label={title}
          tabIndex={-1}
          // Escape puts down what is held. It must not close the game.
          onKeyDown={(event) => event.key === "Escape" && event.preventDefault()}
          onClose={leave}
          className="night-scope night-sky fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none flex-col overflow-x-hidden overflow-y-auto overscroll-contain text-on-surface outline-none"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 px-3 pt-3 pb-3 sm:px-6 sm:pt-4">
            <TopBar
              locale={locale}
              run={run}
              done={kit.progress(game)}
              clock={kit.clock?.(game)}
              onPause={playing || taught ? () => setPaused(true) : undefined}
            />
            {paused && (playing || taught) ? (
              <Panel title={text.paused}>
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
            ) : run.phase === "practice" ? (
              <Coach
                key="practice"
                game={game}
                locale={locale}
                steps={kit.practice.steps}
                onStep={setLessonRuns}
                onDone={endPractice}
                onSkip={endPractice}
              >
                {board}
              </Coach>
            ) : run.phase === "briefing" ? (
              <Panel title={words.briefings[game.round].rule}>
                <p className="max-w-[60ch] text-lg leading-relaxed">
                  {words.briefings[game.round].text}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button size="lg" onClick={() => startRound(run)}>
                    {text.startRound(game.round + 1)}
                  </Button>
                  <Button size="lg" variant="ghost" onClick={leave}>
                    {text.leave}
                  </Button>
                </div>
              </Panel>
            ) : run.phase === "end" ? (
              <EndScreen
                kit={kit}
                locale={locale}
                localHref={localHref}
                mistakes={run.pastMistakes}
                xp={run.firstTime ? activity.xpReward : 0}
                onAgain={begin}
              />
            ) : playing && run.demo ? (
              <Coach
                key={demoId(game.round)}
                game={game}
                locale={locale}
                steps={kit.demos![game.round]}
                onStep={setLessonRuns}
                onDone={endDemo}
                onSkip={endDemo}
              >
                {board}
              </Coach>
            ) : playing ? (
              board
            ) : (
              <Debrief
                locale={locale}
                title={game.status === "lost" ? words.lost.title : text.won(game.round + 1)}
                lostText={
                  game.status === "lost" ? `${words.lost.text} ${text.failedNote}` : undefined
                }
                intro={words.resultsIntro}
                results={kit.results(game, locale)}
                button={
                  game.status === "lost"
                    ? text.retry
                    : game.round === ROUND_COUNT - 1
                      ? text.finish
                      : text.next
                }
                onContinue={() => continueFrom(run)}
              />
            )}
          </div>
        </dialog>
      )}
    </>
  );
}

function TopBar<S extends GameState>({
  locale,
  run,
  done,
  clock,
  onPause,
}: {
  locale: Locale;
  run: Run<S>;
  done: number;
  clock?: string;
  onPause?: () => void;
}) {
  const text = copy[locale];
  const { game, phase } = run;
  const practising = phase === "practice";
  const share = phase === "end" ? 1 : practising ? 0 : (game.round + done) / ROUND_COUNT;
  const percent = Math.round(share * 100);
  const mistakes = run.pastMistakes + (phase === "playing" ? roundMistakes(game) : 0);

  return (
    <header className="flex items-center gap-x-3 gap-y-2 sm:gap-x-5">
      {clock && phase !== "end" && (
        <span className="text-lg font-bold tabular-nums sm:text-xl">{clock}</span>
      )}
      <div
        role="progressbar"
        aria-label={text.progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 min-w-8 flex-1 overflow-hidden rounded-full bg-surface-container-highest"
      >
        <div
          className="night-progress h-full rounded-full transition-[width] duration-700"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-xs sm:text-sm">
        {practising ? text.practice : text.round(game.round + 1, ROUND_COUNT)}
      </span>
      {!practising && (
        <span className="text-xs text-on-surface-variant sm:text-sm">
          {text.mistakes(mistakes)}
        </span>
      )}
      {onPause && (
        <Button size="sm" variant="secondary" onClick={onPause}>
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

/** Pictures with a tick or a cross. The first mistake is already open. */
function Debrief({
  locale,
  title,
  lostText,
  intro,
  results,
  button,
  onContinue,
}: {
  locale: Locale;
  title: string;
  lostText?: string;
  intro: string;
  results: RoundResult[];
  button: string;
  onContinue: () => void;
}) {
  const text = copy[locale];
  const [chosen, setChosen] = useState(() => (results.find((r) => !r.ok) ?? results[0])?.key);
  const shown = results.find((r) => r.key === chosen);

  return (
    <Panel title={title}>
      {lostText && <p className="max-w-[60ch] text-base leading-relaxed">{lostText}</p>}
      {results.length > 0 && (
        <p className="text-sm text-on-surface-variant">
          {intro} {text.tapResults}
        </p>
      )}
      <ul className="flex flex-wrap gap-2.5">
        {results.map((result) => (
          <li key={result.key}>
            <button
              type="button"
              aria-pressed={result.key === chosen}
              aria-label={`${result.name}. ${result.ok ? text.right : text.wrong}`}
              onClick={() => {
                playEffect("click");
                setChosen(result.key);
              }}
              className={cn(
                "relative block h-24 w-20 cursor-pointer rounded-2xl bg-surface-container-low",
                result.key === chosen && "ring-2 ring-primary"
              )}
            >
              <span className="block h-full w-full overflow-hidden rounded-2xl">
                {result.picture}
              </span>
              <span
                className={cn(
                  "absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full",
                  result.ok ? "bg-secondary text-on-secondary" : "bg-error text-on-error"
                )}
              >
                {result.ok ? (
                  <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                ) : (
                  <X className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {shown && (
        <div
          key={shown.key}
          aria-live="polite"
          className="animate-rise min-h-20 rounded-2xl bg-surface-container-low p-4"
        >
          <p className="text-base font-bold">{shown.name}</p>
          <p className={cn("text-sm font-semibold", shown.ok ? "text-secondary" : "text-error")}>
            {shown.note}
          </p>
          <p className="mt-1 text-sm leading-relaxed">{shown.why}</p>
        </div>
      )}
      <Button size="lg" onClick={onContinue}>
        {button}
      </Button>
    </Panel>
  );
}

function EndScreen<S extends GameState>({
  kit,
  locale,
  localHref,
  mistakes,
  xp,
  onAgain,
}: {
  kit: GameKit<S>;
  locale: Locale;
  localHref: (path: string) => string;
  mistakes: number;
  xp: number;
  onAgain: () => void;
}) {
  const text = copy[locale];
  const { end } = kit.copy[locale];
  const dict = getDictionary(locale);
  const stars = gameStars(mistakes);
  const [feeling, setFeeling] = useState<"yes" | "some" | "no" | null>(null);

  return (
    <Panel title={end.title}>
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
          {text.mistakes(mistakes)}
          {", "}
          <span className="font-bold">
            +{xp} {dict.common.xpLabel}
          </span>
        </span>
      </div>
      <p className="max-w-[60ch] text-base leading-relaxed">{end.verdicts[stars]}</p>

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
          href={localHref(feeling === "no" ? "/paths" : `/paths/${kit.activity.careerId}`)}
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
