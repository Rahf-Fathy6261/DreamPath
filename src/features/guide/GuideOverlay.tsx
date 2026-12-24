"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DreamyMascot } from "@/components/dreamy/DreamyMascot";
import { PopBurst } from "@/components/dreamy/PopBurst";
import { Button } from "@/components/ui";
import { copy } from "@/content/i18n/sections/guide";
import { EDGE, GAP, cleanCut, placeGroup, type Box } from "@/features/guide/place";
import { GUIDE_STEPS, LAST_STEP, partProgress } from "@/features/guide/steps";
import { charsSpoken, cueTarget } from "@/features/guide/sync";
import { useGuideStore } from "@/features/guide/useGuideStore";
import { playEffect, prefersCalm } from "@/features/settings/effects";
import { useSettingsStore } from "@/features/settings/useSettingsStore";
import { useHydrated } from "@/lib/useHydrated";
import { useLocale } from "@/lib/useLocale";
import { playRecording, stopSpeaking } from "@/utils/sound";

/** A paused guide picks up once per browser tab, not on every page. */
const TAB_KEY = "dreampath-guide-tab";
/** Room around the lit feature, so the halo does not touch it. */
const PAD = 10;
/** The tallest box treated as one part of a feature (a card, a button, a line of text). */
const PART = 140;

/**
 * Dreamy walks a new student through the whole site, one feature at a time: the page dims, the
 * feature glows, and Dreamy flies over to talk about it. Every step can be skipped or left for later.
 */
export function GuideOverlay() {
  const hydrated = useHydrated();
  const { status, start, resume } = useGuideStore();

  // Starts on the first visit on this device, and picks up a paused guide once per tab.
  useEffect(() => {
    if (!hydrated) return;
    const { status: saved } = useGuideStore.getState();
    if (saved === "new") start();
    else if (saved === "paused" && !window.sessionStorage.getItem(TAB_KEY)) resume();
    window.sessionStorage.setItem(TAB_KEY, "1");
  }, [hydrated, start, resume]);

  return hydrated && status === "running" ? <GuideStage /> : null;
}

