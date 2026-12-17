"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Hand } from "lucide-react";
import { DreamyMascot } from "@/components/dreamy/DreamyMascot";
import { Button } from "@/components/ui";
import { copy } from "@/content/i18n/sections/games";
import type { Locale } from "@/content/schemas";
import type { CoachStep } from "@/features/practice/games/types";
import { playEffect } from "@/features/settings/effects";

const GAP = 12;
const EDGE = 10;

const partSelector = (name: string) => `[data-coach~="${name}"]`;

interface CoachProps<S> {
  game: S;
  locale: Locale;
  steps: CoachStep<S>[];
  /** Tells the game whether the clock may run during this step. */
  onStep: (runs: boolean) => void;
  onDone: () => void;
  onSkip: () => void;
  children: ReactNode;
}

/**
 * Dreamy teaches the board one thing at a time. Only the parts a step names stay lit and usable,
 * a hand shows the move, and the lesson goes on when the student has done it.
 */
export function Coach<S>({ game, locale, steps, onStep, onDone, onSkip, children }: CoachProps<S>) {
  const text = copy[locale];
  const [index, setIndex] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const guide = useRef<HTMLDivElement>(null);
  const hand = useRef<HTMLDivElement>(null);
  const step = steps[index];
  const done = step.until?.(game) ?? false;

  const next = () => {
    playEffect("appear");
    if (index === steps.length - 1) onDone();
    else setIndex(index + 1);
  };

  // A short pause, so the student sees what their move did before Dreamy speaks again.
  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(next, 650);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `next` only depends on the step
  }, [done, index]);

  const runs = step.runs ?? false;
  useEffect(() => onStep(runs), [onStep, runs, index]);

  // Bring the parts on screen first, then put Dreamy where the fewest of them are covered.
  useEffect(() => {
    root.current
      ?.querySelector(partSelector(step.hand?.[0] ?? step.focus[0]))
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [step]);

  useLayoutEffect(() => {
    const board = root.current;
    const card = guide.current;
    if (!board || !card) return;
    const place = () => {
      const lit = step.focus
        .flatMap((name) => [...board.querySelectorAll(partSelector(name))])
        .map((part) => part.getBoundingClientRect())
        .filter((box) => box.width > 0);
      const { width, height } = card.getBoundingClientRect();
      const main = lit[0] ?? board.getBoundingClientRect();
      const fitX = (x: number) => Math.max(EDGE, Math.min(window.innerWidth - width - EDGE, x));
      const fitY = (y: number) => Math.max(EDGE, Math.min(window.innerHeight - height - EDGE, y));
      const middleX = main.left + main.width / 2 - width / 2;
      const spots = [
        [middleX, main.bottom + GAP],
        [middleX, main.top - height - GAP],
        [main.right + GAP, main.top],
        [main.left - width - GAP, main.top],
        [EDGE, EDGE],
        [window.innerWidth, EDGE],
        [EDGE, window.innerHeight],
        [window.innerWidth, window.innerHeight],
      ].map(([x, y]) => ({ x: fitX(x), y: fitY(y) }));
      const covered = (spot: { x: number; y: number }) =>
        lit.reduce((sum, box) => {
          const across = Math.min(spot.x + width, box.right) - Math.max(spot.x, box.left);
          const down = Math.min(spot.y + height, box.bottom) - Math.max(spot.y, box.top);
          return sum + Math.max(0, across) * Math.max(0, down);
        }, 0);
      const best = spots.reduce((a, b) => (covered(b) < covered(a) ? b : a));
      card.style.transform = `translate(${best.x}px, ${best.y}px)`;

      const [from, to = from] = step.hand ?? [];
      const middleOf = (name: string) => {
        const box = board.querySelector(partSelector(name))?.getBoundingClientRect();
        return box && { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      };
      const start = from && middleOf(from);
      const end = to && middleOf(to);
      if (!hand.current) return;
      hand.current.style.visibility = start && end ? "visible" : "hidden";
      if (!start || !end) return;
      hand.current.style.setProperty("--from", `${start.x}px ${start.y}px`);
      hand.current.style.setProperty("--to", `${end.x}px ${end.y}px`);
    };
    place();
    window.addEventListener("resize", place);
    const panel = board.closest("dialog");
    panel?.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      panel?.removeEventListener("scroll", place, true);
    };
  });

  const dimmed = `.coaching [data-coach]${step.focus.map((name) => `:not(${partSelector(name)})`).join("")}`;

  return (
    <div
      ref={root}
      className="coaching flex flex-1 flex-col"
      // Dimmed parts ignore the pointer through CSS. This stops the keyboard from using them.
      onClickCapture={(event) => {
        const part = (event.target as Element).closest<HTMLElement>("[data-coach]");
        if (!part) return;
        const names = part.dataset.coach!.split(" ");
        if (!names.some((name) => step.focus.includes(name))) event.stopPropagation();
      }}
    >
      <style>{`${dimmed}{opacity:.28;pointer-events:none;filter:saturate(.5)}`}</style>
      {children}

      <div ref={guide} className="coach-guide fixed top-0 left-0 z-[80] flex items-end">
        <div className="coach-dreamy" aria-hidden="true">
          <DreamyMascot size="sm" mood={done ? "happy" : "idle"} isWaving={index === 0} />
        </div>
        <div
          key={index}
          className="animate-pop mb-3 w-60 space-y-3 rounded-3xl rounded-bl-md bg-inverse-on-surface p-4 text-inverse-surface shadow-float sm:w-72"
        >
          <p aria-live="polite" className="text-base leading-snug font-semibold">
            {step.say[locale]}
          </p>
          <div className="flex items-center justify-between gap-2">
            {step.until ? (
              <span className="flex gap-1" aria-hidden="true">
                {steps.map((_, n) => (
                  <span
                    key={n}
                    className={`h-1.5 w-1.5 rounded-full ${n <= index ? "bg-primary-container" : "bg-outline"}`}
                  />
                ))}
              </span>
            ) : (
              <Button size="sm" onClick={next} autoFocus>
                {text.gotIt}
              </Button>
            )}
            <button
              type="button"
              onClick={onSkip}
              className="cursor-pointer text-xs font-semibold underline underline-offset-2"
            >
              {text.skip}
            </button>
          </div>
        </div>
      </div>

      {step.hand && !done && (
        <div key={`hand-${index}`} ref={hand} className="coach-hand" aria-hidden="true">
          <Hand className="h-10 w-10 fill-on-sunshine-container text-inverse-surface" />
        </div>
      )}
    </div>
  );
}
