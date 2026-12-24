"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Plus, X } from "lucide-react";
import { ChatComposer } from "@/components/dreamy/ChatComposer";
import { ChatThread } from "@/components/dreamy/ChatThread";
import { DreamyAvatar } from "@/components/dreamy/DreamyAvatar";
import { DreamyMascot } from "@/components/dreamy/DreamyMascot";
import { PopBurst } from "@/components/dreamy/PopBurst";
import { playEffect, prefersCalm } from "@/features/settings/effects";
import { copy as dreamyCopy } from "@/content/i18n/sections/dreamy";
import { useDreamyChat } from "@/features/dreamy/useDreamyChat";
import { useProfileStore } from "@/features/profile/useProfileStore";
import { useSettingsStore } from "@/features/settings/useSettingsStore";
import { Button } from "@/components/ui";
import { useLocale } from "@/lib/useLocale";

const STORAGE_KEY = "dreampath_dreamy_pos";

const ICON_BUTTON =
  "w-10 h-10 rounded-full bg-surface-container-lowest border border-hairline flex items-center justify-center text-on-surface hover:bg-surface-container transition shadow-soft cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none";

export function AskDreamyOverlay() {
  const locale = useLocale();
  const t = dreamyCopy[locale];
  const nickname = useProfileStore((state) => state.nickname);
  const chat = useDreamyChat();
  const { mascotMood, setMascotMood } = chat;

  const [isOpen, setIsOpen] = useState(false);

  // Interactive Mascot State
  const [isReady, setIsReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isWaving, setIsWaving] = useState(false);
  const [isHopping, setIsHopping] = useState(false);
  const [tiltDeg, setTiltDeg] = useState(0);
  const [entranceCount, setEntranceCount] = useState(1);
  // The pop-out before the chat opens. The pop-in plays whenever the mascot mounts.
  const [isLeaving, setIsLeaving] = useState(false);
  const [burst, setBurst] = useState<{ id: number; x: number; y: number } | null>(null);
  const lastWaveRef = useRef(0);

  // Ambient speech bubble state
  const [bubbleText, setBubbleText] = useState("");
  const [showAmbientBubble, setShowAmbientBubble] = useState(false);
  const bubbleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const ambientIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const tipIndexRef = useRef(0);

  // "Want me to hide?" Asked before hiding, so one stray tap never makes Dreamy disappear.
  const [askHide, setAskHide] = useState(false);
  const askHideRef = useRef(false);
  const stayRef = useRef<HTMLButtonElement>(null);
  const setSettings = useSettingsStore((state) => state.setSettings);

  // Drag physics refs
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    ox: number;
    oy: number;
    lastX: number;
    hasDragged: boolean;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  // Ambient speech bubble
  const say = useCallback(
    (text: string, ms = 3200) => {
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
      setBubbleText(text);
      setShowAmbientBubble(true);
      setIsWaving(true);
      setMascotMood("happy");
      setTimeout(() => {
        setIsWaving(false);
        setMascotMood("idle");
      }, 1600);

      bubbleTimerRef.current = setTimeout(() => {
        setShowAmbientBubble(false);
      }, ms);
    },
    [setMascotMood]
  );

  const hush = useCallback(() => {
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    setShowAmbientBubble(false);
  }, []);

  // Periodic ambient teaser bubbles
  useEffect(() => {
    if (isOpen) {
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
      return;
    }

    const scheduleNextTeaser = (initial = false) => {
      const delay = initial ? 3000 : 12000 + Math.random() * 6000;
      ambientIntervalRef.current = setTimeout(() => {
        if (!isOpen && !dragRef.current?.hasDragged && !askHideRef.current) {
          const tips = [t.introTip(nickname), ...t.tips];
          const nextTip = tips[tipIndexRef.current % tips.length];
          tipIndexRef.current += 1;
          say(nextTip);
        }
        scheduleNextTeaser(false);
      }, delay);
    };

    scheduleNextTeaser(true);

    return () => {
      if (ambientIntervalRef.current) clearTimeout(ambientIntervalRef.current);
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    };
  }, [isOpen, say, t, nickname]);

  // ------------------------------------------------------------------ Position, with spring physics
  // Dreamy follows the finger while dragged, can be thrown, and springs back inside the screen
  // with a little bounce. One animation loop runs only while it is moving.
  const motionRef = useRef({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, dragging: false });
  const loopRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);
  const shownTiltRef = useRef(0);

  const bounds = useCallback(() => {
    const w = wrapperRef.current?.offsetWidth || 140;
    const h = wrapperRef.current?.offsetHeight || 180;
    const isPhone = window.innerWidth < 768;
    const m = isPhone ? { l: 12, r: 16, t: 48, b: 84 } : { l: 24, r: 36, t: 36, b: 24 };
    return {
      minX: m.l,
      maxX: Math.max(m.l, window.innerWidth - w - m.r),
      minY: m.t,
      maxY: Math.max(m.t, window.innerHeight - h - m.b),
    };
  }, []);

  const paint = useCallback(() => {
    const el = wrapperRef.current;
    const { x, y } = motionRef.current;
    if (el) el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  }, []);

  const savePosition = useCallback(() => {
    try {
      const { tx, ty } = motionRef.current;
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ rx: window.innerWidth - tx, by: window.innerHeight - ty })
      );
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Each frame calls the latest step through a ref, so the loop can schedule itself.
  const stepRef = useRef<(now: number) => void>(() => undefined);
  const frame = useCallback((now: number) => stepRef.current(now), []);

  const step = useCallback(
    (now: number) => {
      const m = motionRef.current;
      const dt = Math.min(0.032, (now - (lastFrameRef.current || now)) / 1000) || 1 / 60;
      lastFrameRef.current = now;

      if (m.dragging) {
        // Close follow with a hint of lag, so it feels held rather than glued.
        const k = 1 - Math.exp(-dt * 40);
        const nx = m.x + (m.tx - m.x) * k;
        const ny = m.y + (m.ty - m.y) * k;
        m.vx = (nx - m.x) / dt;
        m.vy = (ny - m.y) / dt;
        m.x = nx;
        m.y = ny;
      } else {
        // Bouncy spring towards the resting spot.
        const STIFF = 210;
        const DAMP = 15;
        m.vx += ((m.tx - m.x) * STIFF - m.vx * DAMP) * dt;
        m.vy += ((m.ty - m.y) * STIFF - m.vy * DAMP) * dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
      }
      paint();

      // Leans into the movement.
      const tilt = Math.max(-24, Math.min(24, m.vx * 0.03));
      if (Math.abs(tilt - shownTiltRef.current) > 0.4) {
        shownTiltRef.current = tilt;
        setTiltDeg(tilt);
      }

      const settled =
        !m.dragging &&
        Math.abs(m.tx - m.x) < 0.3 &&
        Math.abs(m.ty - m.y) < 0.3 &&
        Math.hypot(m.vx, m.vy) < 6;
      if (settled) {
        m.x = m.tx;
        m.y = m.ty;
        m.vx = m.vy = 0;
        paint();
        shownTiltRef.current = 0;
        setTiltDeg(0);
        loopRef.current = null;
        lastFrameRef.current = 0;
        return;
      }
      loopRef.current = requestAnimationFrame(frame);
    },
    [paint, frame]
  );

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const kick = useCallback(() => {
    if (loopRef.current === null) loopRef.current = requestAnimationFrame(frame);
  }, [frame]);

  /** Moves straight to a spot (first load, window resize). */
  const place = useCallback(
    (x: number, y: number) => {
      const b = bounds();
      const m = motionRef.current;
      m.x = m.tx = Math.max(b.minX, Math.min(b.maxX, x));
      m.y = m.ty = Math.max(b.minY, Math.min(b.maxY, y));
      m.vx = m.vy = 0;
      paint();
    },
    [bounds, paint]
  );

  useEffect(
    () => () => {
      if (loopRef.current !== null) cancelAnimationFrame(loopRef.current);
    },
    []
  );

  useEffect(() => {
    const isPhone = window.innerWidth < 768;
    // Start in the bottom right corner; place() keeps it inside the margins, above the tab bar.
    let initialX = isPhone ? window.innerWidth : window.innerWidth - 160 - 32;
    let initialY = isPhone ? window.innerHeight : window.innerHeight - 200 - 28;

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "");
      if (saved && isFinite(saved.rx) && isFinite(saved.by)) {
        initialX = window.innerWidth - saved.rx;
        initialY = window.innerHeight - saved.by;
      }
    } catch {
      // fallback
    }

    place(initialX, initialY);
    const readyFrame = requestAnimationFrame(() => setIsReady(true));

    const handleResize = () => {
      const { tx, ty } = motionRef.current;
      place(tx, ty);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      cancelAnimationFrame(readyFrame);
      window.removeEventListener("resize", handleResize);
    };
  }, [place]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // fallback
    }
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      ox: motionRef.current.x,
      oy: motionRef.current.y,
      lastX: e.clientX,
      hasDragged: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.hasDragged && Math.hypot(dx, dy) <= 6) return;

    if (!drag.hasDragged) {
      drag.hasDragged = true;
      motionRef.current.dragging = true;
      setIsDragging(true);
      hush();
      setMascotMood("surprised");
    }

    // Past the edge it follows with resistance, like stretching a bubble.
    const b = bounds();
    const rubber = (v: number, lo: number, hi: number) =>
      v < lo ? lo - (lo - v) * 0.35 : v > hi ? hi + (v - hi) * 0.35 : v;
    drag.lastX = e.clientX;
    motionRef.current.tx = rubber(drag.ox + dx, b.minX, b.maxX);
    motionRef.current.ty = rubber(drag.oy + dy, b.minY, b.maxY);
    kick();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.id) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const hasDragged = drag.hasDragged;
    dragRef.current = null;
    setIsDragging(false);

    if (hasDragged) {
      // Thrown a little in the direction it was moving, then springs to rest inside the screen.
      const m = motionRef.current;
      const b = bounds();
      m.dragging = false;
      m.tx = Math.max(b.minX, Math.min(b.maxX, m.x + m.vx * 0.12));
      m.ty = Math.max(b.minY, Math.min(b.maxY, m.y + m.vy * 0.12));
      kick();
      savePosition();
      setIsHopping(true);
      setTimeout(() => setIsHopping(false), 520);
      setMascotMood("idle");
    } else {
      openChat();
    }
  };

  /** Sparkles burst from the middle of the mascot. */
  const sparkle = useCallback(() => {
    const box = wrapperRef.current?.getBoundingClientRect();
    if (!box || prefersCalm()) return;
    setBurst({ id: Date.now(), x: box.left + box.width / 2, y: box.bottom - box.height * 0.42 });
  }, []);
  const clearBurst = useCallback(() => setBurst(null), []);

  // Pops in with sparkles and a chime when it first appears and each time the chat closes.
  useEffect(() => {
    if (!isReady || isOpen) return;
    const frame = requestAnimationFrame(() => {
      sparkle();
      playEffect("appear");
    });
    return () => cancelAnimationFrame(frame);
  }, [isReady, isOpen, sparkle]);

  /** Dreamy pops like a bubble, then the chat grows from where it was. */
  const openChat = () => {
    hush();
    askHideRef.current = false;
    setAskHide(false);
    sparkle();
    playEffect("pop");
    if (prefersCalm()) {
      setIsOpen(true);
      chat.cheer(2000);
      return;
    }
    setIsLeaving(true);
    setTimeout(() => {
      setIsLeaving(false);
      setIsOpen(true);
      chat.cheer(2000);
    }, 200);
  };

  /** A hello wave when the pointer passes over, at most every few seconds. */
  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || dragRef.current) return;
    const now = Date.now();
    if (now - lastWaveRef.current < 4000) return;
    lastWaveRef.current = now;
    setIsWaving(true);
    chat.cheer(1400);
    setTimeout(() => setIsWaving(false), 1400);
  };

  const openHideAsk = () => {
    hush();
    askHideRef.current = true;
    setAskHide(true);
    setMascotMood("surprised");
    playEffect("pop");
    requestAnimationFrame(() => stayRef.current?.focus());
  };

  const closeHideAsk = (hide: boolean) => {
    askHideRef.current = false;
    setAskHide(false);
    if (!hide) {
      chat.cheer(1400);
      return;
    }
    setIsWaving(true);
    setMascotMood("happy");
    setTimeout(() => setSettings({ hideDreamy: true }), prefersCalm() ? 0 : 700);
  };

  // Taps on the hide controls must not start a drag or open the chat.
  const keepTap = (e: React.PointerEvent) => e.stopPropagation();

  const handleCloseChat = () => {
    setIsOpen(false);
    setEntranceCount((prev) => prev + 1);
  };

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 150);
    return () => clearTimeout(timer);
  }, [isOpen, chat.messages]);

  return (
    <>
      {burst && <PopBurst key={burst.id} x={burst.x} y={burst.y} onDone={clearBurst} />}
      {/* 1. FLOATING 3D DREAMY MASCOT */}
      {!isOpen && (
        <div
          ref={(el) => {
            wrapperRef.current = el;
            if (el) {
              const { x, y } = motionRef.current;
              el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="fixed top-0 left-0 z-50 pointer-events-auto cursor-grab active:cursor-grabbing select-none touch-none will-change-transform flex flex-col items-center"
          style={{
            visibility: isReady ? "visible" : "hidden",
          }}
          title={t.mascotHint}
        >
          {!isDragging && !askHide && (
            <button
              type="button"
              onPointerDown={keepTap}
              onPointerUp={keepTap}
              onClick={openHideAsk}
              aria-label={t.hide.button}
              title={t.hide.button}
              className="absolute -left-1 top-6 z-40 w-11 h-11 flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-none group"
            >
              <span className="w-9 h-9 rounded-full bg-surface-container-lowest border border-hairline text-on-surface-variant shadow-card flex items-center justify-center transition-colors group-hover:bg-surface-container-low group-hover:text-on-surface group-focus-visible:ring-2 group-focus-visible:ring-primary">
                <X className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          )}

          {askHide && (
            <div
              onPointerDown={keepTap}
              onPointerUp={keepTap}
              onKeyDown={(e) => e.key === "Escape" && closeHideAsk(false)}
              className="absolute right-[88%] top-2 z-40 w-60 flex flex-col items-end gap-2 cursor-default animate-pop"
            >
              <div
                role="alertdialog"
                aria-labelledby="dreamy-hide-ask"
                className="relative w-full rounded-3xl bg-surface-container-lowest text-on-surface border border-hairline shadow-float px-4 py-3"
              >
                <p id="dreamy-hide-ask" className="text-sm font-semibold leading-snug">
                  {t.hide.ask}
                </p>
                <span
                  aria-hidden="true"
                  className="absolute -right-1.5 top-5 w-3 h-3 bg-surface-container-lowest border-t border-r border-hairline rotate-45"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  size="md"
                  variant="secondary"
                  ref={stayRef}
                  onClick={() => closeHideAsk(false)}
                >
                  {t.hide.no}
                </Button>
                <Button size="md" onClick={() => closeHideAsk(true)}>
                  {t.hide.yes}
                </Button>
              </div>
            </div>
          )}

          {showAmbientBubble && !isDragging && !askHide && (
            <div className="absolute right-[85%] -top-3 max-w-[240px] bg-surface-container-lowest text-on-surface border border-hairline shadow-card rounded-2xl px-4 py-2 text-xs font-semibold select-none pointer-events-none animate-fade-in z-30 whitespace-nowrap hidden sm:flex items-center gap-1.5">
              <span>{bubbleText}</span>
              <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-surface-container-lowest border-t border-r border-hairline rotate-45" />
            </div>
          )}

          <div
            key={isReady ? "shown" : "waiting"}
            className={isLeaving ? "mascot-leave" : "mascot-enter"}
            role="button"
            tabIndex={0}
            aria-label={t.askDreamy}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openChat();
              }
            }}
          >
            <div
              className={`transition-transform duration-75 ${
                isHopping ? "animate-dreamy-hop" : ""
              }`}
            >
              {/* Only once placed: the key above changes then, and everything inside is built
                  again. Starting the 3D Dreamy before that set him up twice (two loops). */}
              {isReady && (
                <DreamyMascot
                  size="sm"
                  mood={mascotMood}
                  isDragging={isDragging}
                  isWaving={isWaving}
                  tiltDeg={tiltDeg}
                  triggerEntrance={entranceCount}
                  className="pointer-events-none"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. ASK DREAMY POP-UP CHATBOX */}
      {isOpen && (
        <div
          role="dialog"
          aria-label={t.askDreamy}
          className="fixed bottom-20 md:bottom-6 right-3 sm:right-6 md:right-8 z-[55] w-[calc(100vw-1.5rem)] sm:w-[480px] md:w-[540px] h-[640px] max-h-[calc(100dvh-6rem)] bg-surface-container-low border border-hairline rounded-3xl shadow-float flex flex-col overflow-hidden chat-bloom"
        >
          {/* Header Bar */}
          <header className="flex items-center justify-between gap-2 px-4 py-3 bg-surface-container-lowest/90 backdrop-blur-md border-b border-hairline shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <DreamyAvatar className="w-9 h-9" />
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-on-surface leading-tight">Dreamy</h2>
                <p className="text-[11px] text-on-surface-variant">{t.status}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* New Chat */}
              <button
                type="button"
                onClick={chat.reset}
                className={ICON_BUTTON}
                title={t.newChat}
                aria-label={t.newChat}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={handleCloseChat}
                className={ICON_BUTTON}
                title={t.close}
                aria-label={t.close}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Chat Messages Body */}
          <div className="flex-1 overflow-y-auto p-4">
            <ChatThread chat={chat} />
          </div>

          {/* Quick Chips & Input Footer */}
          <div className="p-3 bg-surface-container-lowest/80 backdrop-blur-md border-t border-hairline shrink-0">
            <ChatComposer chat={chat} inputRef={inputRef} />
          </div>
        </div>
      )}
    </>
  );
}