function GuideStage() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const t = copy[locale];
  const { step, go, pause, finish } = useGuideStore();
  const readAloud = useSettingsStore((state) => state.readAloudEnabled);
  const setSettings = useSettingsStore((state) => state.setSettings);
  const current = GUIDE_STEPS[step];
  const onRoute = pathname === current.route;
  const line = t.steps[current.id];
  // The welcome asks whether to read aloud, so it is never read itself.
  const voiceOn = readAloud && step !== 0;

  // How much of the line Dreamy has said; the typed text and the light follow it.
  const [said, setSaid] = useState({ step, chars: 0 });
  const spoken = said.step === step ? said.chars : 0;
  const [glide, setGlide] = useState({ step, index: 0 });
  const targetIndex = voiceOn
    ? Math.min(cueTarget(line, t.cues[current.id] ?? [], spoken), current.targets.length - 1)
    : glide.step === step
      ? glide.index
      : 0;
  const selector = current.targets[targetIndex];
  const [spot, setSpot] = useState<Box | null>(null);
  // True while the light follows the student's own scrolling: it then moves at once, not in a glide.
  const [snap, setSnap] = useState(false);
  // The step whose feature is lit: Dreamy starts talking once the light has reached it.
  const [litStep, setLitStep] = useState(-1);
  const [view, setView] = useState({ w: 1280, h: 800 });
  const [group, setGroup] = useState({ w: 560, h: 260 });
  const groupRef = useRef<HTMLDivElement>(null);
  const dreamyRef = useRef<HTMLDivElement>(null);
  const [burst, setBurst] = useState<{ id: number; x: number; y: number } | null>(null);

  // Each step lives on one page: go there first.
  useEffect(() => {
    if (!onRoute) router.push(current.route);
  }, [onRoute, current.route, router]);

  // Read silently, the practice step glides the light across the lesson, the quiz and the scenario.
  useEffect(() => {
    if (current.targets.length < 2 || voiceOn) return;
    const timer = window.setInterval(
      () =>
        setGlide((g) => ({
          step,
          index: ((g.step === step ? g.index : 0) + 1) % current.targets.length,
        })),
      2200
    );
    return () => window.clearInterval(timer);
  }, [step, current.targets.length, voiceOn]);

  // Finds the feature (pages can take a moment to draw it), brings it on screen and follows it.
  // The light glides only once the page has stopped scrolling: chasing a moving target made it wobble.
  useEffect(() => {
    if (!onRoute) return;
    let frame = 0;
    let tries = 0;
    let scrolled = false;
    let settled = false;
    let lastTop = Number.NaN;
    let still = 0;
    let waits = 0;
    const measure = () => {
      setView({ w: window.innerWidth, h: window.innerHeight });
      const el = selector ? document.querySelector(selector) : null;
      if (!el) {
        if (selector && tries++ < 120) frame = requestAnimationFrame(measure);
        else {
          setSpot(null);
          setLitStep(step);
        }
        return;
      }
      if (!scrolled) {
        scrolled = true;
        // Lit features sit near the top (see scroll-margin in globals.css), leaving room below.
        el.scrollIntoView({ block: "start", behavior: prefersCalm() ? "auto" : "smooth" });
      }
      const b = el.getBoundingClientRect();
      if (!settled) {
        still = Math.abs(b.top - lastTop) < 0.5 ? still + 1 : 0;
        lastTop = b.top;
        // Three still frames in a row, or about a second at most.
        if (still < 3 && waits++ < 60) {
          frame = requestAnimationFrame(measure);
          return;
        }
      }
      // A tall feature is lit only down to where Dreamy stands, so he never covers it. On phones he
      // stands above the bottom menu; on wider screens he is placed under the light.
      const group = groupRef.current?.getBoundingClientRect();
      const limit =
        window.innerWidth < 640 && group
          ? group.top - GAP - PAD
          : window.innerHeight - EDGE - (group?.height ?? 260) - GAP - PAD;
      const top = Math.max(b.top, EDGE + PAD);
      // The parts the light must not slice: anything up to card size. Taller boxes are columns and
      // backgrounds, which a cut has to cross.
      const parts =
        b.bottom <= limit
          ? []
          : [...el.querySelectorAll("*")]
              .map((c) => c.getBoundingClientRect())
              .filter((r) => r.height > 0 && r.height <= PART);
      // Cut the light only where it slices nothing and still shows most of the feature. Otherwise,
      // on wider screens, light all of it: Dreamy then stands in the bottom corner (placeGroup). On
      // phones he cannot move, so the light stops above him.
      const cut = b.bottom <= limit ? null : cleanCut(parts, limit, PAD);
      const end =
        b.bottom <= limit
          ? b.bottom
          : cut !== null && cut - top >= (b.bottom - top) / 2
            ? cut
            : window.innerWidth < 640
              ? limit
              : Math.min(b.bottom, window.innerHeight - EDGE - PAD);
      const bottom = Math.max(top + 48, end);
      setSnap(settled);
      settled = true;
      setSpot({ x: b.left - PAD, y: top - PAD, w: b.width + PAD * 2, h: bottom - top + PAD * 2 });
      setLitStep(step);
    };
    frame = requestAnimationFrame(measure);
    const follow = () => {
      if (!settled) return; // The page is still scrolling to the feature: the settle loop handles it.
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  }, [onRoute, selector, step]);

  // Dreamy and his bubble are measured as drawn, so they can be placed beside the feature.
  useEffect(() => {
    const el = groupRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setGroup({ w: el.offsetWidth, h: el.offsetHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Dreamy reads each line aloud when the student asked for it, once he has reached the feature.
  const ready = onRoute && (current.targets.length === 0 || litStep === step);
  useEffect(() => {
    if (!voiceOn || !ready) return;
    const progress = playRecording(`/audio/dreamy/${current.id}.${locale}.mp3`, line, locale);
    let frame = requestAnimationFrame(function follow() {
      const chars = charsSpoken(line, progress());
      setSaid((s) => (s.step === step && s.chars === chars ? s : { step, chars }));
      if (chars < line.length) frame = requestAnimationFrame(follow);
    });
    return () => {
      cancelAnimationFrame(frame);
      stopSpeaking();
    };
  }, [voiceOn, ready, step, current.id, locale, line]);

  // Sparkles and a chime when the guide is finished.
  useEffect(() => {
    if (step !== LAST_STEP) return;
    const timer = window.setTimeout(() => {
      playEffect("levelUp");
      const box = dreamyRef.current?.getBoundingClientRect();
      if (box && !prefersCalm()) {
        setBurst({ id: Date.now(), x: box.left + box.width / 2, y: box.top + box.height * 0.45 });
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [step]);

  const move = (next: number) => {
    playEffect("appear");
    go(next);
  };
  const chooseVoice = (on: boolean) => {
    setSettings({ readAloudEnabled: on });
    move(1);
  };
  const end = () => {
    stopSpeaking();
    finish();
  };
  const later = () => {
    stopSpeaking();
    pause();
  };

  // While the next page loads, the light and Dreamy wait where they are, then make one move.
  const place = placeGroup(spot, group, view);
  // Never zero-sized: browsers skip the shadow of an empty box, and the page would not dim.
  const hole = spot ?? { x: view.w / 2 - 1, y: view.h / 2 - 1, w: 2, h: 2 };
  const { part, index, total } = partProgress(step);
  const isFirst = step === 0;
  const isLast = step === LAST_STEP;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.label}
      className="guide fixed inset-0 z-[90]"
      onKeyDown={(e) => e.key === "Escape" && later()}
    >
      <div
        className="guide-spot"
        style={{ left: hole.x, top: hole.y, width: hole.w, height: hole.h }}
        data-lit={(onRoute && spot) || undefined}
        data-snap={snap || undefined}
        aria-hidden="true"
      />
      <div className="guide-vignette" aria-hidden="true" />
      {burst && <PopBurst key={burst.id} x={burst.x} y={burst.y} onDone={() => setBurst(null)} />}

      <div
        ref={groupRef}
        className="guide-group fixed left-3 right-3 bottom-24 flex items-end gap-2 sm:right-auto sm:bottom-auto sm:left-0 sm:top-0 sm:w-[600px] sm:gap-3"
        style={{ "--gx": `${place.x}px`, "--gy": `${place.y}px` } as CSSProperties}
        data-snap={snap || undefined}
      >
        <div ref={dreamyRef} className="guide-dreamy shrink-0 -mb-2" aria-hidden="true">
          <DreamyMascot size="sm" mood={current.mood} isWaving={isFirst || isLast} />
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div
            key={step}
            className="guide-bubble animate-pop relative rounded-3xl bg-surface-container-lowest text-on-surface border border-hairline shadow-float px-5 py-4"
          >
            <span aria-hidden="true" className="guide-tail" />
            <p className="text-[11px] font-bold text-primary mb-1">{t.parts[part]}</p>
            <Typed text={line} shown={voiceOn ? spoken : undefined} />
            {isFirst && (
              <>
                <p className="mt-3 text-sm font-semibold text-on-surface">{t.readAsk}</p>
                <p className="mt-0.5 text-xs text-on-surface-variant">{t.voiceNote}</p>
              </>
            )}
          </div>

          {/* One row under the bubble: Back and Next on the right, progress on the left. Wraps on
              narrow screens with the buttons on top. Saves a row, so tall features fit above it. */}
          <div className="flex flex-row-reverse flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="flex items-center gap-2">
              {isFirst ? (
                <>
                  <Button variant="secondary" onClick={() => chooseVoice(false)}>
                    {t.readNo}
                  </Button>
                  <Button onClick={() => chooseVoice(true)} autoFocus>
                    {t.readYes}
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="secondary" onClick={() => move(step - 1)}>
                    {t.back}
                  </Button>
                  <Button onClick={() => (isLast ? end() : move(step + 1))} autoFocus key={step}>
                    {isLast ? t.done : t.next}
                  </Button>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 px-1 text-xs font-semibold whitespace-nowrap text-inverse-on-surface">
              <span className="flex items-center gap-2">
                <span className="flex gap-1" aria-hidden="true">
                  {Array.from({ length: total }, (_, n) => (
                    <span
                      key={n}
                      className={`h-1.5 rounded-full transition-all ${n === index ? "w-5 bg-inverse-on-surface" : "w-1.5 bg-inverse-on-surface/40"}`}
                    />
                  ))}
                </span>
                <span>{t.progress(index + 1, total)}</span>
              </span>
              <span className="flex gap-3">
                {!isLast && (
                  <>
                    <button type="button" onClick={later} className="guide-link">
                      {t.later}
                    </button>
                    <button type="button" onClick={end} className="guide-link">
                      {t.skip}
                    </button>
                  </>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Types Dreamy's line out, at his speaking pace when `shown` comes from his voice. The hidden rest
 * keeps the bubble its final size from the start.
 */
function Typed({ text, shown: voiced }: { text: string; shown?: number }) {
  const [typed, setTyped] = useState(() => (prefersCalm() ? text.length : 0));
  const shown = voiced === undefined || prefersCalm() ? typed : voiced;
  useEffect(() => {
    if (voiced !== undefined || typed >= text.length) return;
    const timer = window.setTimeout(() => setTyped((n) => n + 2), 18);
    return () => window.clearTimeout(timer);
  }, [voiced, typed, text.length]);
  return (
    <p className="text-base leading-snug font-semibold">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, shown)}
        <span className="invisible">{text.slice(shown)}</span>
      </span>
    </p>
  );
}
