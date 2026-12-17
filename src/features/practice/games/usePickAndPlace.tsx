"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { playEffect } from "@/features/settings/effects";
import { cn } from "@/lib/utils";

const DRAG_THRESHOLD = 6;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

interface PickAndPlace<Held, Target> {
  /** The part that can be picked up, or null for something that is only a place. */
  asHeld: (target: Target) => Held | null;
  canDrop: (held: Held, target: Target) => boolean;
  onDrop: (held: Held, target: Target) => void;
  /** False once the held thing has left the board. */
  stillHere?: (held: Held) => boolean;
}

/**
 * "Put this there", by dragging, by tapping one thing and then another, or from the keyboard.
 * Spread `board` on the wrapper and `spot(target)` on every button that takes part.
 */
export function usePickAndPlace<Held, Target>(options: PickAndPlace<Held, Target>) {
  const { asHeld, canDrop, onDrop, stillHere } = options;
  const [picked, setPicked] = useState<Held | null>(null);
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null);
  const press = useRef<{ x: number; y: number; held: Held; moved: boolean } | null>(null);
  const justDragged = useRef(false);
  const held = picked !== null && stillHere && !stillHere(picked) ? null : picked;

  useEffect(() => {
    const cancel = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPicked(null);
    };
    document.addEventListener("keydown", cancel);
    return () => document.removeEventListener("keydown", cancel);
  }, []);

  const targetAt = (element: Element): Target | null => {
    const found = element.closest<HTMLElement>("[data-drop]");
    return found ? (JSON.parse(found.dataset.drop!) as Target) : null;
  };

  const place = (from: Held, target: Target) => {
    onDrop(from, target);
    playEffect("pop");
    setPicked(null);
  };

  const tap = (target: Target) => {
    if (held !== null && canDrop(held, target)) return place(held, target);
    const self = asHeld(target);
    if (self === null || same(held, self)) return setPicked(null);
    playEffect("click");
    setPicked(self);
  };

  const board = {
    onPointerDown: (event: PointerEvent) => {
      justDragged.current = false;
      const target = targetAt(event.target as Element);
      const self = target === null ? null : asHeld(target);
      if (event.button !== 0 || self === null) return;
      press.current = { x: event.clientX, y: event.clientY, held: self, moved: false };
    },
    onPointerMove: (event: PointerEvent) => {
      const start = press.current;
      if (!start) return;
      const distance = Math.hypot(event.clientX - start.x, event.clientY - start.y);
      if (!start.moved && distance < DRAG_THRESHOLD) return;
      if (!start.moved) {
        start.moved = true;
        // Held by the board, because the thing being dragged can disappear.
        event.currentTarget.setPointerCapture(event.pointerId);
        setPicked(start.held);
      }
      setGhost({ x: event.clientX, y: event.clientY });
    },
    onPointerUp: (event: PointerEvent) => {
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
        .find((found) => found !== null);
      if (target && canDrop(start.held, target)) place(start.held, target);
      else setPicked(null);
    },
    // The browser took the gesture over, for example to scroll.
    onPointerCancel: () => {
      if (press.current?.moved) setPicked(null);
      press.current = null;
      setGhost(null);
    },
    onClick: (event: MouseEvent) => {
      const target = targetAt(event.target as Element);
      if (target !== null && !justDragged.current) tap(target);
    },
  };

  const spot = (target: Target, className?: string) => {
    const self = asHeld(target);
    const isHeld = self !== null && same(held, self);
    return {
      type: "button" as const,
      "data-drop": JSON.stringify(target),
      "aria-pressed": self === null ? undefined : isHeld,
      className: cn(
        "rounded-2xl text-left cursor-pointer transition-[background-color,box-shadow,opacity] duration-200 select-none",
        className,
        held !== null && canDrop(held, target) && "ring-2 ring-primary bg-primary/15",
        isHeld && "ring-2 ring-on-sunshine-container bg-on-sunshine-container/15"
      ),
    };
  };

  return { held, ghost, board, spot, letGo: () => setPicked(null) };
}

/** The label that follows the finger while something is dragged. */
export function DragLabel({ at, children }: { at: { x: number; y: number }; children: string }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[90] rounded-full bg-primary px-4 py-2 text-sm font-bold text-on-primary shadow-float"
      style={{ transform: `translate(${at.x}px, ${at.y}px) translate(-50%, -130%)` }}
    >
      {children}
    </div>
  );
}
